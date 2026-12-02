"use client"

// Age of Kings' album window. The skin has only the one view, so the window is built from its
// own art: the carved stone that frames the screen in background.bmp (the cornice and its
// trefoils on top, the dentil band under the screen at the bottom, over the gold frieze of the
// seek bar), the fluted pillar right of the screen on both sides (mirrored on the left), the
// screen's black inside, and the stone-set "X" of the minimize / close pair. Clicking the cover
// flips between the album info and the cover; the window resizes from its bottom-right corner.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import type { SkinImage } from "@/components/wmp/types"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images
const bg = I["background.bmp"]

export const ALBUM_SIZE = { w: 300, h: 300, minW: 230, minH: 200 }

type Rect = readonly [x: number, y: number, w: number, h: number]

/** The `src` rectangle of `img`, repeated to fill x, y, w, h (mirrored with `flip`). Frame pieces drag the window. */
function Tile({ img, src, x, y, w, h, flip }: { img: SkinImage; src: Rect; x: number; y: number; w: number; h: number; flip?: boolean }) {
  const [sx, sy, sw, sh] = src
  const cols = Math.max(1, Math.ceil(w / sw))
  const rows = Math.max(1, Math.ceil(h / sh))
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        overflow: "hidden",
        pointerEvents: "auto",
        transform: flip ? "scaleX(-1)" : undefined,
      }}
    >
      {Array.from({ length: cols * rows }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: (i % cols) * sw,
            top: Math.floor(i / cols) * sh,
            width: sw,
            height: sh,
            backgroundImage: `url(${img.src})`,
            backgroundPosition: `${-sx}px ${-sy}px`,
          }}
        />
      ))}
    </div>
  )
}

// Pieces of background.bmp (and the seek bar's frieze), clear of the knight and his shield.
const CORNICE: Rect = [115, 133, 128, 22]
const DENTILS: Rect = [115, 263, 128, 16]
const PILLAR: Rect = [246, 165, 19, 90]
const FRIEZE: Rect = [30, 0, 129, 17]
const TOP = 22
const BOTTOM = 16 + 17
const SIDE = 19

export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", left: SIDE, top: TOP, width: w - 2 * SIDE, height: h - TOP - BOTTOM, background: "#000", pointerEvents: "auto" }} />
      <Tile img={bg} src={PILLAR} x={0} y={TOP} w={SIDE} h={h - TOP - BOTTOM} flip />
      <Tile img={bg} src={PILLAR} x={w - SIDE} y={TOP} w={SIDE} h={h - TOP - BOTTOM} />
      <Tile img={bg} src={CORNICE} x={0} y={0} w={w} h={TOP} />
      <Tile img={bg} src={DENTILS} x={0} y={h - BOTTOM} w={w} h={16} />
      <Tile img={I["seeksliderbg.bmp"]} src={FRIEZE} x={0} y={h - 17} w={w} h={17} />

      {/* The "X" half of close_min (its "_" half belongs to no element, so it isn't drawn) */}
      <ButtonGroup
        x={w - SIDE - 2 - 36}
        y={3}
        img={I["close_min_up.bmp"]}
        hover={I["close_min_hover.bmp"]}
        down={I["close_min_down.bmp"]}
        map={assets.maps["close_min_map.bmp"]}
        elements={[{ color: "00ff00", tooltip: "Close", onClick: onClose }]}
      />

      <div style={{ position: "absolute", left: SIDE + 4, top: TOP + 4 }}>
        {/* The playlist's look: white on the screen's black, gold for what's playing. */}
        <AlbumInfoPanel
          w={w - 2 * SIDE - 8}
          h={h - TOP - BOTTOM - 8}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#FFFFFF",
            accent: "#FFD34A",
            muted: "#B8A57A",
            border: "#5C4A1E",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
      <ResizeGrip win={win} x={w - 14} y={h - 14} w={14} h={14} />
    </div>
  )
}
