"use client"

// Cerulean's album window: the screen that rises out of her skull for the audio settings and the
// playlist, as a window of its own. Its pieces (screen_left / screen_middle / screen_right) only
// ever show their top: the rest hides behind the brow. So the window is the left piece's rounded
// top corner and rim, one row of its side stretched down, the middle piece's top edge stretched
// across, all mirrored for the right side and the bottom, around the screen's periwinkle face,
// with the screen's own close button. Clicking the cover flips between the album info and the
// cover; the window resizes from its bottom-right corner.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import type { SkinImage } from "@/components/wmp/types"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images

export const ALBUM_SIZE = { w: 300, h: 290, minW: 230, minH: 200 }

type Rect = readonly [x: number, y: number, w: number, h: number]

/** The `src` rectangle of `img` scaled into x, y, w, h, mirrored with `flip`. Frame pieces drag the window. */
function Piece({ img, src, x, y, w, h, flip = "" }: { img: SkinImage; src: Rect; x: number; y: number; w: number; h: number; flip?: "" | "x" | "y" | "xy" }) {
  const sx = flip.includes("x") ? -1 : 1
  const sy = flip.includes("y") ? -1 : 1
  return (
    <svg
      aria-hidden
      width={w}
      height={h}
      viewBox={src.join(" ")}
      preserveAspectRatio="none"
      style={{ position: "absolute", left: x, top: y, pointerEvents: "auto", transform: flip ? `scale(${sx}, ${sy})` : undefined }}
    >
      <image href={img.src} width={img.w} height={img.h} />
    </svg>
  )
}

const left = I["screen_left.bmp"]
const middle = I["screen_middle.bmp"]
/** The rounded top of the left piece and one row of its side; one column of the middle piece's top. */
const CORNER: Rect = [0, 0, 78, 30]
const SIDE_ROW: Rect = [0, 30, 78, 1]
const EDGE: Rect = [30, 0, 1, 30]
const FACE = "#9AACDB"

export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  const cw = CORNER[2]
  const ch = CORNER[3]
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", left: cw, top: ch, width: w - 2 * cw, height: h - 2 * ch, background: FACE, pointerEvents: "auto" }} />
      <Piece img={left} src={CORNER} x={0} y={0} w={cw} h={ch} />
      <Piece img={left} src={SIDE_ROW} x={0} y={ch} w={cw} h={h - 2 * ch} />
      <Piece img={left} src={CORNER} x={0} y={h - ch} w={cw} h={ch} flip="y" />
      <Piece img={middle} src={EDGE} x={cw} y={0} w={w - 2 * cw} h={ch} />
      <Piece img={middle} src={EDGE} x={cw} y={h - ch} w={w - 2 * cw} h={ch} flip="y" />
      <Piece img={left} src={CORNER} x={w - cw} y={0} w={cw} h={ch} flip="x" />
      <Piece img={left} src={SIDE_ROW} x={w - cw} y={ch} w={cw} h={h - 2 * ch} flip="x" />
      <Piece img={left} src={CORNER} x={w - cw} y={h - ch} w={cw} h={ch} flip="xy" />

      {/* Where screen_right's close button sits (47 px into the 78 px piece). */}
      <ImageButton
        x={w - 31}
        y={3}
        z={2}
        img={I["close_01df.bmp"]}
        hover={I["close_02rv.bmp"]}
        down={I["close_03dwn.bmp"]}
        tooltip="Close"
        onClick={onClose}
      />

      <div style={{ position: "absolute", left: 20, top: 24 }}>
        {/* The playlist's look: black on the periwinkle face, navy for what's playing. */}
        <AlbumInfoPanel
          w={w - 40}
          h={h - 48}
          page={page}
          onPage={setPage}
          look={{
            background: FACE,
            color: "#000000",
            accent: "#263D6F",
            muted: "#4A5C94",
            border: "#6A7CB3",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
      <ResizeGrip win={win} x={w - 16} y={h - 16} w={16} h={16} />
    </div>
  )
}
