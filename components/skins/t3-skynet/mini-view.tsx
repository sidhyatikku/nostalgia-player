"use client"

// T3 mini mode (t3.wms <view id="miniView">, 400x81): a chrome bar with volume and seek knobs.

import { useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { seekBack, seekForward, volumeDown, volumeUp, type SoundName, type Views } from "./main-view"

const I = assets.images
const M = assets.maps
const P = assets.positions

type MiniViewProps = {
  playSound: (name: SoundName) => void
  views: Views
  windowManager: SkinProps["windowManager"]
  /** toggleModes('mainView'): back to the main view, which replays its intro. */
  onMain: () => void
}

export function MiniView({ playSound, views, windowManager, onMain }: MiniViewProps) {
  const player = usePlayer()
  const [volDrag, setVolDrag] = useState(false)
  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const author = player.current?.artist.name ?? ""
  const title = player.current?.song.title ?? ""
  // updateMetadata2(): same rules as the main view's title.
  const metadata = player.mediaOpen
    ? [player.status, author, title].filter(Boolean).join(" - ")
    : [author, title].filter(Boolean).join(" - ")
  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`
  const click = () => playSound("buton.wav")
  const windowSound = () => playSound("window.wav")

  return (
    <div style={{ position: "relative", width: 400, height: 81 }}>
      <Layer img={I["mini_back.png"]} shaped />

      <SkinText
        x={78}
        y={44}
        w={200}
        h={30}
        value={metadata}
        font="Tahoma"
        sizePt={8}
        bold
        color="#469fe5"
        align="center"
        scrolling
        scrollDelay={80}
        scrollAmount={2}
        passThrough
      />
      <SkinText
        x={283}
        y={44}
        w={60}
        value={stopAvailable ? formatTime(player.position) : ""}
        font="Tahoma"
        sizePt={8}
        bold
        color="#469fe5"
        align="right"
        passThrough
      />

      {/* a <stopbutton> wearing the mini_prev_* art (a square) */}
      <ImageButton
        x={27}
        y={11}
        img={I["mini_prev_no.png"]}
        hover={I["mini_prev_hov.png"]}
        down={I["mini_prev_do.png"]}
        enabled={stopAvailable}
        tooltip="Stop"
        onClick={() => {
          click()
          player.stop()
        }}
      />
      <ButtonGroup
        x={52}
        y={7}
        img={I["mini_set_no.png"]}
        hover={I["mini_set_hov.png"]}
        down={I["mini_set_do.png"]}
        map={M["mini_set_map.png"]}
        elements={[
          {
            color: "0000ff",
            tooltip: "Play",
            enabled: !playing,
            onClick: () => {
              click()
              player.play()
            },
          },
          {
            color: "0033ff",
            tooltip: "Previous",
            enabled: !!player.playlist,
            onClick: () => {
              click()
              player.previous()
            },
          },
          {
            color: "0066ff",
            tooltip: "Next",
            enabled: !!player.playlist,
            onClick: () => {
              click()
              player.next()
            },
          },
          {
            color: "0099ff",
            tooltip: "Open Media File",
            onClick: () => {
              windowSound()
              views.openLibrary()
            },
          },
          {
            color: "00ccff",
            tooltip: showHide(views.vis, "Visualizations"),
            onClick: () => {
              windowSound()
              views.toggle("vis")
            },
          },
          {
            color: "00ffff",
            tooltip: showHide(views.eq, "Equalizer"),
            onClick: () => {
              windowSound()
              views.toggle("eq")
            },
          },
          {
            color: "00ffcc",
            tooltip: showHide(views.pl, "Playlist"),
            onClick: () => {
              windowSound()
              views.toggle("pl")
            },
          },
          { color: "00ff99", tooltip: "Return To Main Skin Mode", onClick: onMain },
          { color: "00ff66", tooltip: "Close", onClick: windowManager.close },
        ]}
      />
      <ImageButton
        x={52}
        y={7}
        z={3}
        img={I["mini_pause_no.png"]}
        hover={I["mini_pause_hov.png"]}
        down={I["mini_pause_do.png"]}
        visible={playing}
        tooltip="Pause"
        onClick={() => {
          click()
          player.pause()
        }}
      />

      <CustomSlider
        x={25}
        y={43}
        img={I["vol_mini.png"]}
        pos={P["vol_map_mini.png"]}
        max={100}
        value={player.volume}
        onChange={(v) => {
          setVolDrag(true)
          player.setVolume(v)
          player.setMute(false)
        }}
        onCommit={() => setVolDrag(false)}
        tooltip={(v) => (volDrag ? String(Math.round(v)) : "Volume")}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(volumeUp(player.volume))
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(volumeDown(player.volume))
          if (e.key.startsWith("Arrow")) player.setMute(false)
        }}
      />
      <ImageButton
        x={54}
        y={41}
        img={I["mini_mute_no.png"]}
        hover={I["mini_mute_hov.png"]}
        down={I["mini_mute_do.png"]}
        isDown={player.mute}
        tooltip="Mute"
        downTooltip="Sound"
        onClick={() => {
          click()
          player.setMute(!player.mute)
        }}
      />

      <CustomSlider
        x={348}
        y={43}
        img={I["seek_mini.png"]}
        pos={P["seek_map_mini.png"]}
        max={player.duration}
        value={stopAvailable ? player.position : 0}
        onCommit={(v) => player.seek(v)}
        enabled={player.mediaOpen && player.duration > 0}
        tooltip="Seek"
        onKeyDown={(e) => {
          if (!player.duration) return
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(seekBack(player.position))
          if (e.key === "ArrowRight" || e.key === "ArrowUp") player.seek(seekForward(player.position))
        }}
      />
    </div>
  )
}
