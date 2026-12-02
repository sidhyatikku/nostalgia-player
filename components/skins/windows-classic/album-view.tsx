"use client"

// Windows Classic's album window. The skin has only the one view, so the window is built from its
// own art (background.bmp): the silver bezel around the big screen, its exact profiles taken one
// pixel wide (the top edge, the left and right sides) and stretched, mitred at the corners and
// rounded like the screen; the green LCD strip under the screen, carrying the album title as
// the main LCD carries the track; the screen's black; and the round close knob from the
// close / restore / minimize pod. Clicking the cover flips between the album info and the cover;
// the window resizes from its bottom-right corner.

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { WmpText } from "@/components/wmp/skin-text"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images
const bg = I["background.bmp"]

export const ALBUM_SIZE = { w: 320, h: 300, minW: 240, minH: 220 }

type Rect = readonly [x: number, y: number, w: number, h: number]

/** The `src` rectangle of background.bmp scaled into x, y, w, h, cut to `clip` (a polygon). Frame pieces drag the window. */
function Piece({ src, x, y, w, h, clip, flipY }: { src: Rect; x: number; y: number; w: number; h: number; clip?: string; flipY?: boolean }) {
  return (
    <svg
      aria-hidden
      width={w}
      height={h}
      viewBox={src.join(" ")}
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        left: x,
        top: y,
        pointerEvents: "auto",
        clipPath: clip ? `polygon(${clip})` : undefined,
        transform: flipY ? "scaleY(-1)" : undefined,
      }}
    >
      <image href={bg.src} width={bg.w} height={bg.h} />
    </svg>
  )
}

// One-pixel profiles of the bezel: the top edge (column 200), the left side (row 90) and the
// right side (row 120), each from the black outline in; the LCD strip (column 200).
const TOP_EDGE: Rect = [200, 0, 1, 15]
const LEFT_SIDE: Rect = [27, 90, 24, 1]
const RIGHT_SIDE: Rect = [352, 120, 25, 1]
const LCD: Rect = [200, 238, 1, 20]
const T = 15
const L = 24
const R = 25
/** The bezel's rounded outer corners. */
const RADIUS = 18

export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  const album = player.current?.album ?? player.playlist?.album
  const lcdY = h - T - LCD[3]
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: RADIUS, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: L, top: T, width: w - L - R, height: h - 2 * T, background: "#000", pointerEvents: "auto" }} />
        {/* Mitred like a picture frame: each side ends on the diagonal of its corner. */}
        <Piece src={LEFT_SIDE} x={0} y={0} w={L} h={h} clip={`0 0, ${L}px ${T}px, ${L}px ${h - T}px, 0 ${h}px`} />
        <Piece src={RIGHT_SIDE} x={w - R} y={0} w={R} h={h} clip={`0 ${T}px, ${R}px 0, ${R}px ${h}px, 0 ${h - T}px`} />
        <Piece src={TOP_EDGE} x={0} y={0} w={w} h={T} clip={`0 0, ${w}px 0, ${w - R}px ${T}px, ${L}px ${T}px`} />
        {/* The bottom edge is the top edge upside down (scaleY flips the clip with it). */}
        <Piece src={TOP_EDGE} x={0} y={h - T} w={w} h={T} clip={`0 0, ${w}px 0, ${w - R}px ${T}px, ${L}px ${T}px`} flipY />
        <Piece src={LCD} x={L} y={lcdY} w={w - L - R} h={LCD[3]} />
      </div>
      {/* The outline where the rounding cuts the bezel's own */}
      <div style={{ position: "absolute", inset: 0, borderRadius: RADIUS, border: "1px solid #000", pointerEvents: "none" }} />

      {/* The LCD's dark-green text, centred like the main LCD */}
      <WmpText x={L + 6} y={lcdY + 4} w={w - L - R - 12} value={album?.name ?? ""} sizePt={8} color="#003300" align="center" />

      {/* The close knob (ff0000, a 31 px circle centred at 27.5, 15.5 in the sheet) on the right bezel */}
      <ButtonGroup
        x={w - 40}
        y={19}
        z={2}
        img={I["closeminimizebtnset_default.bmp"]}
        hover={I["closeminimizebtnset_hover.bmp"]}
        down={I["closeminimizebtnset_down.bmp"]}
        map={assets.maps["closeminimizebtnset_map.bmp"]}
        elements={[{ color: "ff0000", tooltip: "Close", onClick: onClose }]}
      />

      <div style={{ position: "absolute", left: L + 4, top: T + 4 }}>
        {/* The playlist's look: grey on black, green for what's playing. */}
        <AlbumInfoPanel
          w={w - L - R - 8}
          h={lcdY - T - 8}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#CCCCCC",
            accent: "#84A594",
            muted: "#999999",
            border: "#4D4D4D",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
      <ResizeGrip win={win} x={w - 18} y={h - 18} w={18} h={18} />
    </div>
  )
}
