"use client"

// The desk the skins live on: scales skin pixels to the screen, centres the main window,
// and plays window manager for the skins' minimize / close / "Return to Full Mode" buttons.

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { playUiClick, useAudioUnlocked } from "@/components/wmp/sounds"
import { shrinkToward, StageContext, windowZoom, type WindowReport } from "@/components/wmp/window"
import { Chevron, NAV_BUTTON } from "@/components/nav-button"
import { SKINS } from "@/components/skins/registry"
import type { SkinDefinition } from "@/components/skins/types"
import { setAnalyticsSkin, track } from "@/lib/analytics"
import { cancelPrefetch, prefetchSkins } from "@/lib/prefetch"
import { isTouch } from "@/lib/device"

function useViewport() {
  const [vp, setVp] = useState<{ w: number; h: number } | null>(null)
  useEffect(() => {
    // A zero-size window (e.g. a background tab that hasn't laid out yet) isn't measured yet.
    const update = () => (window.innerWidth && window.innerHeight ? setVp({ w: window.innerWidth, h: window.innerHeight }) : null)
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])
  return vp
}

/**
 * "phone": narrow screens. "tablet": touch screens held upright that are wider than that (tablets
 * in portrait). Both stack side windows under the main window (skins get `compact`). "desktop":
 * everything else, including every desktop browser at least 760 px wide.
 */
type Layout = "phone" | "tablet" | "desktop"
const layoutOf = (vp: { w: number; h: number }): Layout =>
  vp.w < 760 ? "phone" : isTouch() && vp.h > vp.w * 1.15 ? "tablet" : "desktop"

/**
 * The skin's size: the main window fills about 60% of the width or 78% of the height above the
 * buttons (phones: nearly the full width; tablets in portrait: up to 46% of the height, centred,
 * with room above and below for windows). Side windows may overlap it; they can be dragged or hidden.
 */
function scaleFor(vp: { w: number; h: number }, skin: SkinDefinition) {
  const room = vp.h - (vp.w >= 768 ? 82 : 64)
  const layout = layoutOf(vp)
  if (layout === "phone") return Math.max(0.3, Math.min((vp.w * 0.96) / skin.main.w, (room * 0.72) / skin.main.h, 2))
  if (layout === "tablet") return Math.max(0.5, Math.min((vp.w * 0.8) / skin.main.w, (room * 0.46) / skin.main.h, 2.6))
  return Math.max(0.5, Math.min((vp.w * 0.6) / skin.main.w, (room * 0.78) / skin.main.h, 2.6))
}

type Box = { x: number; y: number; w: number; h: number }

/** The width side windows are sized for, in skin pixels (most playlist and album windows are ~400). */
const SIDE_W = 400

/**
 * How much smaller than the skin its side windows are drawn. The skin keeps its size; side
 * windows are drawn at about 62% of its scale and no wider than the room beside the skin, between
 * 0.9× and 1.4× skin pixels, so on a large screen they stay window-sized instead of growing with
 * the skin. Never larger than the skin; phones keep 1.
 */
function sideZoomFor(vp: { w: number; h: number }, skin: SkinDefinition, scale: number) {
  if (layoutOf(vp) === "phone") return 1
  const beside = (vp.w - skin.main.w * scale) / 2 - 12
  const side = Math.min(1.4, Math.max(0.9, Math.min(scale * 0.62, beside / SIDE_W)))
  return Math.min(1, side / scale)
}

/** The desk at a scale: its size, the main window's centre and the skin's opening spot. */
function deskAt(vp: { w: number; h: number }, skin: SkinDefinition, scale: number) {
  const desk = { w: vp.w / scale, h: vp.h / scale }
  // The main window's centre: the middle of the screen, a little higher to leave room for the
  // skin buttons (and, on phones, for side windows underneath).
  const layout = layoutOf(vp)
  const y =
    layout === "desktop"
      ? desk.h / 2 - 24
      : layout === "phone"
        ? desk.h * 0.38
        : // Tablets: a little above the middle (the skin opens on its own there; windows opened
          // later go above or below it).
          desk.h * 0.45
  const center = { x: desk.w / 2, y }
  const origin = { x: Math.round(center.x - skin.main.w / 2), y: Math.round(center.y - skin.main.h / 2) }
  return { desk, center, origin }
}

const GAP = 10
const overlaps = (a: Box, b: Box) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1
/** How much of `a` lies over `b` (area). */
const overlapArea = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
/** A side window that would cover more than this share of itself over the skin is moved clear. */
const SIDE_COVER_MAX = 0.12

/**
 * Places the album window. It keeps its own spot if that is clear of the main window and the
 * other windows; otherwise it goes below or above the main window, or above / below another
 * side window, or beside the main window; if nothing is clear, wherever it covers least. The
 * skin is never shrunk for it (overlap is fine: windows can be dragged or hidden). Returns the
 * scale and where each album window goes.
 */
function arrange(vp: { w: number; h: number }, skin: SkinDefinition, reports: Record<string, WindowReport>, fixed?: number) {
  const base = fixed ?? scaleFor(vp, skin)
  // Always at the skin's own size: no zooming out to make room.
  fixed = base
  const sideZoom = sideZoomFor(vp, skin, base)
  const all = Object.entries(reports)
  const albums = all.filter(([, r]) => r.role === "album")
  const main = all.find(([, r]) => r.role === "main")?.[1]
  const sides = all.filter(([, r]) => r.role === "side")
  // Room for the round buttons along the bottom.
  const navPx = vp.w >= 768 ? 82 : 64
  // A main window that has grown past the screen (a playlist mode, a drawer) is drawn smaller
  // until it fits; when it shrinks back, so does this.
  const fitMain = main ? Math.min((vp.w * 0.96) / main.w, ((vp.h - navPx) * 0.96) / main.h) : Infinity
  // A locked scale (the skin has settled on screen) is the only one tried.
  const steps = fixed ? 0 : 8
  for (let k = 0; k <= steps; k++) {
    const scale = Math.min(base * Math.pow(0.94, k), fitMain)
    const { desk, center, origin } = deskAt(vp, skin, scale)
    const shrink = (w: number) => Math.min(1, desk.w / w)
    const mw = (main?.w ?? skin.main.w) * shrink(main?.w ?? skin.main.w)
    const mh = (main?.h ?? skin.main.h) * shrink(main?.w ?? skin.main.w)
    const M = { x: center.x - mw / 2, y: center.y - mh / 2, w: mw, h: mh }
    // Side windows where SkinWindow puts them: at their offset, kept on screen. One that only
    // lands on the main window because the screen edge pushed it there needs a smaller scale.
    // One the user hasn't dragged that would cover the skin is moved beside it (spots).
    let pushed = false
    const floor = desk.h - navPx / scale
    const spots: Record<string, { x: number; y: number }> = {}
    const placed: Box[] = []
    for (const [id, r] of sides) {
      // Where SkinWindow draws it: at its own scale, shrunk toward the main window.
      const box = { x: origin.x + r.dx, y: origin.y + r.dy, w: r.w, h: r.h }
      const zoom = windowZoom(desk.w, r.w, sideZoom)
      const { w, h, ...at } = shrinkToward(box, center, zoom)
      const own = { ...at, w, h }
      const kept = {
        x: Math.max(0, Math.min(own.x, desk.w - w)),
        y: Math.max(0, Math.min(own.y, desk.h - h - 70)),
        w,
        h,
      }
      if (!overlaps(own, M) && overlaps(kept, M)) pushed = true
      let box2: Box = kept
      if (!r.moved && overlapArea(kept, M) > SIDE_COVER_MAX * w * h) {
        // Beside the skin instead: below, above, right or left of it, on screen, wherever covers
        // the skin and the windows already placed least.
        const onScreen = (p: { x: number; y: number }) => ({
          x: Math.max(0, Math.min(p.x, desk.w - w)),
          y: Math.max(0, Math.min(p.y, floor - h)),
          w,
          h,
        })
        const cost = (p: Box) => 3 * overlapArea(p, M) + placed.reduce((n, o) => n + overlapArea(p, o), 0)
        const best = [
          kept,
          onScreen({ x: kept.x, y: M.y + M.h + GAP }),
          onScreen({ x: kept.x, y: M.y - GAP - h }),
          onScreen({ x: M.x + M.w + GAP, y: kept.y }),
          onScreen({ x: M.x - GAP - w, y: kept.y }),
        ].sort((a, b) => cost(a) - cost(b))[0]
        if (best !== kept) {
          box2 = best
          spots[id] = { x: Math.round(best.x), y: Math.round(best.y) }
        }
      }
      placed.push(box2)
    }
    if (pushed && k < steps) continue
    const taken: Box[] = [M, ...placed]
    let ok = true
    for (const [id, r] of albums) {
      const zoom = windowZoom(desk.w, r.w, sideZoom)
      const w = r.w * zoom
      const h = r.h * zoom
      const tries = [
        shrinkToward({ x: origin.x + r.dx, y: origin.y + r.dy, w: r.w, h: r.h }, center, zoom),
        { x: M.x + M.w / 2 - w / 2, y: M.y + M.h + GAP },
        { x: M.x + M.w / 2 - w / 2, y: M.y - GAP - h },
        ...placed.flatMap((o) => [
          { x: o.x, y: o.y + o.h + GAP },
          { x: o.x, y: o.y - GAP - h },
        ]),
        { x: M.x + M.w + GAP, y: M.y },
        { x: M.x - GAP - w, y: M.y },
      ].map((p) => ({ x: Math.max(4, Math.min(p.x, desk.w - w - 4)), y: p.y, w, h }))
      let spot = tries.find((p) => p.y >= 4 && p.y + h <= floor && !taken.some((o) => overlaps(o, p)))
      // At a locked scale there's no zooming out: take the spot that covers the least.
      if (!spot && fixed) {
        const covered = (p: Box) =>
          taken.reduce((n, o) => n + Math.max(0, Math.min(p.x + p.w, o.x + o.w) - Math.max(p.x, o.x)) * Math.max(0, Math.min(p.y + p.h, o.y + o.h) - Math.max(p.y, o.y)), 0)
        spot = tries.map((p) => ({ ...p, y: Math.max(4, Math.min(p.y, floor - h)) })).sort((a, b) => covered(a) - covered(b))[0]
      }
      if (!spot) {
        ok = false
        break
      }
      spots[id] = { x: Math.round(spot.x), y: Math.round(spot.y) }
      taken.push(spot)
    }
    if (ok) return { scale, base, spots, sideZoom }
  }
  // No clear spot even zoomed out: the usual size, with each album window where it covers least.
  return arrange(vp, skin, reports, base)
}

/**
 * `skinId`: the skin shown. `onSwitch`: the previous / next buttons picked another. `onHome`: back to the skin-select screen.
 */
export function Stage({ skinId, onSwitch, onHome }: { skinId: string; onSwitch: (id: string) => void; onHome: () => void }) {
  const player = usePlayer()
  const vp = useViewport()
  const unlocked = useAudioUnlocked()
  const index = Math.max(0, SKINS.findIndex((s) => s.id === skinId))
  const skin = SKINS[index]
  const [generation, setGeneration] = useState(0)
  const z = useRef(10)

  // Analytics: events carry the skin on screen, and the time it's on screen (while the page is
  // visible) is sent when it goes away or the page is hidden.
  useEffect(() => {
    const info = { id: skin.id, title: skin.title }
    setAnalyticsSkin(info)
    let since: number | null = document.hidden ? null : performance.now()
    let total = 0
    const flush = () => {
      const now = performance.now()
      if (since !== null) total += now - since
      since = document.hidden ? null : now
      const seconds = Math.round(total / 1000)
      total = 0
      if (seconds > 0) track("skin_engagement", { skin_id: info.id, skin_title: info.title, seconds })
    }
    const onVisibility = () => {
      if (document.hidden) flush()
      else since = performance.now()
    }
    document.addEventListener("visibilitychange", onVisibility)
    window.addEventListener("pagehide", flush)
    return () => {
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("pagehide", flush)
      flush()
      setAnalyticsSkin(null)
    }
  }, [skin.id, skin.title])

  // What the skin's windows report (role, offset, size), for arranging the album window.
  const [reports, setReports] = useState<Record<string, WindowReport>>({})
  const report = useCallback((id: string, r: WindowReport | null) => {
    setReports((prev) => {
      const old = prev[id]
      if (!r) {
        if (!old) return prev
        const next = { ...prev }
        delete next[id]
        return next
      }
      if (old && old.role === r.role && old.dx === r.dx && old.dy === r.dy && old.w === r.w && old.h === r.h && old.moved === r.moved) return prev
      return { ...prev, [id]: r }
    })
  }, [])
  // The skin's size is worked out once its opening layout has settled (no window has opened,
  // closed or resized for a moment), then locked: opening windows or panes later never rescales
  // or moves it. A new screen size or skin unlocks it.
  const lockKey = vp ? `${skin.id}:${generation}:${vp.w}x${vp.h}` : ""
  const [locked, setLocked] = useState<{ key: string; scale: number } | null>(null)
  const fixed = locked?.key === lockKey ? locked.scale : undefined
  const arranged = useMemo(() => (vp ? arrange(vp, skin, reports, fixed) : { scale: 1, base: 1, spots: {}, sideZoom: 1 }), [vp, skin, reports, fixed])
  const hasMain = Object.values(reports).some((r) => r.role === "main")

  // A skin that is still loading gets the network to itself; once it's on screen, its neighbours
  // (what ← and → open) are fetched in the background so switching is instant.
  const prevId = SKINS[(index - 1 + SKINS.length) % SKINS.length].id
  const nextId = SKINS[(index + 1) % SKINS.length].id
  useEffect(() => {
    if (!hasMain) {
      cancelPrefetch()
      return
    }
    const t = window.setTimeout(() => prefetchSkins([nextId, prevId]), 800)
    return () => window.clearTimeout(t)
  }, [hasMain, nextId, prevId])

  // "Loading…" while a skin's images arrive, unless it's quick.
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (hasMain) return
    const t = window.setTimeout(() => setSlow(true), 300)
    return () => {
      window.clearTimeout(t)
      setSlow(false)
    }
  }, [hasMain, skin.id, generation])
  useEffect(() => {
    if (fixed !== undefined || !hasMain) return
    // The skin's own scale is locked, not the fitted one, so it comes back after a big mode.
    const scale = arranged.base
    const t = window.setTimeout(() => setLocked({ key: lockKey, scale }), 900)
    return () => window.clearTimeout(t)
  }, [fixed, hasMain, arranged.base, reports, lockKey])
  const scale = arranged.scale
  const { desk, center, origin } = vp ? deskAt(vp, skin, scale) : { desk: { w: 0, h: 0 }, center: { x: 0, y: 0 }, origin: { x: 0, y: 0 } }
  // Windows stay above the round buttons. A main window that fills most of the screen (a big
  // mode) can be dragged, to see past it.
  const navPx = vp && vp.w >= 768 ? 82 : 64
  const floor = desk.h - navPx / scale
  const mainNow = Object.values(reports).find((r) => r.role === "main")
  const mainDraggable = !!vp && !!mainNow && (mainNow.w * scale > vp.w * 0.8 || mainNow.h * scale > (vp.h - navPx) * 0.85)
  const stageApi = useMemo(
    () => ({
      scale,
      bringToFront: () => ++z.current,
      desk,
      floor,
      main: { ...origin, cx: center.x, cy: center.y, w: mainNow?.w, h: mainNow?.h },
      report,
      spotOf: (id: string) => (arranged.spots as Record<string, { x: number; y: number }>)[id],
      sideZoom: arranged.sideZoom,
      mainDraggable,
    }),
    [scale, desk.w, desk.h, floor, origin.x, origin.y, mainNow?.w, mainNow?.h, report, arranged, mainDraggable], // eslint-disable-line react-hooks/exhaustive-deps
  )

  const switchTo = (i: number) => {
    const next = SKINS[(i + SKINS.length) % SKINS.length]
    track("skin_open", { skin_id: next.id, skin_title: next.title, method: i < index ? "previous" : "next" })
    onSwitch(next.id)
    setGeneration((g) => g + 1)
  }
  // The round buttons' click sound (Need for Speed Underground's button), silent while muted.
  const click = () => {
    if (!player.mute) playUiClick()
  }
  const goHome = (via: string) => {
    track("return_home", { via })
    onHome()
  }

  const windowManager = {
    // Minimize is switched off: there's no taskbar to minimize to.
    minimize: () => {},
    // Close (X) stops playback, as closing WMP did, and returns to the skin-select screen.
    close: () => {
      player.stop()
      goHome("close")
    },
    // "Return to Full Mode" (WMP's Skin Chooser): the skin-select home screen.
    openSkinChooser: () => goHome("full_mode"),
  }

  if (!vp) return null
  const Skin = skin.component

  return (
    <StageContext.Provider value={stageApi}>
      <div className="fixed inset-0 overflow-hidden select-none" style={{ touchAction: "none" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: desk.w,
            height: desk.h,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
        >
          <Suspense fallback={null}>
            <Skin
              key={`${skin.id}-${generation}`}
              origin={origin}
              powered={unlocked}
              compact={layoutOf(vp) !== "desktop"}
              windowManager={windowManager}
            />
          </Suspense>
        </div>

        {!hasMain && slow && (
          <p
            role="status"
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 animate-pulse text-center text-sm tracking-wide text-white/60"
          >
            Loading {skin.title}…
          </p>
        )}

        {!unlocked && (
          <p className="pointer-events-none absolute inset-x-0 bottom-[calc(7rem+env(safe-area-inset-bottom))] text-center text-xs tracking-wide text-white/50">
            {isTouch() ? "Tap" : "Click"} anywhere to power on
          </p>
        )}

        {/* Previous / next skin: round chevron buttons, as on music-player-skin, around a
            button back to the skin-select screen. */}
        <nav
          aria-label="Skins"
          className="absolute bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 md:bottom-[calc(2rem+env(safe-area-inset-bottom))] md:gap-4"
        >
          <button
            aria-label={`Previous skin (now ${skin.title})`}
            onClick={() => {
              click()
              switchTo(index - 1)
            }}
            disabled={SKINS.length < 2}
            className={NAV_BUTTON}
          >
            <Chevron direction="left" />
          </button>
          <button aria-label="All skins" title="All skins" onClick={() => {
              click()
              goHome("grid_button")
            }} className={NAV_BUTTON}>
            <GridIcon />
          </button>
          <button
            aria-label={`Next skin (now ${skin.title})`}
            onClick={() => {
              click()
              switchTo(index + 1)
            }}
            disabled={SKINS.length < 2}
            className={NAV_BUTTON}
          >
            <Chevron direction="right" />
          </button>
        </nav>

      </div>
    </StageContext.Provider>
  )
}

/** Four squares: back to the skin-select screen. */
function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 text-white md:h-[18px] md:w-[18px]" fill="none" stroke="currentColor" strokeWidth={2}>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </svg>
  )
}
