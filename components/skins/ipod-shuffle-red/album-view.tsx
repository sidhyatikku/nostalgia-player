"use client"

// The album window (not in the original: the playing album's info and cover). The skin is one
// photo, so the frame is cut from it (background.bmp): a bigger (PRODUCT)RED aluminium slab, its
// lit left edge, shaded right edge and both top-edge buttons, around a panel in the click wheel's
// white. The buttons work as on the shuffle, with no art of their own (only the cursor and
// tooltips show them): the right one (Close on the player) closes, the left one flips between the
// info page and the cover.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { assets } from "./assets.gen"
import { Cut } from "@/components/wmp/cut"

const BODY = assets.images["background.bmp"]

/** The slab's corners and edges (the photo's top edge starts at y 3, under the buttons). */
const EDGE = 14
/** The panel's side: the slab is sized around a square panel (for the zoomed cover). */
const PANEL = 264
/** The slab around it: EDGE + 4 at the sides, EDGE + 6 above and EDGE + 4 below. */
export const ALBUM_W = PANEL + 2 * (EDGE + 4)
export const ALBUM_H = PANEL + 2 * EDGE + 10

/** An art-less button over part of the photo, like the shuffle's mapped regions. */
function Region({ x, y, w, h, tooltip, onClick }: { x: number; y: number; w: number; h: number; tooltip: string; onClick: () => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={tooltip}
      title={tooltip}
      className="wmp-focus"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onClick()
        }
      }}
      style={{ position: "absolute", left: x, top: y, width: w, height: h, cursor: "pointer", pointerEvents: "auto" }}
    />
  )
}

export function AlbumView({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const w = ALBUM_W
  const h = ALBUM_H
  const panel = { x: EDGE + 4, y: EDGE + 6, w: PANEL, h: PANEL }
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {/* The top edge with the left button (x 122-151) and the right corner with the right one
          (x 190-223), the edges and the face (column 20, which keeps its light falloff). */}
      <Cut img={BODY} s={[0, 0, EDGE, EDGE]} x={0} y={0} />
      <Cut img={BODY} s={[60, 0, 1, EDGE]} x={EDGE} y={0} w={w - EDGE - 34} />
      <Cut img={BODY} s={[122, 0, 30, EDGE]} x={70} y={0} />
      <Cut img={BODY} s={[190, 0, 34, EDGE]} x={w - 34} y={0} />
      <Cut img={BODY} s={[0, 100, EDGE, 1]} x={0} y={EDGE} h={h - 2 * EDGE} />
      <Cut img={BODY} s={[20, EDGE, 1, 180]} x={EDGE} y={EDGE} w={w - 2 * EDGE} h={h - 2 * EDGE} />
      <Cut img={BODY} s={[BODY.w - EDGE, 100, EDGE, 1]} x={w - EDGE} y={EDGE} h={h - 2 * EDGE} />
      <Cut img={BODY} s={[0, BODY.h - EDGE, EDGE, EDGE]} x={0} y={h - EDGE} />
      <Cut img={BODY} s={[60, BODY.h - EDGE, 1, EDGE]} x={EDGE} y={h - EDGE} w={w - 2 * EDGE} />
      <Cut img={BODY} s={[BODY.w - EDGE, BODY.h - EDGE, EDGE, EDGE]} x={w - EDGE} y={h - EDGE} />

      {/* Where the player's Stop (126-147 x 0-11) and Close (196-216 x 0-9) regions are. */}
      <Region x={74} y={0} w={22} h={12} tooltip={page === "art" ? "Show Album Info" : "Show Album Art"} onClick={() => setPage(page === "art" ? "info" : "art")} />
      <Region x={w - 28} y={0} w={21} h={10} tooltip="Close" onClick={onClose} />

      <div
        style={{
          position: "absolute",
          left: panel.x,
          top: panel.y,
          width: panel.w,
          height: panel.h,
          borderRadius: 10,
          overflow: "hidden",
          pointerEvents: "auto",
        }}
      >
        <AlbumInfoPanel
          w={panel.w}
          h={panel.h}
          page={page}
          onPage={setPage}
          look={{
            // The wheel's white and shade, the body's red and its dark edge for the text.
            background: "#f8f7f7",
            color: "#5f1010",
            accent: "#dc2b2b",
            border: "#d0d0d0",
            font: "Helvetica",
            sizePt: 8,
          }}
        />
      </div>
    </div>
  )
}
