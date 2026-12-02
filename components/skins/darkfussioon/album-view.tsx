"use client"

// DaRkFuSsIoOn album window (not in the original: the playing album's art and info). It wears
// the frame of the skin's video window (Fussioon.wms <View id="Video">, 337x215 minimum,
// resizable, wms:161-175), which this port doesn't otherwise use: the playlist's chrome tube
// in its VD_* pieces, whose top-right corner has a single × socket, and the VDb1/VDb2 grip.
// The frame has no other buttons, so the cover itself flips between the info page and the art.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { CornerFrame } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images

export const ALBUM_MIN_W = 337
export const ALBUM_MIN_H = 215

export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const [gripHover, setGripHover] = useState(false)
  const { w, h } = win

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <CornerFrame
        w={w}
        h={h}
        p={{
          topLeft: I["vd_arriba_izquierda.png"],
          top: I["vd_arriba.png"],
          topRight: I["vd_arriba_derecha.png"],
          left: I["vd_izquierda.png"],
          right: I["vd_derecha.png"],
          bottomLeft: I["vd_abajo_izquierda.png"],
          bottom: I["vd_abajo.png"],
          bottomRight: I["vd_abajo_derecha.png"],
        }}
      />

      {/* The video window's × (VDDerA at w - 136, button at 75,20); like ClosePL, no click sound */}
      <ImageButton
        x={w - 61}
        y={20}
        z={30}
        img={I["vd_close_1.png"]}
        hover={I["vd_close_2.png"]}
        down={I["vd_close_3.png"]}
        tooltip="Close"
        onClick={onClose}
      />

      {/* VDTam: the bottom-right grip, view.size('bottomright') on mouse down (VDb2 on hover) */}
      <div
        onPointerEnter={() => setGripHover(true)}
        onPointerLeave={() => setGripHover(false)}
        onPointerDown={win.startResize}
        tabIndex={0}
        title="Resize - Use Mouse or Arrow Keys"
        className="wmp-focus"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") win.resizeBy(-20, 0)
          if (e.key === "ArrowRight") win.resizeBy(20, 0)
          if (e.key === "ArrowUp") win.resizeBy(0, -20)
          if (e.key === "ArrowDown") win.resizeBy(0, 20)
        }}
        style={{
          position: "absolute",
          left: w - 74,
          top: h - 52,
          zIndex: 30,
          cursor: "nwse-resize",
          pointerEvents: "auto",
          touchAction: "none",
        }}
      >
        <Picture img={gripHover ? I["vdb2.png"] : I["vdb1.png"]} />
      </div>

      {/* VDfondo + the video's place (20,45, w-40 x h-89), always above the frame */}
      <div style={{ position: "absolute", left: 20, top: 45, zIndex: 40, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={w - 40}
          h={h - 89}
          page={page}
          onPage={setPage}
          look={{
            background: "#1D1E1D",
            color: "#c4c5c4",
            accent: "#9EF64B",
            muted: "#7a7b7a",
            border: "#3a3b3a",
            font: "Arial",
            sizePt: 8,
          }}
        />
      </div>
    </div>
  )
}
