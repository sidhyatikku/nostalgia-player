"use client"

// Claw's one view (claw.wms <view>, 289x283, sized by background.bmp) with claw.js ported
// function for function. An ice-blue C-clamp grips the screen; the visualization, the playlist
// and the audio settings (with the golden-claw volume) share it as panes.

import { useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer, writeGains } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText, WmpText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps

/**
 * WMP 7/8 <slider> rendering (shared with Windows Classic, da Vinci and Aquarium): positions
 * rounded from the left / top edge, the thumb centred by the plain thumb image's size, images
 * tiled the WMP way (borderSize caps, the middle repeated), and no foreground while disabled.
 */
const SLIDER = { snap: "start", thumbSize: "base", tiled: "caps", foregroundWhenDisabled: false } as const

// claw.js pane ids. vidPane (3) never comes up: music plays as audio, so vidIsRunning stays false.
const visPane = 0
const plPane = 1
const audPane = 2
type Pane = typeof visPane | typeof plPane | typeof audPane

/** xSep: an invisible TEXT element whose toolTip is the separator. */
const xSep = { toolTip: " -- " }

/**
 * scrollingDelay="5" is below WMP's 30 ms minimum, so WMP used its default 85 ms; with
 * scrollingAmount="1" the texts crawl at about 12 px/s, and only when they overflow
 * (status.scrolling / metadata.scrolling = textWidth > width).
 */
const LCD = {
  sizePt: 8,
  bold: true,
  color: "#5AD5EB",
  align: "center",
  scrolling: true,
  scrollDelay: 85,
  scrollAmount: 1,
} as const
const WHITE = { sizePt: 8, color: "#FFFFFF" } as const

export function MainView({
  windowManager,
  album,
  onToggleAlbum,
}: {
  windowManager: SkinProps["windowManager"]
  /** The album window is open; clicking the metadata text toggles it. */
  album: boolean
  onToggleAlbum: () => void
}) {
  const player = usePlayer()
  const eq = useEqualizer()
  const vis = useVisPreset()

  // currentPane starts at visPane; OnLoad() never calls SetPane().
  const [currentPane, SetPane] = useState<Pane>(visPane)

  // UpdateMetadata(): "Artist -- Title", the separator only between two non-empty parts.
  const author = player.current?.artist.name ?? ""
  const name = player.current?.song.title ?? ""
  const metadata = player.mediaOpen ? author + (name !== "" && author !== "" ? xSep.toolTip : "") + name : ""

  // AdjustAudio(): all ten bands on the straight line from bass (band 1) to treble (band 10).
  const AdjustAudio = (bass: number, treble: number) =>
    writeGains([bass, ...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => ((9 - k) * bass + k * treble) / 9), treble])
  const bass = eq.gains[0]
  const treble = eq.gains[9]

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const thumbs = {
    thumb: I["thumb_up.bmp"],
    thumbHover: I["thumb_hover.bmp"],
    thumbDown: I["thumb_down.bmp"],
  }

  return (
    <div style={{ position: "relative", width: 289, height: 283 }}>
      {/* The view's black backgroundColor, seen through background.bmp's magenta screen hole */}
      <div
        style={{ position: "absolute", left: 53, top: 93, width: 183, height: 125, background: "#000", pointerEvents: "auto" }}
      />

      {/* visEffects (zIndex -1): behind the clamp, seen through the hole; a click is previous() */}
      {currentPane === visPane && (
        <div
          title={`${vis.current.effect}: ${vis.current.preset}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={vis.previous}
          style={{ position: "absolute", left: 52, top: 92, zIndex: 1, cursor: "pointer", pointerEvents: "auto" }}
        >
          <Visualizer w={185} h={127} preset={vis.index} playing={playing} />
        </div>
      )}

      <Layer z={2} img={I["background.bmp"]} shaped />

      {/* pl: the playlist pane, which doubles as the music library */}
      {currentPane === plPane && (
        <div style={{ position: "absolute", left: 53, top: 100, zIndex: 3 }}>
          <PlaylistControl
            w={183}
            h={118}
            columns={["title", "length"]}
            look={{
              background: "#000000",
              color: "#5AD5EB",
              playingColor: "#000000",
              playingBackground: "#5AD5EB",
              selectedBackground: "rgba(90,213,235,0.2)",
              border: "#1f4f66",
              font: "Tahoma",
              sizePt: 8,
            }}
          />
        </div>
      )}

      {/* sAud: the audio settings pane */}
      <Layer x={53} y={93} z={3} img={I["settingspane.bmp"]} visible={currentPane === audPane}>
        {/* The golden claw: a vertical volumeSlider whose gold foreground is revealed from the
            bottom up (slide="false") over the pane's blue claw. Its thumb is an all-magenta
            87x1 bitmap, so there is nothing to grab: the whole claw takes clicks and drags. */}
        <WmpSlider
          {...SLIDER}
          y={2}
          direction="vertical"
          foreground={I["volumefill.bmp"]}
          slide={false}
          thumb={I["volumethumb.bmp"]}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
          step={5}
          tooltip="Volume"
        />
        {/* jscript: volume.left+volume.width+4, volume.top+volume.height-14 */}
        <WmpText x={91} y={111} value="Volume" {...WHITE} />
        {/* A plain white word that resets the bands (not the balance) */}
        <WmpText x={135} y={2} value="reset" {...WHITE} onClick={eq.reset} focusable />

        <WmpSlider
          {...SLIDER}
          x={52}
          y={25}
          background={I["audioslider.bmp"]}
          {...thumbs}
          borderSize={4}
          min={-14}
          max={14}
          value={bass}
          onChange={(v) => AdjustAudio(v, treble)}
          step={1}
          tooltip="Bass"
        />
        <WmpText x={60} y={13} value="Bass" {...WHITE} />
        <WmpSlider
          {...SLIDER}
          x={52}
          y={55}
          background={I["audioslider.bmp"]}
          {...thumbs}
          borderSize={4}
          min={-14}
          max={14}
          value={treble}
          onChange={(v) => AdjustAudio(bass, v)}
          step={1}
          tooltip="Treble"
        />
        <WmpText x={60} y={43} value="Treble" {...WHITE} />
        <WmpSlider
          {...SLIDER}
          x={52}
          y={86}
          background={I["balanceslider.bmp"]}
          {...thumbs}
          borderSize={6}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={eq.setBalance}
          step={10}
          tooltip="Balance"
        />
        <WmpText x={60} y={74} value="Balance" {...WHITE} />
      </Layer>

      {/* bVis: the first click from another pane returns to the visualization, then each click is
          the next preset. The tooltip never changes. */}
      <ImageButton
        x={3}
        y={5}
        z={4}
        img={I["vis_up.bmp"]}
        hover={I["vis_hover.bmp"]}
        down={I["vis_down.bmp"]}
        tooltip="Next visualization"
        onClick={() => {
          if (currentPane === visPane) vis.next()
          else SetPane(visPane)
        }}
      />
      <ImageButton
        x={102}
        y={1}
        z={4}
        img={I["settings_up.bmp"]}
        hover={I["settings_hover.bmp"]}
        down={I["settings_down.bmp"]}
        tooltip="Audio settings"
        onClick={() => SetPane(currentPane === audPane ? visPane : audPane)}
      />
      <ImageButton
        x={55}
        y={53}
        z={4}
        img={I["playlist_up.bmp"]}
        hover={I["playlist_hover.bmp"]}
        down={I["playlist_down.bmp"]}
        tooltip="Playlist"
        onClick={() => SetPane(currentPane === plPane ? visPane : plPane)}
      />
      <ImageButton
        x={164}
        z={4}
        img={I["minimize_up.bmp"]}
        hover={I["minimize_hover.bmp"]}
        down={I["minimize_down.bmp"]}
        tooltip="Minimize"
        onClick={windowManager.minimize}
      />
      <ImageButton
        x={263}
        y={4}
        z={4}
        img={I["close_up.bmp"]}
        hover={I["close_hover.bmp"]}
        down={I["close_down.bmp"]}
        tooltip="Close"
        onClick={windowManager.close}
      />
      <ImageButton
        x={207}
        y={46}
        z={4}
        img={I["return_up.bmp"]}
        hover={I["return_hover.bmp"]}
        down={I["return_down.bmp"]}
        tooltip="Return to Full Mode"
        onClick={windowManager.openSkinChooser}
      />

      {/* <statusText> in the black pill, and the black strip under the screen */}
      <SkinText x={93} y={63} z={4} w={104} value={player.status} {...LCD} />
      <SkinText
        x={54}
        y={219}
        z={4}
        w={132}
        value={metadata}
        {...LCD}
        tooltip={album ? "Hide Album Info" : "Show Album Info"}
        onClick={onToggleAlbum}
      />
      {/* <currentPositionText>: left = metadata.left + metadata.width, right-justified */}
      <WmpText
        x={186}
        y={219}
        z={4}
        w={49}
        value={stopAvailable ? formatTime(player.position) : ""}
        sizePt={8}
        bold
        color="#5AD5EB"
        align="right"
      />

      {/* The pearls. The group paints only its mapped pearls (the sheet's corners are black), and
          disabled buttons show blank pearls. */}
      <ButtonGroup
        x={73}
        y={234}
        z={4}
        img={I["transport_up.bmp"]}
        hover={I["transport_hover.bmp"]}
        down={I["transport_down.bmp"]}
        disabledImg={I["transport_disabled.bmp"]}
        map={M["transport_map.bmp"]}
        elements={[
          { color: "ff0000", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
          { color: "00ff00", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
          { color: "0000ff", tooltip: "Play", onClick: player.play, enabled: !playing },
          { color: "ffff00", tooltip: "Pause", onClick: player.pause, enabled: playing },
          { color: "ff00ff", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
        ]}
      />
    </div>
  )
}
