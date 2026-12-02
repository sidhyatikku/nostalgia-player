"use client"

// The home screen: an endless grid of skin art on plain grey, repeating in every direction.
// The spotlight stays at dead centre: the skin in it is drawn big (its row and column open up
// to make room), and moving the spotlight glides the whole grid one tile so the next skin lands
// in the middle. Move with the arrow keys / WASD, the round arrows, a swipe, the scroll wheel, a
// click on another skin or a game controller. Enter, A, or a click / tap on the centred skin
// opens it with a shuffled song loaded, ready for Play.

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { SKINS } from "@/components/skins/registry"
import { CUT_PREVIEWS } from "@/components/skins/previews.gen"
import type { SkinDefinition } from "@/components/skins/types"
import { usePlayer } from "@/contexts/player-context"
import { Chevron, NAV_BUTTON, navButtonSize } from "@/components/nav-button"
import { track } from "@/lib/analytics"
import { isLite } from "@/lib/device"
import { playUiClick } from "@/components/wmp/sounds"
import { prefetchSkins } from "@/lib/prefetch"

/** Tile order: games, then film & sci-fi, music & sport, desktop (skins not listed go last). */
const ORDER = [
  "half-life-2", "halo-2", "world-of-warcraft", "stalker", "splinter-cell", "lotr-bfme", "nfs-underground",
  "age-of-mythology", "age-of-kings", "cfs3", "xbox-official", "xbox-live", "xbox-music-mixer", "nvidia-reactor",
  "star-wars", "batman-begins", "catwoman", "spider-man", "back-to-the-future", "t3-skynet", "transformers",
  "last-samurai", "tomb-raider-2", "stargate", "alienware-superman", "alienware-darkstar", "alienware-invader",
  "alienware-teleport", "gorillaz", "elvis", "daft-player", "allumi-jam", "tdk-mixmaster", "ipod-shuffle-red",
  "pioneer-avic-n3", "toshiba-satellite", "new-york-yankees", "mlb", "nascar", "xsn-sports", "the-unit", "frostbite",
  "windows-classic", "aquarium", "da-vinci", "headspace", "cerulean", "claw", "melvin", "zen-garden", "ocean",
  "protozoa", "secura", "biomechanical", "darkfussioon", "plasma-steel",
]

/** A skin's picture on the home screen: never on a backdrop (see scripts/build-previews.mjs). */
const fullPreviewOf = (s: SkinDefinition) => (CUT_PREVIEWS[s.id] ?? s.preview).src
/**
 * The same picture as WebP (scripts/build-lite.mjs): full size on desktops, a small one in lite
 * mode. A checkout without the lite build falls back to the original (the img's onError).
 */
const previewOf = (s: SkinDefinition) => (isLite() ? `/lite/previews/${s.id}.webp` : `/lite/previews-hd/${s.id}.webp`)

const TILES: SkinDefinition[] = [
  ...ORDER.flatMap((id) => SKINS.filter((s) => s.id === id)),
  ...SKINS.filter((s) => !ORDER.includes(s.id)),
]

/**
 * The endless grid: cell (row, col) shows skin (row × ROW + col) mod n. Left / right step
 * through the skins in order; up / down jump ROW skins. Every cell exists, so it never ends.
 */
const ROW = 8
const skinAt = (row: number, col: number) => TILES[(((row * ROW + col) % TILES.length) + TILES.length) % TILES.length]

const BACKGROUND = "#1f1f1f"
const GLIDE = "420ms cubic-bezier(.2,.8,.2,1)"

type Dir = "left" | "right" | "up" | "down"
type Cell = { row: number; col: number }

function useViewport() {
  const [vp, setVp] = useState<{ w: number; h: number } | null>(null)
  useEffect(() => {
    const update = () => (window.innerWidth && window.innerHeight ? setVp({ w: window.innerWidth, h: window.innerHeight }) : null)
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])
  return vp
}

/**
 * Tile size and spacing (proportions from the design), and the spotlight's size: 1.5 × a 2×2
 * block of tiles, kept under half the screen's height.
 */
function layout(w: number, h: number) {
  const wide = w >= 560
  const cols = w >= 1100 ? 6 : w >= 820 ? 5 : wide ? 4 : 3
  const gapRatio = wide ? 0.76 : 0.34
  const rowRatio = wide ? 0.49 : 0.34
  const byWidth = (w * 0.84) / (cols + (cols - 1) * gapRatio)
  const byHeight = (h * 0.5) / (1.5 * (2 + rowRatio))
  const tile = Math.floor(Math.max(40, Math.min(byWidth, byHeight)))
  const gap = Math.round(tile * gapRatio)
  const rowGap = Math.round(tile * rowRatio)
  return { tile, gap, rowGap, spotW: Math.round(1.5 * (2 * tile + gap)), spotH: Math.round(1.5 * (2 * tile + rowGap)) }
}

/** Press-and-hold repeats, like a held D-pad. */
function useRepeat(fn: () => void) {
  const timer = useRef<number | null>(null)
  const stop = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
  }, [])
  const start = useCallback(() => {
    stop()
    fn()
    const loop = (delay: number) => {
      timer.current = window.setTimeout(() => {
        fn()
        loop(180)
      }, delay)
    }
    loop(420)
  }, [fn, stop])
  useEffect(() => stop, [stop])
  return { start, stop }
}

function Arrow({ dir, size, onMove, click, style }: { dir: Dir; size: number; onMove: (d: Dir) => void; click: () => void; style: CSSProperties }) {
  const move = useCallback(() => onMove(dir), [dir, onMove])
  const { start, stop } = useRepeat(move)
  return (
    <button
      type="button"
      aria-label={`Move ${dir}`}
      onPointerDown={(e) => {
        e.stopPropagation()
        e.preventDefault()
        click()
        start()
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          e.stopPropagation()
          click()
          move()
        }
      }}
      className={NAV_BUTTON}
      style={{ position: "absolute", width: size, height: size, touchAction: "none", ...style }}
    >
      <Chevron direction={dir} size={Math.round(size * 0.5)} />
    </button>
  )
}

export function SkinPicker({ initialId, onEnter }: { initialId: string; onEnter: (id: string) => void }) {
  const vp = useViewport()
  const player = usePlayer()
  const [lite] = useState(isLite)
  // The centred cell, anywhere on the endless grid.
  const [at, setAt] = useState<Cell>(() => {
    const i = Math.max(0, TILES.findIndex((s) => s.id === initialId))
    return { row: Math.floor(i / ROW), col: i % ROW }
  })
  // The first frame is placed without the glide; moves after that glide.
  const [gliding, setGliding] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const spotEl = useRef<HTMLButtonElement | null>(null)
  const busy = useRef(false)
  const atRef = useRef(at)
  useEffect(() => {
    atRef.current = at
    spotEl.current?.focus({ preventScroll: true })
  }, [at])
  useEffect(() => {
    const id = requestAnimationFrame(() => setGliding(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const { tile, gap, rowGap, spotW, spotH } = layout(vp?.w ?? 1280, vp?.h ?? 800)
  // The home screen's arrows: the stage's round buttons.
  const button = navButtonSize(vp?.w ?? 1280)
  const pad = Math.round(button * 2.6)

  // Analytics: how many moves it took to pick a skin, and with what.
  const stats = useRef({ moves: 0, inputs: new Set<string>() })

  const go = useCallback((cell: Cell, input: string) => {
    if (busy.current) return
    stats.current.moves++
    stats.current.inputs.add(input)
    atRef.current = cell
    setAt(cell)
  }, [])

  const move = useCallback(
    (dir: Dir, input: string) => {
      const { row, col } = atRef.current
      go(
        dir === "left"
          ? { row, col: col - 1 }
          : dir === "right"
            ? { row, col: col + 1 }
            : dir === "up"
              ? { row: row - 1, col }
              : { row: row + 1, col },
        input,
      )
    },
    [go],
  )
  const moveByArrows = useCallback((d: Dir) => move(d, "arrows"), [move])
  // The skin in the spotlight is the likely next click: once the grid has stopped on it, fetch it.
  const spotId = skinAt(at.row, at.col).id
  useEffect(() => {
    const t = window.setTimeout(() => prefetchSkins([spotId]), 700)
    return () => window.clearTimeout(t)
  }, [spotId])

  // The arrows' click sound (Need for Speed Underground's button), silent while muted.
  const uiClick = useCallback(() => {
    if (!player.mute) playUiClick()
  }, [player.mute])

  /**
   * Opens the centred skin, the art filling the screen. Shuffle goes on and a random song is
   * loaded, waiting for Play; music already playing carries on.
   */
  const enter = useCallback(() => {
    if (busy.current) return
    busy.current = true
    const chosen = skinAt(atRef.current.row, atRef.current.col)
    track("skin_open", {
      skin_id: chosen.id,
      skin_title: chosen.title,
      method: "home",
      home_moves: stats.current.moves,
      home_input: [...stats.current.inputs].sort().join("+") || "none",
    })
    if (player.playState === "playing") player.setShuffle(true)
    else player.shuffleAll(false)
    const tileEl = spotEl.current
    const rootEl = root.current
    const done = () => onEnter(chosen.id)
    if (!tileEl || !rootEl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return done()
    const r = tileEl.getBoundingClientRect()
    const zoom = document.createElement("div")
    zoom.style.cssText = `position:fixed;z-index:50;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;background:url("${previewOf(chosen)}") center/contain no-repeat;pointer-events:none`
    rootEl.appendChild(zoom)
    tileEl.style.visibility = "hidden"
    const scale = Math.max(window.innerWidth / r.width, window.innerHeight / r.height) * 1.1
    const dx = window.innerWidth / 2 - (r.left + r.width / 2)
    const dy = window.innerHeight / 2 - (r.top + r.height / 2)
    zoom.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) scale(${scale})`, opacity: 0 },
      ],
      { duration: 480, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" },
    ).onfinish = done
  }, [onEnter, player])

  // Keyboard: arrows / WASD move, Enter / Space open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      const dir = ({ ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", a: "left", d: "right", w: "up", s: "down" } as Record<string, Dir>)[key]
      if (dir) move(dir, "keyboard")
      else if (key === "Enter" || key === " ") enter()
      else return
      e.preventDefault()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [move, enter])

  // The scroll wheel / trackpad steps through the grid (one step per gesture burst).
  useEffect(() => {
    const el = root.current
    if (!el) return
    let acc = { x: 0, y: 0 }
    let until = 0
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const now = performance.now()
      if (now < until) return
      acc = { x: acc.x + e.deltaX, y: acc.y + e.deltaY }
      if (Math.max(Math.abs(acc.x), Math.abs(acc.y)) < 40) return
      move(Math.abs(acc.x) > Math.abs(acc.y) ? (acc.x > 0 ? "right" : "left") : acc.y > 0 ? "down" : "up", "wheel")
      acc = { x: 0, y: 0 }
      until = now + 220
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [move, vp])

  // Game controllers: D-pad / left stick move (held: repeats), A opens.
  useEffect(() => {
    let raf = 0
    const last = { dir: "", next: 0, a: false }
    const poll = () => {
      const pad = navigator.getGamepads?.().find((p) => p)
      if (pad) {
        const b = pad.buttons.map((x) => x.pressed)
        const ax = pad.axes[0] ?? 0
        const ay = pad.axes[1] ?? 0
        const dir = b[12] || ay < -0.6 ? "up" : b[13] || ay > 0.6 ? "down" : b[14] || ax < -0.6 ? "left" : b[15] || ax > 0.6 ? "right" : ""
        const now = performance.now()
        if (dir && (dir !== last.dir || now >= last.next)) {
          move(dir as Dir, "gamepad")
          last.next = now + (dir !== last.dir ? 300 : 180)
        }
        last.dir = dir
        if (b[0] && !last.a) enter()
        last.a = !!b[0]
      }
      raf = requestAnimationFrame(poll)
    }
    const startPolling = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(poll)
    }
    window.addEventListener("gamepadconnected", startPolling)
    if (navigator.getGamepads?.().some((p) => p)) startPolling()
    return () => {
      window.removeEventListener("gamepadconnected", startPolling)
      cancelAnimationFrame(raf)
    }
  }, [move, enter])

  // A swipe moves the grid with the finger: swiping left brings the skin on the right to the centre.
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null)
  const swiped = useRef(false)

  if (!vp) return null

  // A cell's centre relative to the screen's centre, `dr` rows and `dc` columns from the
  // spotlight: the spotlight's row and column are as wide as the spotlight, the rest are tiles.
  const pitchX = tile + gap
  const pitchY = tile + rowGap
  const offX = (dc: number) => (dc === 0 ? 0 : Math.sign(dc) * (spotW / 2 + gap + tile / 2 + (Math.abs(dc) - 1) * pitchX))
  const offY = (dr: number) => (dr === 0 ? 0 : Math.sign(dr) * (spotH / 2 + rowGap + tile / 2 + (Math.abs(dr) - 1) * pitchY))
  // Enough cells to cover the screen, plus one more ring so cells come and go off-screen.
  const halfCols = Math.ceil((vp.w / 2 - spotW / 2) / pitchX) + 1
  const halfRows = Math.ceil((vp.h / 2 - spotH / 2) / pitchY) + 1

  const cells: { key: string; cell: Cell; dr: number; dc: number }[] = []
  for (let dr = -halfRows; dr <= halfRows; dr++)
    for (let dc = -halfCols; dc <= halfCols; dc++) {
      const cell = { row: at.row + dr, col: at.col + dc }
      cells.push({ key: `${cell.row}:${cell.col}`, cell, dr, dc })
    }

  const fade = (side: "top" | "bottom" | "left" | "right", size: number): CSSProperties => ({
    position: "absolute",
    [side]: 0,
    ...(side === "top" || side === "bottom" ? { insetInline: 0, height: size } : { insetBlock: 0, width: size }),
    background: `linear-gradient(to ${side}, transparent, ${BACKGROUND})`,
    pointerEvents: "none",
    zIndex: 3,
  })

  return (
    <div
      ref={root}
      className="fixed inset-0 select-none overflow-hidden"
      style={{ background: BACKGROUND, touchAction: "none" }}
      onPointerDown={(e) => {
        swiped.current = false
        if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
      }}
      onPointerUp={(e) => {
        const s = swipe.current
        swipe.current = null
        if (!s || s.id !== e.pointerId) return
        const dx = e.clientX - s.x
        const dy = e.clientY - s.y
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return
        swiped.current = true
        move(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "right" : "left") : dy < 0 ? "down" : "up", "swipe")
      }}
    >
      <div role="listbox" aria-label="Skins" aria-orientation="horizontal">
        {cells.map(({ key, cell, dr, dc }) => {
          const s = skinAt(cell.row, cell.col)
          const spot = dr === 0 && dc === 0
          const w = spot ? spotW : tile
          const h = spot ? spotH : tile
          return (
            <button
              key={key}
              ref={spot ? (el) => void (spotEl.current = el) : undefined}
              type="button"
              role="option"
              aria-selected={spot}
              aria-label={`${s.title}, ${s.author}, ${s.year}`}
              tabIndex={spot ? 0 : -1}
              onClick={() => {
                if (swiped.current) return
                if (spot) enter()
                else go(cell, "click")
              }}
              className={spot ? undefined : "hover:brightness-125"}
              style={{
                position: "absolute",
                left: vp.w / 2,
                top: vp.h / 2,
                width: w,
                height: h,
                transform: `translate(${Math.round(offX(dc) - w / 2)}px, ${Math.round(offY(dr) - h / 2)}px)`,
                transition: gliding ? `transform ${GLIDE}, width ${GLIDE}, height ${GLIDE}, filter 150ms` : undefined,
                padding: 0,
                border: "none",
                outline: "none",
                background: "none",
                cursor: "pointer",
                zIndex: spot ? 2 : 1,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewOf(s)}
                alt=""
                draggable={false}
                // A WebP that wasn't built (a development checkout): the original picture.
                onError={(e) => {
                  if (e.currentTarget.src.includes("/lite/")) e.currentTarget.src = fullPreviewOf(s)
                }}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  // Lite mode skips the spotlight's shadow: redrawing it as the grid glides is costly on phones.
                  filter: spot && !lite ? "drop-shadow(0 18px 32px rgba(0, 0, 0, 0.6))" : undefined,
                }}
              />
            </button>
          )
        })}
      </div>

      {/* Soft edges, so the endless grid fades out rather than stopping at the screen's edge. */}
      <div aria-hidden="true" style={fade("top", Math.round(vp.h * 0.1))} />
      <div aria-hidden="true" style={fade("left", Math.round(vp.w * 0.06))} />
      <div aria-hidden="true" style={fade("right", Math.round(vp.w * 0.06))} />
      <div aria-hidden="true" style={{ ...fade("bottom", pad + 64), background: `linear-gradient(transparent, ${BACKGROUND} 55%)` }} />

      {/* The arrows: the player's round chevron buttons in a diamond, clear of the bottom edge. */}
      <div
        role="group"
        aria-label="Move the spotlight"
        style={{
          position: "absolute",
          left: "50%",
          // Clear of an iPhone's home indicator too (0 everywhere else).
          bottom: `calc(${Math.round(Math.max(16, vp.h * 0.03))}px + env(safe-area-inset-bottom, 0px))`,
          width: pad,
          height: pad,
          transform: "translateX(-50%)",
          zIndex: 4,
        }}
      >
        {/* A soft disc of the background behind the pad, so a tile under it doesn't show through. */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: pad * 1.9,
            height: pad * 1.9,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background: `radial-gradient(circle, ${BACKGROUND} 52%, transparent 70%)`,
            pointerEvents: "none",
          }}
        />
        <Arrow dir="up" size={button} onMove={moveByArrows} click={uiClick} style={{ left: (pad - button) / 2, top: 0 }} />
        <Arrow dir="left" size={button} onMove={moveByArrows} click={uiClick} style={{ left: 0, top: (pad - button) / 2 }} />
        <Arrow dir="right" size={button} onMove={moveByArrows} click={uiClick} style={{ right: 0, top: (pad - button) / 2 }} />
        <Arrow dir="down" size={button} onMove={moveByArrows} click={uiClick} style={{ left: (pad - button) / 2, bottom: 0 }} />
      </div>
    </div>
  )
}
