"use client"

// Zen Garden's album window: a sand box tray like the ones the wooden tabs open, as a window of
// its own. The visuals tray's hollow wooden frame (bottomboxcc.gif) is nine-sliced around the
// playlist tray's raked sand (plback.gif, repeated), and the panel's dark close stone closes it.
// Clicking the cover flips between the album info and the cover; the window resizes from its
// bottom-right corner.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images
const frame = I["bottomboxcc.gif"]
const sand = I["plback.gif"]

export const ALBUM_SIZE = { w: 290, h: 300, minW: 200, minH: 200 }

/** The wood's thickness in bottomboxcc.gif (top / bottom, left / right). */
const WOOD_Y = 6
const WOOD_X = 9
/** plback.gif's rows 0-120: its last two rows are lighter and would stripe the sand. */
const SAND_H = 121

/** The raked sand, repeated over w x h (one tile per sand cell). */
function Sand({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const cols = Math.ceil(w / sand.w)
  const rows = Math.ceil(h / SAND_H)
  return (
    <div aria-hidden style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", pointerEvents: "auto" }}>
      {Array.from({ length: cols * rows }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: (i % cols) * sand.w,
            top: Math.floor(i / cols) * SAND_H,
            width: sand.w,
            height: SAND_H,
            backgroundImage: `url(${sand.src})`,
          }}
        />
      ))}
    </div>
  )
}

export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Sand x={WOOD_X} y={WOOD_Y} w={w - 2 * WOOD_X} h={h - 2 * WOOD_Y} />
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          boxSizing: "border-box",
          borderStyle: "solid",
          borderWidth: `${WOOD_Y}px ${WOOD_X}px`,
          borderImage: `url(${frame.src}) ${WOOD_Y} ${WOOD_X} stretch`,
          pointerEvents: "none",
        }}
      />
      {/* The frame's wood drags the window (the border-image itself takes no mouse). */}
      <div aria-hidden style={{ position: "absolute", left: 0, top: 0, width: w, height: WOOD_Y, pointerEvents: "auto" }} />
      <div aria-hidden style={{ position: "absolute", left: 0, top: h - WOOD_Y, width: w, height: WOOD_Y, pointerEvents: "auto" }} />
      <div aria-hidden style={{ position: "absolute", left: 0, top: 0, width: WOOD_X, height: h, pointerEvents: "auto" }} />
      <div aria-hidden style={{ position: "absolute", left: w - WOOD_X, top: 0, width: WOOD_X, height: h, pointerEvents: "auto" }} />

      {/* The panel's close stone, set in the sand at the top right as on the panel */}
      <ImageButton x={w - WOOD_X - 18} y={WOOD_Y + 2} img={I["closebc.gif"]} hover={I["x.gif"]} down={I["closedc.gif"]} tooltip="Close" onClick={onClose} />

      <div style={{ position: "absolute", left: WOOD_X + 4, top: WOOD_Y + 28 }}>
        {/* The playlist's look: black on the sand, indigo for what's playing. The info page lets
            the raked sand show through; the cover page sits on the sand's average colour, so its
            caption fades in over the cover. */}
        <AlbumInfoPanel
          w={w - 2 * WOOD_X - 8}
          h={h - 2 * WOOD_Y - 32}
          page={page}
          onPage={setPage}
          look={{
            background: page === "art" ? "#B59E74" : "transparent",
            color: "#000000",
            accent: "#3D4182",
            muted: "#5E4A2A",
            border: "#7A5A2A",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
      <ResizeGrip win={win} x={w - 14} y={h - 14} w={14} h={14} />
    </div>
  )
}
