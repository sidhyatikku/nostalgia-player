"use client"

// World of Warcraft's two colour themes ("HTCP" in warcraft.js): _1 = bronze, _2 = gold.
// The main window owns the choice (pref htcpID: "1" gold, "2" bronze); every other window
// polls that preference on its own timer and cross-fades its gilded frame to match
// (htcpStartupEq/Pl/Vis/Info + htcpEq/Pl/Vis/Info, js:929-1393).

import { useState } from "react"
import { Layer } from "@/components/wmp/layer"
import { loadPref } from "@/components/wmp/prefs"
import { useViewTimer } from "@/components/wmp/timers"
import { assets, type ImageName } from "./assets.gen"

export const ID = assets.id
const I = assets.images

export type Color = 1 | 2

/** `name_N.png` for the current button set (new_htcpXButtons(color) built these by eval). */
export const themed = (name: string, color: Color) => I[`${name}_${color}.png` as ImageName]

type Follower = {
  /** eqStatus / plStatus / visStatus / infoStatus: 1 once the gold set is applied. */
  status: number
  /** The `_2` frame pieces' alphaBlend. */
  alpha: number
  fadeMs: number
  /** The window's button images. */
  color: Color
}

/** htcpEq() / htcpPl() / htcpVis() / htcpInfo(): follow the main window's colour. */
function htcpStep(s: Follower): Follower {
  const winTimer = Number(loadPref(ID, "htcpTimer", "--")) || 0
  const htcpAlpha = loadPref(ID, "htcpID", "--")
  if (htcpAlpha === "1" && s.status === 0) {
    // blendFrameSlow(win, 2, 255, winTimer); new_htcpXButtons(2); status++
    return { status: s.status + 1, alpha: 255, fadeMs: winTimer, color: 2 }
  }
  if (htcpAlpha === "2" && s.status === 1) {
    // blendFrameSlow(win, 2, 0, winTimer); new_htcpXButtons(1); status = 0
    return { status: 0, alpha: 0, fadeMs: winTimer, color: 1 }
  }
  return s
}

/** htcpStartupX(): apply the saved colour instantly (blendFrameFast), then run htcpX() once. */
function htcpStartup(): Follower {
  // var xStatus = 1; the _2 pieces start at alphaBlend="0"; buttons as declared (_1).
  const s: Follower = { status: 1, alpha: 0, fadeMs: 0, color: 1 }
  const htcpAlpha = loadPref(ID, "htcpID", "--")
  if (htcpAlpha === "1") {
    s.alpha = 255
    s.status = 0
  } else if (htcpAlpha === "2") {
    s.alpha = 0
    s.status = 1
  }
  return { ...htcpStep(s), fadeMs: 0 }
}

/**
 * A secondary window's colour follower. `intervalMs` is the view's timerInterval: 500 ms for
 * EQ, visualization and info, 800 ms for the playlist, so the windows ripple into the new
 * colour 0.5-0.8 s after the main window.
 */
export function useThemeFollower(intervalMs: number) {
  const [s, setS] = useState(htcpStartup)
  useViewTimer(intervalMs, () => setS(htcpStep))
  return { opacity: s.alpha / 255, fadeMs: s.fadeMs, color: s.color }
}

type Piece = { name: string; x: number; y: number; w?: number; h?: number; z: number; tiled?: boolean }

/** The playlist window's eight pieces (pl1..pl8, wms:164-180). Tiles fill between the corners. */
function plPieces(W: number, H: number): Piece[] {
  return [
    { name: "pl_top_left", x: 0, y: 0, z: 2 },
    { name: "pl_left_tile", x: 0, y: 110, w: 208, h: H - 256, z: 1, tiled: true },
    { name: "pl_bot_left", x: 0, y: H - 146, z: 2 },
    { name: "pl_bot_tile", x: 208, y: H - 146, w: W - 410, h: 146, z: 1, tiled: true },
    { name: "pl_bot_right", x: W - 202, y: H - 148, z: 2 },
    { name: "pl_right_tile", x: W - 180, y: 106, w: 180, h: H - 254, z: 1, tiled: true },
    { name: "pl_top_right", x: W - 180, y: 0, z: 2 },
    { name: "pl_top_tile", x: 208, y: 0, w: W - 388, h: 118, z: 1, tiled: true },
  ]
}

/** The vis/video/info windows' eight pieces (vis1..vis8 etc.); the info window swaps two corners. */
function fPieces(W: number, H: number, info: boolean): Piece[] {
  return [
    { name: info ? "i_top_left" : "f_top_left", x: 0, y: 0, z: 2 },
    { name: "f_left_tile", x: 0, y: 109, w: 175, h: H - 254, z: 1, tiled: true },
    { name: "f_bot_left", x: 0, y: H - 145, z: 2 },
    { name: "f_bot_tile", x: 172, y: H - 145, w: W - 344, h: 145, z: 1, tiled: true },
    { name: info ? "i_bot_right" : "f_bot_right", x: W - 172, y: H - 145, z: 2 },
    { name: "f_right_tile", x: W - 172, y: 109, w: 172, h: H - 254, z: 1, tiled: true },
    { name: "f_top_right", x: W - 172, y: 0, z: 2 },
    { name: "f_top_tile", x: 172, y: 0, w: W - 344, h: 109, z: 1, tiled: true },
  ]
}

function Pieces({ pieces, color, passThrough }: { pieces: Piece[]; color: Color; passThrough?: boolean }) {
  return pieces
    .filter((p) => (p.w ?? 1) > 0 && (p.h ?? 1) > 0)
    .map((p) => (
      <Layer
        key={p.name}
        x={p.x}
        y={p.y}
        z={p.z}
        w={p.w}
        h={p.h}
        img={themed(p.name, color)}
        tiled={p.tiled}
        shaped={!p.tiled}
        passThrough={passThrough}
      />
    ))
}

/**
 * A gilded window frame: the bronze `_1` pieces, and the gold `_2` pieces above them faded by
 * the colour follower (zIndex 3/4 over 1/2 in the .wms).
 */
export function ThemedFrame({
  kind,
  w,
  h,
  gold,
}: {
  kind: "pl" | "f" | "i"
  w: number
  h: number
  gold: { opacity: number; fadeMs: number }
}) {
  const pieces = kind === "pl" ? plPieces(w, h) : fPieces(w, h, kind === "i")
  return (
    <>
      <Pieces pieces={pieces} color={1} />
      <Layer z={3} w={w} h={h} opacity={gold.opacity} fadeMs={gold.fadeMs}>
        <Pieces pieces={pieces} color={2} passThrough />
      </Layer>
    </>
  )
}
