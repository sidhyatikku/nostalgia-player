"use client"

// The desk the skins live on: scales skin pixels to the screen, centres the main window,
// and plays window manager for the skins' minimize / close / "Return to Full Mode" buttons.

import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import { setActiveSkinName, usePlayer } from "@/contexts/player-context"
import { usePref } from "@/components/wmp/prefs"
import { useAudioUnlocked } from "@/components/wmp/sounds"
import { StageContext } from "@/components/wmp/window"
import { SKINS } from "@/components/skins/registry"
import type { SkinDefinition } from "@/components/skins/types"
import { trackDeviceSwitch } from "@/lib/analytics"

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

/** Desktop: leave room for the side windows around the main one. Phones: fit the main window. */
function scaleFor(vp: { w: number; h: number }, skin: SkinDefinition) {
  if (vp.w < 760) return Math.max(0.3, Math.min((vp.w * 0.94) / skin.main.w, (vp.h * 0.6) / skin.main.h))
  return Math.max(0.6, Math.min(vp.w / 1060, vp.h / 660, 2.2))
}

type Mode = "open" | "minimized" | "closed"

export function Stage() {
  const player = usePlayer()
  const vp = useViewport()
  const unlocked = useAudioUnlocked()
  const [savedSkinId, setSkinId] = usePref("_app", "skin", SKINS[0].id)
  // ?skin=<id> opens one skin directly (testing, sharing) without changing the saved choice.
  // (Nothing renders before the viewport is measured, so reading the URL here is hydration-safe.)
  const [urlSkin, setUrlSkin] = useState<string | null>(() =>
    typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("skin"),
  )
  const skinId = urlSkin ?? savedSkinId
  const index = Math.max(0, SKINS.findIndex((s) => s.id === skinId))
  const skin = SKINS[index]
  const [mode, setMode] = useState<Mode>("open")
  const [chooser, setChooser] = useState(false)
  const [generation, setGeneration] = useState(0)
  const z = useRef(10)

  useEffect(() => setActiveSkinName(skin.title), [skin.title])

  const scale = vp ? scaleFor(vp, skin) : 1
  const desk = vp ? { w: vp.w / scale, h: vp.h / scale } : { w: 0, h: 0 }
  const origin = {
    x: Math.round((desk.w - skin.main.w) / 2),
    y: Math.round((desk.h - skin.main.h) / 2 - (vp && vp.w < 760 ? desk.h * 0.12 : 24)),
  }
  const stageApi = useMemo(() => ({ scale, bringToFront: () => ++z.current, desk }), [scale, desk.w, desk.h]) // eslint-disable-line react-hooks/exhaustive-deps

  const switchTo = (i: number) => {
    const next = SKINS[(i + SKINS.length) % SKINS.length]
    setUrlSkin(null)
    setSkinId(next.id)
    setMode("open")
    setChooser(false)
    setGeneration((g) => g + 1)
    trackDeviceSwitch(next.title)
  }

  const windowManager = {
    minimize: () => setMode("minimized"),
    close: () => {
      player.stop()
      setMode("closed")
    },
    openSkinChooser: () => setChooser(true),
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
            opacity: mode === "open" ? 1 : 0,
            visibility: mode === "open" ? "visible" : "hidden",
            transition: "opacity 200ms ease",
          }}
        >
          {mode !== "closed" && (
            <Suspense fallback={null}>
              <Skin
                key={`${skin.id}-${generation}`}
                origin={origin}
                powered={unlocked}
                compact={vp.w < 760}
                windowManager={windowManager}
              />
            </Suspense>
          )}
        </div>

        {!unlocked && mode === "open" && (
          <p className="pointer-events-none absolute inset-x-0 bottom-28 text-center text-xs tracking-wide text-white/50">
            Click anywhere to power on
          </p>
        )}

        {mode === "minimized" && (
          <button
            onClick={() => setMode("open")}
            className="absolute bottom-24 left-1/2 -translate-x-1/2 rounded border border-white/20 bg-white/10 px-4 py-2 text-sm text-white backdrop-blur hover:bg-white/20"
          >
            Restore {skin.title}
          </button>
        )}
        {mode === "closed" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/70">
            <p className="text-sm">{skin.title} was closed.</p>
            <button
              onClick={() => switchTo(index)}
              className="rounded border border-white/20 bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20"
            >
              Open it again
            </button>
          </div>
        )}

        <nav
          aria-label="Skins"
          className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/15 bg-white/5 px-2 py-1.5 text-white backdrop-blur"
        >
          <button
            aria-label="Previous skin"
            onClick={() => switchTo(index - 1)}
            disabled={SKINS.length < 2}
            className="h-9 w-9 rounded-full hover:bg-white/15 disabled:opacity-30"
          >
            ‹
          </button>
          <button onClick={() => setChooser(true)} className="min-w-40 px-2 text-sm hover:text-white/80" title="Choose a skin">
            {skin.title}
          </button>
          <button
            aria-label="Next skin"
            onClick={() => switchTo(index + 1)}
            disabled={SKINS.length < 2}
            className="h-9 w-9 rounded-full hover:bg-white/15 disabled:opacity-30"
          >
            ›
          </button>
        </nav>

        {chooser && <SkinChooser current={index} onPick={switchTo} onClose={() => setChooser(false)} />}
      </div>
    </StageContext.Provider>
  )
}

/** WMP's Skin Chooser, standing in for "Return to Full Mode". */
function SkinChooser({ current, onPick, onClose }: { current: number; onPick: (i: number) => void; onClose: () => void }) {
  const [selected, setSelected] = useState(current)
  const s = SKINS[selected]
  return (
    <div className="absolute inset-0 z-[100000] flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Skin Chooser"
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-2xl overflow-hidden rounded-md border border-[#7a96c2] bg-[#dfe8f6] text-[13px] text-black shadow-2xl"
        style={{ fontFamily: "Tahoma, Verdana, sans-serif" }}
      >
        <ul className="w-56 overflow-y-auto border-r border-[#7a96c2] bg-white">
          {SKINS.map((skin, i) => (
            <li key={skin.id}>
              <button
                onClick={() => setSelected(i)}
                onDoubleClick={() => onPick(i)}
                className={`w-full px-3 py-1.5 text-left ${i === selected ? "bg-[#316ac5] text-white" : "hover:bg-[#eef3fb]"}`}
              >
                {skin.title}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex flex-1 flex-col items-center gap-3 p-5">
          <div className="text-base font-bold">Skin Chooser</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.preview.src} alt={`${s.title} preview`} width={s.preview.w} height={s.preview.h} className="max-w-full" />
          <div className="text-center">
            <div className="font-bold">{s.title}</div>
            <div className="text-black/60">
              {s.author}, {s.year}
            </div>
          </div>
          <div className="mt-auto flex gap-2">
            <button onClick={() => onPick(selected)} className="rounded border border-[#003c74] bg-white px-4 py-1 hover:bg-[#eef3fb]">
              Apply Skin
            </button>
            <button onClick={onClose} className="rounded border border-[#7a96c2] bg-white px-4 py-1 hover:bg-[#eef3fb]">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
