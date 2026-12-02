"use client"

// Biomechanical album window (not in the original: the playing album's art and info). It wears
// the frame of the skin's video window (BIOMECHANICAL.wms <View id="Video">, wms:189-210), which
// this port doesn't otherwise use: the playlist's thin ribbed frame in its *_Vd pieces, with the
// video's own × (Close_vd_1 / _3) and grip (VDb1 / VDb3). Laid out like the playlist: the frame
// is the window (see playlist-view.tsx). The frame has no other buttons, so the cover itself
// flips between the info page and the art.

import { useEffect, useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import type { WindowApi } from "@/components/wmp/window"
import { type SoundName } from "./assets.gen"
import { G } from "./extras"

export function AlbumView({
  win,
  onClose,
  playSound,
}: {
  win: WindowApi
  onClose: () => void
  playSound: (name: SoundName) => void
}) {
  const [page, setPage] = useState<AlbumPage>("info")
  // vdTam's downImage (VDb3) shows while the grip is held.
  const [gripDown, setGripDown] = useState(false)
  useEffect(() => {
    if (!gripDown) return
    const up = () => setGripDown(false)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    return () => {
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }
  }, [gripDown])
  const { w, h } = win

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={3} img={G["izq_arriba_vd.png"]} shaped />
      <Layer x={8} z={3} w={w - 17} h={24} img={G["arriba_vd.png"]} tiled />
      <Layer x={w - 9} z={3} img={G["derecha_arriba_vd.png"]} shaped />
      <Layer y={25} z={3} w={9} h={h - 51} img={G["izq_vd.png"]} tiled />
      <Layer x={w - 9} y={24} z={3} w={9} h={h - 50} img={G["derecha_vd.png"]} tiled />
      <Layer y={h - 27} z={3} img={G["izq_abajo_vd.png"]} shaped />
      <Layer x={10} y={h - 27} z={3} w={w - 17} h={27} img={G["abajo_vd.png"]} tiled />
      <Layer x={w - 17} y={h - 27} z={4} img={G["derecha_abajo_vd.png"]} shaped />

      {/* Closevd: closes and clicks, like the playlist's × */}
      <ImageButton
        x={w - 36}
        y={4}
        z={4}
        img={G["close_vd_1.png"]}
        down={G["close_vd_3.png"]}
        tooltip="CLOSE"
        onClick={() => {
          onClose()
          playSound("a-2.wav")
        }}
      />

      {/* vdTam: view.size('bottomright') on mouse down */}
      <div
        onPointerDown={(e) => {
          setGripDown(true)
          win.startResize(e)
        }}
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
          left: w - 17,
          top: h - 27,
          zIndex: 5,
          cursor: "nwse-resize",
          pointerEvents: "auto",
          touchAction: "none",
        }}
      >
        <Picture img={gripDown ? G["vdb3.png"] : G["vdb1.png"]} />
      </div>

      {/* vdfondo + the video's place (9,24, w-18 x h-51) */}
      <div style={{ position: "absolute", left: 9, top: 24, zIndex: 2, background: "#000", pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={w - 18}
          h={h - 51}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#c9eefa",
            accent: "#00D3FF",
            muted: "#5f9fb5",
            border: "#1d3a52",
            font: "Arial",
            sizePt: 8,
          }}
        />
      </div>
    </div>
  )
}
