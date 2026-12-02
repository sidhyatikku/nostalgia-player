"use client"

// Tomb Raider's main view (tombraider.wms, the id-less <VIEW>): a chrome machine holding a
// burning orb with the film's logo. The declared size is 543x551, but the window is cut to
// mainwindow.bmp's shape, so only its 343x351 exist.

import { useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { wmpGif } from "@/components/wmp/gif-timing"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { TOMBRAIDERMOVIE, type SideView } from "./links"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps
const P = assets.positions

export const MAIN_W = 343
export const MAIN_H = 351

/** Orb.gif: 25 frames of 10 cs (WMP showed each for 7 ticks of 1/64 s). */
const ORB = wmpGif(I["orb.gif"], Array<number>(25).fill(10))

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** theme.openView(id) */
  openView: (view: SideView) => void
  /** The album window (not in the original) is open; the now-playing line toggles it. */
  album: boolean
  toggleAlbum: () => void
}

export function MainView({ windowManager, openView, album, toggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const [logoHover, setLogoHover] = useState(false)

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const seekable = player.mediaOpen && player.duration > 0

  // UpdateMetadata(): getiteminfo("author"), " -- " if there was one, then the name.
  const author = player.current?.artist.name ?? ""
  const metadata = (author !== "" ? author + " -- " : "") + (player.current?.song.title ?? "")

  return (
    <div style={{ position: "relative", width: MAIN_W, height: MAIN_H }}>
      <Layer img={I["mainwindow.bmp"]} shaped />

      {/* timer: CURRENTPOSITIONTEXT, seen through the hole the orb animation leaves in the LCD */}
      <SkinText
        x={109}
        y={205}
        value={stopAvailable ? formatTime(player.position) : ""}
        font="Arial"
        bold
        sizePt={12}
        color="#FFFF00"
        passThrough
      />

      {/* The sun only burns while pause is available, i.e. while playing. */}
      <Layer x={73} y={74} img={ORB} visible={playing} />

      <SkinText
        x={84}
        y={157}
        w={170}
        value={metadata}
        font="Arial"
        bold
        sizePt={12}
        color="#000000"
        align="center"
        scrolling
        scrollDelay={85}
        scrollAmount={1}
        passThrough
      />

      {/* The logo button has no image and no size, and WMP makes a picture-less BUTTON 192x192:
          the whole middle of the machine lights the logo and opens the film's site. */}
      <div
        role="button"
        tabIndex={0}
        aria-label="www.tombraidermovie.com"
        className="wmp-focus"
        onPointerEnter={() => setLogoHover(true)}
        onPointerLeave={() => setLogoHover(false)}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => openExternal(TOMBRAIDERMOVIE)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") openExternal(TOMBRAIDERMOVIE)
        }}
        style={{ position: "absolute", left: 116, top: 109, width: 192, height: 192, cursor: "pointer", pointerEvents: "auto" }}
      >
        {logoHover && <Picture img={I["logohov.bmp"]} style={{ position: "absolute", left: 0, top: 0 }} />}
      </div>

      {/* The album window's toggle: the "Artist -- Title" line's box. The line itself stays where
          it is, under the orb and the logo hotspot (it isn't drawn over the burning orb), so the
          click target is a box over it. */}
      <div
        role="button"
        aria-label={album ? "Hide Album Info" : "Show Album Info"}
        title={album ? "Hide Album Info" : "Show Album Info"}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={toggleAlbum}
        style={{ position: "absolute", left: 84, top: 157, width: 170, height: 18, cursor: "pointer", pointerEvents: "auto" }}
      />

      <ButtonGroup
        z={1}
        down={I["down.bmp"]}
        map={M["map.bmp"]}
        elements={[
          { color: "ff7e00", tooltip: "Play", onClick: player.play },
          { color: "e4ff00", tooltip: "Pause", onClick: player.pause },
          { color: "48ff00", tooltip: "Next", onClick: player.next },
          { color: "ff0000", tooltip: "Prev", onClick: player.previous },
          { color: "ff3c00", tooltip: "Stop", onClick: player.stop },
          { color: "0006ff", tooltip: "Minimize", onClick: windowManager.minimize },
          { color: "0072ff", tooltip: "Close", onClick: windowManager.close },
          { color: "0048ff", tooltip: "Return to Full Mode", onClick: windowManager.openSkinChooser },
          { color: "00ffd8", tooltip: "Equalizer", onClick: () => openView("eq") },
          { color: "7e00ff", tooltip: "Weblinks", onClick: () => openView("links") },
          { color: "ff00c6", tooltip: "Visualizer", onClick: () => openView("vis") },
          { color: "00d8ff", tooltip: "Playlist", onClick: () => openView("pl") },
          // ShowGallery() doesn't exist: the key presses and nothing happens.
          { color: "de00ff", tooltip: "Repeat Song" },
          // openFile(): the library is the playlist window.
          { color: "00ff5a", tooltip: "Open File", onClick: () => openView("pl") },
        ]}
      />

      {/* tootip="Volume" / tootip="Seek" (sic): no tooltips. */}
      <CustomSlider
        x={18}
        y={196}
        img={I["volumecomp.bmp"]}
        pos={P["volumemap.bmp"]}
        max={100}
        value={player.volume}
        onChange={(v) => player.setVolume(v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(player.volume + 5)
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(player.volume - 5)
        }}
      />
      <CustomSlider
        x={213}
        y={248}
        img={I["seekcomp.bmp"]}
        pos={P["seekmap.bmp"]}
        max={player.duration}
        value={player.position}
        onCommit={(v) => player.seek(v)}
        enabled={seekable}
        onKeyDown={(e) => {
          if (!seekable) return
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(Math.max(0, player.position - 10))
          if (e.key === "ArrowRight" || e.key === "ArrowUp") player.seek(Math.min(player.duration, player.position + 10))
        }}
      />
    </div>
  )
}
