"use client"

// Hyper-Transient Color Phasing™ ("HTCP", xsn.js:523-1589): every window of the skin exists in
// eight colours (orange, brown, red, dark orange, green, yellow, ice blue, white) stacked as eight
// copies of its frame, and the whole skin cross-fades from one colour to the next on a timer.
// The main window drives it (htcpMain, main-view.tsx) and publishes the current colour in the
// `htcpID` preference; every other window polls that preference every 500 ms (htcpPl / htcpEq /
// htcpVis / htcpMsg) and fades its own frame copies to match. This file holds the side windows'
// half: the eight-copy frame and the per-window state machines, ported statement for statement.

import { useEffect, useRef, useState, type ReactNode } from "react"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { layerFade, useAlphaBlends } from "@/components/wmp/motion"
import { loadPref } from "@/components/wmp/prefs"
import { useViewTimer } from "@/components/wmp/timers"
import { assets } from "./assets.gen"

const I = assets.images
const ID = assets.id

/** "1".."8": the colour the main window is fading to (or showing). Default 8 (htcpSetID). */
export const loadHtcpID = () => Number(loadPref(ID, "htcpID", "8"))
/** htcpTimer: the length of every colour fade (1500 ms, never changed by the UI). */
export const loadHtcpTimer = () => Number(loadPref(ID, "htcpTimer", "1500"))

export type FrameKind = "pl" | "eq" | "vis" | "msg"

/** A frame copy's Layer opacity (0..1) and running fade (the kit's layerFade of its alphaBlend). */
export type CopyFade = ReturnType<typeof layerFade>

/**
 * The HTCP windows' alphaBlend semantics (kit useAlphaBlends): onEndAlphaBlend from a timer (it
 * also fires when the element is already at the target, which HTCP relies on to get going), live
 * mid-fade reads (sampleAlpha()), 0 for a copy never touched, and a fade issued right after an
 * assignment shows two frames later (its end timer starts at once).
 */
export const HTCP_BLENDS = { afterSet: "frames-visual", untouched: 0 } as const

const N = [2, 3, 4, 5, 6, 7, 8] as const
type Key = `f${(typeof N)[number]}` | `d${(typeof N)[number]}` | `c${(typeof N)[number]}`

/**
 * htcpStartupPl / Eq / Vis / Msg: on open, the frame copies jump to the main window's colour,
 * the newest one at `winColor` (the alpha sampleAlpha() read from the main window, so a window
 * opened mid-fade joins the fade where it is). f = frame copy, d = visDrawerN, c = visDrawerCoverN.
 */
function startup(kind: FrameKind, id: number, winColor: number) {
  const a = {} as Record<Key, number>
  for (const n of N) a[`f${n}`] = a[`d${n}`] = a[`c${n}`] = 0
  const fast = (n: number, v: number) => (a[`f${n}` as Key] = v)
  const d = (n: number, v: number) => (a[`d${n}` as Key] = v)
  const c = (n: number, v: number) => (a[`c${n}` as Key] = v)
  const W = winColor

  if (kind === "eq") {
    // htcpStartupEq: only the previous copy and the newest one.
    if (id === 1) fast(2, W)
    else if (id >= 2 && id <= 7) {
      fast(id, 255)
      fast(id + 1, W)
    } else if (id === 8) fast(8, W)
  } else {
    // htcpStartupPl / htcpStartupMsg / htcpStartupVis (frame part).
    if (id === 1) fast(2, W)
    else if (id === 2) {
      fast(2, 255)
      fast(3, W)
    } else if (id === 3) {
      fast(2, 255)
      fast(3, 255)
      fast(4, W)
    } else if (id >= 4 && id <= 7) {
      fast(id - 1, 255)
      fast(id, 255)
      fast(id + 1, W)
    } else if (id === 8) fast(8, W)
  }

  if (kind === "vis") {
    // htcpStartupVis: the drawer and its cover come in all eight colours too.
    if (id === 1) {
      d(2, W)
      c(2, W)
    } else if (id === 2) {
      d(2, 255)
      d(3, W)
      c(2, 255)
      c(3, W)
    } else if (id === 3) {
      d(2, 255)
      d(3, 255)
      d(4, W)
      c(3, 255)
      c(4, W)
    } else if (id >= 4 && id <= 7) {
      if (id !== 4) d(id - 1, 255) // (id 4 skips visDrawer3)
      d(id, 255)
      d(id + 1, W)
      c(id, 255)
      c(id + 1, W)
    } else if (id === 8) {
      d(8, W)
      // Sic: visDrawerCover3, not 8 (xsn.js:1191). Opening the vis window during the white
      // phase tints the drawer's cover red until the next fade.
      c(3, W)
    }
  }
  // plStatus / eqStatus / visStatus / msgStatus = id - 1.
  return { alphas: a, status: id >= 1 && id <= 8 ? id - 1 : 1 }
}

/** A side window's eight frame copies, kept in step with the main window's colour. */
export function useWindowHtcp(kind: FrameKind, winAlpha: number) {
  const [boot] = useState(() => startup(kind, loadHtcpID(), winAlpha))
  const [blends, g] = useAlphaBlends<Key>(() => boot.alphas, HTCP_BLENDS)
  const status = useRef(boot.status)

  // htcpPl() / htcpEq() / htcpVis() / htcpMsg(): the view's 500 ms onTimer.
  const tick = () => {
    const winTimer = loadHtcpTimer()
    const id = loadHtcpID()
    const fast = (n: number, v: number) => g.set(`f${n}` as Key, v)
    const slow = (n: number, v: number) => g.to(`f${n}` as Key, v, winTimer)
    const vis = kind === "vis"

    if (id === 1 && status.current === 0) {
      slow(2, 255)
      if (vis) {
        g.to("d2", 255, winTimer)
        g.to("c2", 255, winTimer)
      }
      status.current++
    } else if (id >= 2 && id <= 7 && status.current === id - 1) {
      // htcpEq / htcpMsg don't snap the previous copy to 255 first.
      if (kind === "pl" || vis) fast(id, 255)
      slow(id + 1, 255)
      if (vis) {
        g.to(`d${id + 1}` as Key, 255, winTimer)
        g.to(`c${id + 1}` as Key, 255, winTimer)
      }
      status.current++
    } else if (id === 8 && status.current === 7) {
      slow(8, 0)
      if (vis) {
        g.to("d8", 0, winTimer)
        g.to("c8", 0, winTimer)
      }
      status.current = 0
      for (const n of [2, 3, 4, 5, 6, 7]) {
        fast(n, 0)
        if (vis) {
          g.set(`d${n}` as Key, 0)
          g.set(`c${n}` as Key, 0)
        }
      }
    }
  }

  // htcpStartupX() ends by calling htcpX() once; then the view timer takes over.
  const tickRef = useRef(tick)
  useEffect(() => {
    tickRef.current = tick
  })
  useEffect(() => {
    const id = window.setTimeout(() => tickRef.current(), 0)
    return () => window.clearTimeout(id)
  }, [])
  useViewTimer(500, tick)

  /** Copy n's blend (copy 1 is always opaque). */
  const frame = (n: number): CopyFade => (n === 1 ? { opacity: 1, fadeMs: 0 } : layerFade(blends[`f${n}` as Key]))
  const drawer = (n: number): CopyFade => (n === 1 ? { opacity: 1, fadeMs: 0 } : layerFade(blends[`d${n}` as Key]))
  const cover = (n: number): CopyFade => (n === 1 ? { opacity: 1, fadeMs: 0 } : layerFade(blends[`c${n}` as Key]))
  return { frame, drawer, cover }
}

export const COLOURS = [1, 2, 3, 4, 5, 6, 7, 8] as const

/**
 * The eight stacked copies of a side window's frame (wms `pl1_1` .. `pl8_8`): per colour, eight
 * slices (four corners, four stretch tiles). `bottom` is the bottom-left slice's distance from
 * the view's bottom (113, or 163 in the visualization window, whose drawer hangs below).
 */
export function PhasedFrame({ w, h, bottom, frame }: { w: number; h: number; bottom: number; frame: (n: number) => CopyFade }) {
  const top = h - bottom
  return (
    <>
      {COLOURS.map((n) => {
        const b = frame(n)
        return (
          <Layer key={n} z={n} w={w} h={h} opacity={n === 1 ? undefined : b.opacity} fadeMs={b.fadeMs || undefined}>
            <Layer y={170} w={186} h={top - 170} img={I[`f_left_s_${n}.png`]} tiled />
            <Layer x={186} y={top - 2} w={w - 174 - 186} h={115} img={I[`f_bot_s_${n}.png`]} tiled />
            <Layer x={w - 205} y={166} w={205} h={top - 2 - 166} img={I[`f_right_s_${n}.png`]} tiled />
            <Layer x={174} w={w - 201 - 174} h={166} img={I[`f_top_s_${n}.png`]} tiled />
            <Layer img={I[`f_top_left_${n}.png`]} shaped />
            <Layer y={top} img={I[`f_bot_left_${n}.png`]} shaped />
            <Layer x={w - 174} y={top - 2} img={I[`f_bot_right_${n}.png`]} shaped />
            <Layer x={w - 201} img={I[`f_top_right_${n}.png`]} shaped />
          </Layer>
        )
      })}
    </>
  )
}

/** The common window chrome: frame copies + the round × (f_close) top-right. */
export function FrameChrome({
  w,
  h,
  bottom,
  frame,
  onClose,
  children,
}: {
  w: number
  h: number
  bottom: number
  frame: (n: number) => CopyFade
  onClose: () => void
  children?: ReactNode
}) {
  return (
    <>
      <PhasedFrame w={w} h={h} bottom={bottom} frame={frame} />
      {children}
      <Layer x={w - 61} y={37} z={30} w={26} h={20}>
        <CloseButton onClose={onClose} />
      </Layer>
    </>
  )
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return <ImageButton img={I["f_close_no.png"]} hover={I["f_close_hov.png"]} down={I["f_close_do.png"]} tooltip="Close" onClick={onClose} />
}
