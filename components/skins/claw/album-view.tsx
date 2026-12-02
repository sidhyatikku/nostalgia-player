"use client"

// Claw's album window. The skin has only the one view, so the window is built from its own
// art (background.bmp): the clamp's crossbar with its black status pill on top (the album title
// runs in the pill like the status text), the ice-blue jaws on the sides and the crossbar's
// profile as the bottom rail, around the screen's black, with the skin's yellow-X close button.
// Clicking the cover flips between the album info and the cover; the window resizes from its
// bottom-right corner.

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { SkinText } from "@/components/wmp/skin-text"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images
const bg = I["background.bmp"]

export const ALBUM_SIZE = { w: 300, h: 280, minW: 220, minH: 200 }

type Rect = readonly [x: number, y: number, w: number, h: number]

/** The `src` rectangle of background.bmp scaled into x, y, w, h (mirrored with `flip`). Frame pieces drag the window. */
function Piece({ src, x, y, w, h, flip }: { src: Rect; x: number; y: number; w: number; h: number; flip?: boolean }) {
  return (
    <svg
      aria-hidden
      width={w}
      height={h}
      viewBox={src.join(" ")}
      preserveAspectRatio="none"
      style={{ position: "absolute", left: x, top: y, pointerEvents: "auto", transform: flip ? "scaleX(-1)" : undefined }}
    >
      <image href={bg.src} width={bg.w} height={bg.h} />
    </svg>
  )
}

// The crossbar between the screws (rows 46-95): its left end with the pill's rounded end (mirrored
// for the right end) and a stretch of its middle; one row of each jaw beside the screen; one
// column of the bar for the bottom rail.
const BAR_END: Rect = [81, 46, 26, 50]
const BAR_MID: Rect = [107, 46, 78, 50]
const LEFT_JAW: Rect = [25, 150, 28, 1]
const RIGHT_JAW: Rect = [236, 150, 28, 1]
const RAIL: Rect = [84, 46, 1, 50]
const TOP = 50
const BOTTOM = 18
const SIDE = 28

/** The LCD text style of the status and metadata texts. */
const LCD = { sizePt: 8, bold: true, color: "#5AD5EB", align: "center", scrolling: true, scrollDelay: 85, scrollAmount: 1 } as const

export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  const album = player.current?.album ?? player.playlist?.album
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", left: SIDE, top: TOP, width: w - 2 * SIDE, height: h - TOP - BOTTOM, background: "#000", pointerEvents: "auto" }} />
      <Piece src={LEFT_JAW} x={0} y={TOP} w={SIDE} h={h - TOP - BOTTOM} />
      <Piece src={RIGHT_JAW} x={w - SIDE} y={TOP} w={SIDE} h={h - TOP - BOTTOM} />
      <Piece src={RAIL} x={0} y={h - BOTTOM} w={w} h={BOTTOM} />
      <Piece src={BAR_MID} x={BAR_END[2]} y={0} w={w - 2 * BAR_END[2]} h={TOP} />
      <Piece src={BAR_END} x={0} y={0} w={BAR_END[2]} h={TOP} />
      <Piece src={BAR_END} x={w - BAR_END[2]} y={0} w={BAR_END[2]} h={TOP} flip />

      {/* The pill (rows 59-79 of the bar) */}
      <SkinText x={16} y={17} w={w - 32} value={album?.name ?? ""} {...LCD} />
      {/* On the right jaw, as the main window's close sits on the screw's ball */}
      <ImageButton
        x={w - SIDE + 2}
        y={TOP + 2}
        z={2}
        img={I["close_up.bmp"]}
        hover={I["close_hover.bmp"]}
        down={I["close_down.bmp"]}
        tooltip="Close"
        onClick={onClose}
      />

      <div style={{ position: "absolute", left: SIDE + 3, top: TOP + 3 }}>
        {/* The playlist's look: ice blue on black. */}
        <AlbumInfoPanel
          w={w - 2 * SIDE - 6}
          h={h - TOP - BOTTOM - 6}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#CDEFF7",
            accent: "#5AD5EB",
            muted: "#4A9DB8",
            border: "#1f4f66",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
      <ResizeGrip win={win} x={w - 14} y={h - 14} w={14} h={14} />
    </div>
  )
}
