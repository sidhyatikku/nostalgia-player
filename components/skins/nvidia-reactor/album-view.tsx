"use client"

// The album window (not in the original: the playing album's info and cover), built from the
// equalizer window's art (nvidia.wms eqView, eq_back.png): its title bar with the NVIDIA tab and
// ✕, the ◀ ▶ preset bar (here flipping between the info page and the cover, the page name in
// the preset title's place), the bevelled sides and the bottom bar, cut from the bitmap and
// stretched around the panel.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { SkinText } from "@/components/wmp/skin-text"
import { assets } from "./assets.gen"
import type { SoundName } from "./main-view"
import { Cut } from "@/components/wmp/cut"

const I = assets.images
const EQ = I["eq_back.png"]

/** The panel's side: the frame is sized around a square panel (for the zoomed cover). */
const PANEL = 282
/** The frame around it: 14 px at the sides, 62 above (the title and preset bars), 36 below (the bottom bar). */
export const ALBUM_W = PANEL + 28
export const ALBUM_H = PANEL + 98

export function AlbumView({ onClose, playSound }: { onClose: () => void; playSound: (name: SoundName) => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const w = ALBUM_W
  const h = ALBUM_H
  const flip = () => {
    playSound("button.wav")
    setPage((p) => (p === "art" ? "info" : "art"))
  }
  const other = page === "art" ? "Album Info" : "Album Art"
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {/* Title bar and preset bar (rows 0-59): the logo end, the plain middle, the ✕ end. */}
      <Cut img={EQ} s={[0, 0, 60, 60]} x={0} y={0} />
      <Cut img={EQ} s={[60, 0, 180, 60]} x={60} y={0} w={w - 105} />
      <Cut img={EQ} s={[240, 0, 45, 60]} x={w - 45} y={0} />
      {/* Sides and panel: row 120 of the rims and the #292b2f panel, stretched. */}
      <Cut img={EQ} s={[0, 120, 12, 1]} x={0} y={60} h={h - 92} />
      <Cut img={EQ} s={[14, 120, 1, 1]} x={12} y={60} w={w - 24} h={h - 92} />
      <Cut img={EQ} s={[273, 120, 12, 1]} x={w - 12} y={60} h={h - 92} />
      {/* Bottom bar (rows 245-276), right of the EQ's button tab. */}
      <Cut img={EQ} s={[0, 245, 14, 32]} x={0} y={h - 32} />
      <Cut img={EQ} s={[100, 245, 160, 32]} x={14} y={h - 32} w={w - 39} />
      <Cut img={EQ} s={[260, 245, 25, 32]} x={w - 25} y={h - 32} />

      <ImageButton
        x={w - 39}
        img={I["eq_close_no.png"]}
        hover={I["eq_close_hov.gif"]}
        down={I["eq_close_do.png"]}
        tooltip="Close"
        onClick={onClose}
      />
      <ImageButton x={14} y={36} img={I["eq_prev_no.png"]} down={I["eq_prev_do.png"]} tooltip={`Show ${other}`} onClick={flip} />
      <ImageButton x={w - 40} y={36} img={I["eq_next_no.png"]} down={I["eq_next_do.png"]} tooltip={`Show ${other}`} onClick={flip} />
      <SkinText x={43} y={40} w={w - 86} value={page === "art" ? "Album Art" : "Album Info"} font="Tahoma" sizePt={8} bold color="#9DE24F" align="center" passThrough />

      <div style={{ position: "absolute", left: 14, top: 62, width: PANEL, height: PANEL, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={PANEL}
          h={PANEL}
          page={page}
          onPage={setPage}
          look={{
            // The EQ's panel grey and bevels, the white of the "nVIDIA" lettering and the green
            // of its labels (#9ee251, dimmed #83b74b).
            background: "#1d1e22",
            color: "#ffffff",
            accent: "#9DE24F",
            muted: "#83b74b",
            border: "#4f545c",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </div>
  )
}
