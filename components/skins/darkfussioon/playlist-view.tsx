"use client"

// DaRkFuSsIoOn playlist (Fussioon.wms <View id="Playlistview">, 337x215, resizable, wms:140-156):
// an eight-piece chrome frame around the playlist, which doubles as the music library.
//
// Its onTimer, PlaylistTimer() (js:407-410), fires once a second after opening (the view's
// TimeInterval="1000" isn't a WMP attribute, but 1000 ms is the default anyway) and plays
// 'Click_1.wav', which isn't in the skin, so it's silent. Not ported.

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { CornerFrame } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { PlaylistControl } from "@/components/wmp/playlist"
import type { WindowApi } from "@/components/wmp/window"
import { assets, type ImageName, type SoundName } from "./assets.gen"

const I = assets.images

export const PL_W = 337
export const PL_H = 215

const tri = (base: string) => ({
  img: I[`${base}_1.png` as ImageName],
  hover: I[`${base}_2.png` as ImageName],
  down: I[`${base}_3.png` as ImageName],
})

export function PlaylistView({
  win,
  onClose,
  playSound,
}: {
  win: WindowApi
  onClose: () => void
  playSound: (name: SoundName) => void
}) {
  const player = usePlayer()
  const eq = useEqualizer()
  const [gripHover, setGripHover] = useState(false)
  const { w, h } = win
  const click = (fn: () => void) => () => {
    fn()
    playSound("click.wav")
  }

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <CornerFrame
        w={w}
        h={h}
        p={{
          topLeft: I["pl_arriba_izquierda.png"],
          top: I["pl_arriba.png"],
          topRight: I["pl_arriba_derecha.png"],
          left: I["pl_izquierda.png"],
          right: I["pl_derecha.png"],
          bottomLeft: I["pl_abajo_izquierda.png"],
          bottom: I["pl_abajo.png"],
          bottomRight: I["pl_abajo_derecha.png"],
        }}
      />

      {/* PLDerA's buttons (the top-right corner piece sits at w - 136) */}
      <ImageButton
        x={w - 115}
        y={17}
        z={30}
        {...tri("shuffle")}
        isDown={player.shuffle}
        tooltip="Turn Shuffle On"
        downTooltip="Turn Shuffle Off"
        onClick={click(() => player.setShuffle(!player.shuffle))}
      />
      <ImageButton
        x={w - 88}
        y={17}
        z={30}
        {...tri("cross")}
        isDown={eq.crossFade}
        tooltip="Turn On Crossfading"
        downTooltip="Turn Off Crossfading"
        onClick={click(() => eq.setCrossFade(!eq.crossFade))}
      />
      {/* ClosePL saves Playlistview = false and closes, without a click sound */}
      <ImageButton x={w - 61} y={20} z={30} {...tri("pl_close")} tooltip="Close Playlist" onClick={onClose} />

      {/* PLTam: the bottom-right grip, view.size('bottomright') on mouse down (plb2 on hover) */}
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
        <Picture img={gripHover ? I["plb2.png"] : I["plb1.png"]} />
      </div>

      {/* PLfondo + Playlist1 (a windowed control: always above the frame) */}
      <div style={{ position: "absolute", left: 20, top: 45, zIndex: 40, pointerEvents: "auto" }}>
        <PlaylistControl
          w={w - 40}
          h={h - 89}
          columns={w > 480 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
          look={{
            background: "#1D1E1D",
            color: "#5F605F",
            playingColor: "#FFFFFF",
            playingBackground: "#000000",
            selectedBackground: "rgba(69,220,68,0.14)",
            headerColor: "#45DC44",
            border: "#3a3b3a",
            font: "Arial",
            sizePt: 7,
          }}
        />
      </div>
    </div>
  )
}
