"use client"

// Biomechanical playlist (BIOMECHANICAL.wms <View id="Playlistview">, wms:215-240): a thin
// ribbed frame around the playlist, which doubles as the music library.
//
// The view is declared 384x286 but its pieces are laid out for 340x258 and only move with the
// view's growth, so WMP showed a 340x258 frame inside 44x28 px of invisible window. Here the
// window is the frame: 340x258, down to 240x158 (the declared 284x186 minimum less that margin).

import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { PlaylistControl } from "@/components/wmp/playlist"
import type { WindowApi } from "@/components/wmp/window"
import { type SoundName } from "./assets.gen"
import { G } from "./extras"

export const PL_W = 340
export const PL_H = 258
export const PL_MIN_W = 240
export const PL_MIN_H = 158

export function PlaylistView({
  win,
  onClose,
  playSound,
}: {
  win: WindowApi
  onClose: () => void
  playSound: (name: SoundName) => void
}) {
  const { w, h } = win
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={20} img={G["izq_arriba_pl.png"]} shaped />
      <Layer x={8} z={3} w={w - 17} h={24} img={G["arriba_pl.png"]} tiled />
      <Layer x={w - 9} z={3} img={G["derecha_arriba_pl.png"]} shaped />
      <Layer y={25} z={3} w={9} h={h - 51} img={G["izquierda_pl.png"]} tiled />
      <Layer x={w - 9} y={24} z={3} w={9} h={h - 50} img={G["derecha_pl.png"]} tiled />
      <Layer y={h - 27} z={3} img={G["abajo_izqu_pl.png"]} shaped />
      <Layer x={10} y={h - 27} z={3} w={w - 17} h={27} img={G["abajo_pl.png"]} tiled />
      <Layer x={w - 17} y={h - 27} z={3} img={G["abajo_derecha_pl.png"]} shaped />

      {/* ClosePlaylistButton saves Playlistview = false, closes, and clicks */}
      <ImageButton
        x={w - 36}
        y={4}
        z={4}
        img={G["close_playlist_1.png"]}
        down={G["close_playlist_2.png"]}
        tooltip="CLOSE"
        onClick={() => {
          onClose()
          playSound("a-2.wav")
        }}
      />

      {/* PlaylistSizeButton: view.size('bottomright') on mouse down */}
      <div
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
          left: w - 17,
          top: h - 27,
          zIndex: 5,
          cursor: "nwse-resize",
          pointerEvents: "auto",
          touchAction: "none",
        }}
      >
        <Picture img={G["playlist_size.png"]} />
      </div>

      {/* FondoPlaylist + Playlist1 */}
      <div style={{ position: "absolute", left: 9, top: 24, zIndex: 2, background: "#000", pointerEvents: "auto" }}>
        <PlaylistControl
          w={w - 18}
          h={h - 51}
          columns={w > 460 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
          look={{
            background: "#000000",
            color: "#00D3FF",
            playingColor: "#00A9FF",
            playingBackground: "#FFFFFF",
            selectedBackground: "rgba(0,211,255,0.16)",
            headerColor: "#FFFF00",
            border: "#1d3a52",
            font: "Arial",
            sizePt: 9,
          }}
        />
      </div>
    </div>
  )
}
