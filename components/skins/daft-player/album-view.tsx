"use client"

// The album window (not in the original: the playing album's info and cover). The skin has one
// window, so the frame is cut from the helmet (background.bmp): the two rainbow ear panels on
// either side of a strip of the glossy black visor, the album details in a box drawn like the
// screen under the visor, and two of the chin's dots below: purple ✕ (Close) and green ⏭, which
// flips between the info page and the cover. The dots light with hover.bmp's symbols.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { assets } from "./assets.gen"
import { Cut, CutButton } from "@/components/wmp/cut"

const I = assets.images
const HELMET = I["background.bmp"]
const HOVER = I["hover.bmp"]

/** The ear panels' width (background.bmp x 86-127 and 218-259, y 62-297). */
const EAR = 42
/** The screen box sits 10 in from the ears, 14 below the top and 36 above the bottom (the dots). */
const BOX = { side: EAR + 10, top: 14, bottom: 36 }

export const ALBUM_H = 300
/** Wide enough that the album details (the box less its 1-px rim) are square (248 x 248). */
export const ALBUM_W = ALBUM_H - BOX.top - BOX.bottom + 2 * BOX.side

export function AlbumView({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const w = ALBUM_W
  const h = ALBUM_H
  const box = { x: BOX.side, y: BOX.top, w: w - 2 * BOX.side, h: h - BOX.top - BOX.bottom }
  const dot = { borderRadius: "50%" }
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 22, overflow: "hidden" }}>
      {/* The visor's gloss: one column (x 173, y 62-201) stretched across. */}
      <Cut img={HELMET} s={[173, 62, 1, 140]} x={EAR} y={0} w={w - 2 * EAR} h={h} />
      <Cut img={HELMET} s={[86, 62, EAR, 236]} x={0} y={0} h={h} />
      <Cut img={HELMET} s={[218, 62, EAR, 236]} x={w - EAR} y={0} h={h} />

      {/* The screen box under the visor: a #3d3d3e rim (sampled) around black. */}
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          boxSizing: "border-box",
          border: "1px solid #3d3d3e",
          borderRadius: 4,
          background: "#000000",
          overflow: "hidden",
          pointerEvents: "auto",
        }}
      >
        <AlbumInfoPanel
          w={box.w - 2}
          h={box.h - 2}
          page={page}
          onPage={setPage}
          look={{
            // The LED orange of the bars and texts, the peaks' yellow, the sliders' grey groove.
            background: "#000000",
            color: "#FF5901",
            accent: "#F0D70D",
            border: "#5c5c5c",
            font: "Verdana",
            sizePt: 7,
          }}
        />
      </div>

      <CutButton img={HELMET} hover={HOVER} s={[116, 303, 13, 13]} x={w / 2 - 22} y={h - 28} tooltip="Close" onClick={onClose} style={dot} />
      <CutButton
        img={HELMET}
        hover={HOVER}
        s={[189, 312, 15, 15]}
        x={w / 2 + 7}
        y={h - 29}
        tooltip={page === "art" ? "Show Album Info" : "Show Album Art"}
        onClick={() => setPage(page === "art" ? "info" : "art")}
        style={dot}
      />
    </div>
  )
}
