"use client"

// Splinter Cell main window (sc.wms <view id="mainView">, 409x378): Sam Fisher's tri-lens
// night-vision goggles. Transport and window buttons sit on the arched pods, seek and volume are
// arcs around the two side lenses, and the now-playing text and time are written on both lenses.
// On load the three lenses power up: the irises open, the glass warms to green and Sam's thermal
// silhouette appears (three play-once GIFs, no script and no sound).

import { useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { mapGifDelays } from "@/components/wmp/gif-timing"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys } from "@/components/wmp/timers"
import type { SkinImage } from "@/components/wmp/types"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps
const P = assets.positions

/** How long a 0 cs GIF frame shows: one quick tick, so the iris frames still read as motion. */
const ZERO_CS_MS = 20

/**
 * The intro GIFs were authored with 0 cs frames, which the importer (like browsers) stores as
 * 100 ms, stretching the 5.7 s goggle power-up to about 9 s. None of them has a real 10 cs frame
 * (the authored delays are 200, 0 x10, 100, 0 x12, 200, 0 x3, 50, 0 x5, 20, 0 x4 cs), so every
 * 100 ms delay goes back to ZERO_CS_MS. Deliberately not WMP's 1/64 s tick rounding (wmpTimed).
 */
const authoredDelays = <T extends SkinImage>(img: T) => mapGifDelays(img, (ms) => (ms === 100 ? ZERO_CS_MS : ms))

// wms 59-61: the goggle power-up, at the designer's GIF timing.
const INTRO_LEFT = authoredDelays(I["intro_left.gif"])
const INTRO_RIGHT = authoredDelays(I["intro_right.gif"])
const INTRO_TOP = authoredDelays(I["intro_top.gif"])

export type SideView = "pl" | "eq" | "vis" | "info" | "album"

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  views: Record<SideView, boolean> & {
    toggle: (view: SideView) => void
    /** openFile(): the file dialog becomes the music library (the playlist window). */
    openLibrary: () => void
  }
}

export function MainView({ windowManager, views }: MainViewProps) {
  const player = usePlayer()
  const [volTip, setVolTip] = useState("Volume")
  /**
   * The side-lens GIFs end on an opaque frame (a palette copy of the lens), and with WMP's
   * z-order (zIndex 20 over the texts' 0) it would hide the lens HUD for good. The text stays
   * under the irises while they open, then comes up over the powered-up lenses.
   */
  const [hudUp, setHudUp] = useState(false)

  // viewHotKeys(), in every view: Z X C V B, plus L for "open file".
  useHotkeys(true, (e) => {
    switch (e.key.toLowerCase()) {
      case "z":
        player.previous()
        break
      case "x":
        player.play()
        break
      case "c":
        player.pause()
        break
      case "v":
        player.stop()
        break
      case "b":
        player.next()
        break
      case "l":
        views.openLibrary()
        break
    }
  })

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"

  // updateMetadata(): "<status> - <author> - <name>", written to both lenses.
  const metadata = player.mediaOpen
    ? [player.status, player.current?.artist.name, player.current?.song.title].filter(Boolean).join(" - ")
    : ""
  const time = stopAvailable ? formatTime(player.position) : "" // currentPositionString
  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`

  /** volKey(): Left/Up raise the volume and Right/Down lower it (reversed in the original, kept). */
  const volKey = (key: string) => {
    let v: number | null = null
    if (key === "ArrowLeft" || key === "ArrowUp") v = player.volume < 95 ? player.volume + 5 : 100
    else if (key === "ArrowRight" || key === "ArrowDown") v = player.volume > 5 ? player.volume - 5 : 0
    if (v !== null) {
      player.setVolume(v)
      setVolTip(String(v)) // value_onchange -> updateVolToolTip()
    }
    player.setMute(false) // any key: mute.down = false; player.settings.mute = false
  }

  const lensText = (x: number, timeX: number) => (
    <>
      <SkinText
        x={x}
        y={190}
        z={hudUp ? 21 : undefined}
        w={80}
        value={metadata}
        font="Arial"
        sizePt={8}
        color="#185f0f"
        align="center"
        scrolling
        scrollDelay={80}
        scrollAmount={2}
        tooltip={showHide(views.album, "Album Info")}
        onClick={() => views.toggle("album")}
      />
      <SkinText
        x={timeX}
        y={201}
        z={hudUp ? 21 : undefined}
        w={40}
        value={time}
        font="Arial Narrow"
        sizePt={8}
        bold
        color="#185f0f"
        align="center"
        passThrough
      />
    </>
  )

  return (
    <div style={{ position: "relative", width: 409, height: 378 }}>
      <Layer img={I["main_back.png"]} shaped />

      {/* mainBackFrame */}
      <Layer w={409} h={378}>
        {lensText(54, 75)}
        {lensText(270, 292)}

        {/* Left pod: playlist, equalizer, visualizations */}
        <ButtonGroup
          x={53}
          y={10}
          img={I["m_left_no.png"]}
          hover={I["m_left_hov.png"]}
          down={I["m_left_do.png"]}
          map={M["m_left_map.png"]}
          elements={[
            { color: "0000ff", tooltip: showHide(views.pl, "Playlist"), onClick: () => views.toggle("pl") },
            { color: "0033ff", tooltip: showHide(views.eq, "Equalizer"), onClick: () => views.toggle("eq") },
            { color: "0066ff", tooltip: showHide(views.vis, "Visualizations"), onClick: () => views.toggle("vis") },
          ]}
        />

        {/* Centre arches: open, previous, play | stop, next, mute */}
        <ButtonGroup
          x={117}
          y={20}
          img={I["m_mid_left_no.png"]}
          hover={I["m_mid_left_hov.png"]}
          down={I["m_mid_left_do.png"]}
          map={M["m_mid_left_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Open Media File", onClick: views.openLibrary },
            { color: "0033ff", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
            { color: "0066ff", tooltip: "Play", onClick: player.play, enabled: !playing },
          ]}
        />
        <ImageButton
          x={142}
          y={20}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.png"]}
          down={I["m_pause_do.png"]}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />
        <ButtonGroup
          x={236}
          y={20}
          img={I["m_mid_right_no.png"]}
          hover={I["m_mid_right_hov.png"]}
          down={I["m_mid_right_do.png"]}
          map={M["m_mid_right_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
            { color: "0033ff", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
            {
              color: "0066ff",
              down: player.mute,
              tooltip: player.mute ? "Sound" : "Mute",
              onClick: () => player.setMute(!player.mute),
            },
          ]}
        />

        {/* Right pod: window buttons */}
        <ButtonGroup
          x={305}
          y={10}
          img={I["m_right_no.png"]}
          hover={I["m_right_hov.png"]}
          down={I["m_right_do.png"]}
          map={M["m_right_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "0033ff", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "0066ff", tooltip: "Close", onClick: windowManager.close },
          ]}
        />

        {/* The lens arcs: seek on the left lens, volume on the right (gray position maps). */}
        <CustomSlider
          x={18}
          y={119}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={stopAvailable ? player.position : 0}
          onCommit={(v) => player.seek(v)} // onmouseup="player.controls.currentPosition=seek.value"
          enabled={player.mediaOpen && player.duration > 0}
          tooltip="Seek"
        />
        <CustomSlider
          x={308}
          y={119}
          img={I["vol.png"]}
          pos={P["vol_map.png"]}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            setVolTip(String(Math.round(v)))
            player.setMute(false)
          }}
          onCommit={() => setVolTip("Volume")}
          tooltip={volTip}
          onKeyDown={(e) => {
            if (e.key.startsWith("Arrow")) e.preventDefault()
            volKey(e.key)
          }}
        />

        {/* The "Tom Clancy's SPLINTER CELL" plate opens the information window. */}
        <ImageButton
          x={113}
          y={309}
          img={I["m_logo_no.png"]}
          hover={I["m_logo_hov.png"]}
          down={I["m_logo_do.png"]}
          tooltip={showHide(views.info, "Splinter Cell Information")}
          onClick={() => views.toggle("info")}
        />

        {/* Goggle power-up: iris, warm-up, thermal silhouette. */}
        <Layer x={42} y={148} z={20} img={INTRO_LEFT} passThrough onImageEnd={() => setHudUp(true)} />
        <Layer x={255} y={140} z={20} img={INTRO_RIGHT} passThrough />
        <Layer x={169} y={53} z={20} img={INTRO_TOP} passThrough />
      </Layer>
    </div>
  )
}
