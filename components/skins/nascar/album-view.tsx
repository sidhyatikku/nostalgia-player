"use client"

// The album window (not in the original: the playing album's info and cover), built from the
// equalizer window's art (nascar.wms eqView, eq_back.png): its striped top and bottom bars and
// bevelled sides cut from the bitmap and stretched around a plain panel, the EQ's ✕ in the top
// bar's notch and its ◀ ▶ preset row, which here flips between the info page and the cover.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { SkinText } from "@/components/wmp/skin-text"
import { assets } from "./assets.gen"
import { Cut } from "@/components/wmp/cut"

const I = assets.images
const EQ = I["eq_back.png"]

/** The panel's side: the frame is sized around a square panel (for the zoomed cover). */
const PANEL = 286
/** The frame around it: 22 px at the sides, 58 above (the top bar and preset row), 33 below (the bottom bar). */
export const ALBUM_W = PANEL + 44
export const ALBUM_H = PANEL + 91

type ImageName = keyof typeof I
const button = (name: string) => ({
  img: I[`${name}_no.png` as ImageName],
  hover: I[`${name}_hov.png` as ImageName],
  down: I[`${name}_do.png` as ImageName],
})

export function AlbumView({ onClose, playSound }: { onClose: () => void; playSound: (name: keyof typeof assets.sounds) => void }) {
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
      {/* Top bar (rows 0-29): the striped left end, its middle (a highlight that fades to the
          ends, so stretched whole) and the right end with the ✕ notch. */}
      <Cut img={EQ} s={[0, 0, 40, 30]} x={0} y={0} />
      <Cut img={EQ} s={[40, 0, 160, 30]} x={40} y={0} w={w - 126} />
      <Cut img={EQ} s={[200, 0, 86, 30]} x={w - 86} y={0} />
      {/* Sides and panel: one row (272) of the rim and the plain #1e2023 panel, stretched. */}
      <Cut img={EQ} s={[0, 272, 20, 1]} x={0} y={30} h={h - 59} />
      <Cut img={EQ} s={[150, 272, 1, 1]} x={20} y={30} w={w - 40} h={h - 59} />
      <Cut img={EQ} s={[266, 272, 20, 1]} x={w - 20} y={30} h={h - 59} />
      {/* Bottom bar (rows 276-304). */}
      <Cut img={EQ} s={[0, 276, 40, 29]} x={0} y={h - 29} />
      <Cut img={EQ} s={[40, 276, 206, 29]} x={40} y={h - 29} w={w - 80} />
      <Cut img={EQ} s={[246, 276, 40, 29]} x={w - 40} y={h - 29} />

      <ImageButton x={w - 60} {...button("eq_close")} tooltip="Close" onClick={onClose} />

      {/* The EQ's preset row (◀ title ▶ at y 37): the page in place of the preset name. */}
      <ImageButton x={28} y={37} {...button("eq_prev")} tooltip={`Show ${other}`} onClick={flip} />
      <ImageButton x={w - 49} y={37} {...button("eq_next")} tooltip={`Show ${other}`} onClick={flip} />
      <SkinText x={69} y={36} w={w - 138} value={page === "art" ? "Album Art" : "Album Info"} font="Arial" sizePt={8} bold color="#ffffff" align="center" passThrough />

      <div style={{ position: "absolute", left: 22, top: 58, width: PANEL, height: PANEL, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={PANEL}
          h={PANEL}
          page={page}
          onPage={setPage}
          look={{
            // The EQ panel, the white Tahoma / Arial text and the stripes' yellow.
            background: "#1e2023",
            color: "#ffffff",
            accent: "#ffce36",
            muted: "#b0b3bb",
            border: "#3d3d3d",
            font: "Tahoma",
            titleFont: "Arial",
            sizePt: 8,
          }}
        />
      </div>
    </div>
  )
}
