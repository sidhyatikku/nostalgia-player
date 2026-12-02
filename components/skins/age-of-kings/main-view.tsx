"use client"

// Age of Kings' one view (aoe.wms <view>, 269x363, sized by background.bmp) with aoe.js ported
// function for function. Three panes share the stone-framed screen and switch instantly:
// visualization, audio settings and playlist (the video pane is left out).

import { useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer, writeGains } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps

/**
 * This port's <slider>s (the old local ThumbSlider): background drawn once, the thumb centred by
 * the plain thumb image's size on its rounded distance from the min end, arrow keys that commit.
 */
const KNOB = { thumbSize: "base", tiled: false } as const

// aoe.js pane ids. vidPane (3) never comes up: music plays as audio, so vidIsRunning stays false.
const visPane = 0
const audPane = 1
const plPane = 2
type Pane = typeof visPane | typeof audPane | typeof plPane
const vidIsRunning = false

/** xVis / xVid / xSep: hidden TEXT elements the skin uses as a string table. */
const xVis = { toolTip: "Change visualization", value: "Return to visualization" }
const xVid = { toolTip: "Change visualization", value: "Return to video" }
const xSep = { toolTip: " -- " }

/**
 * player.launchURL('http://www.microsoft.com/games/age2') from the logo plinth. The page is
 * long gone; this is its Internet Archive snapshot.
 */
const AGE2_URL = "https://web.archive.org/web/2000/http://www.microsoft.com/games/age2"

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

  // OnLoad(): SetPane(visPane), so the screen opens on the visualization.
  const [pane, setPane] = useState<{ current: Pane; bgVisTip: string; bgVisEnabled: boolean }>({
    current: visPane,
    bgVisTip: xVis.toolTip,
    bgVisEnabled: true,
  })

  // SetPane(newPane): the eye button's tooltip says where it will take you.
  const SetPane = (newPane: Pane) => {
    let bgVisTip = vidIsRunning ? xVid.value : xVis.value
    const bgVisEnabled = true // newPane != vidPane
    if (newPane === visPane) bgVisTip = xVis.toolTip
    setPane({ current: newPane, bgVisTip, bgVisEnabled })
  }
  const currentPane = pane.current

  // UpdateMetadata(): "Artist -- Title", the separator only between two non-empty parts. While
  // no media is open, OnOpenStateChange() shows player.status instead.
  const author = player.current?.artist.name ?? ""
  const name = player.current?.song.title ?? ""
  const metadata = player.mediaOpen ? author + (author !== "" && name !== "" ? xSep.toolTip : "") + name : player.status

  // AdjustAudio(): bass and treble tilt all ten bands. Bass shows band 1 and Treble band 10.
  const AdjustAudio = (bass: number, treble: number) =>
    writeGains([bass, ...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => ((9 - k) * bass + k * treble) / 9), treble])
  const bass = eq.gains[0]
  const treble = eq.gains[9]

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const seekable = player.mediaOpen && player.duration > 0
  const thumbs = {
    thumb: I["settings_thumb_up.bmp"],
    thumbHover: I["settings_thumb_hover.bmp"],
    thumbDown: I["settings_thumb_down.bmp"],
    borderSize: 8,
  }
  const label = (x: number, y: number, value: string) => (
    <SkinText x={x} y={y} value={value} sizePt={9} color="#000000" />
  )

  return (
    <div style={{ position: "relative", width: 269, height: 363 }}>
      {/* The view's black backgroundColor shows through background.bmp's magenta screen hole. */}
      <Layer x={85} y={155} z={1} w={161} h={108} style={{ background: "#000", pointerEvents: "auto" }} />

      {/* visEffects (zIndex -1): behind the background, so the knight's shield stays in front.
          onClick="previous()". */}
      {currentPane === visPane && (
        <div
          title={`${vis.current.effect}: ${vis.current.preset}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={vis.previous}
          style={{ position: "absolute", left: 85, top: 155, zIndex: 1, cursor: "pointer" }}
        >
          <Visualizer w={161} h={108} preset={vis.index} playing={playing} />
        </div>
      )}

      <Layer z={2} img={I["background.bmp"]} shaped>
        {/* pl (itemsPlaylist): placed at x 111 to stay clear of the shield */}
        {currentPane === plPane && (
          <div style={{ position: "absolute", left: 111, top: 156 }}>
            <PlaylistControl
              w={134}
              h={106}
              columns={["title", "length"]}
              look={{
                background: "#000000",
                color: "#ffffff",
                playingColor: "#ffd34a",
                playingBackground: "#222222",
                selectedBackground: "rgba(255,211,74,0.2)",
                border: "#5c4a1e",
                font: "Tahoma",
                sizePt: 7,
              }}
            />
          </div>
        )}

        {/* sAud: the audio pane, three iron arrows with gem thumbs. Positions come from the
            .wms jscript: expressions (treble.left = bass.left - 10, and so on). */}
        <Layer x={84} y={154} img={I["settings_background.bmp"]} visible={currentPane === audPane}>
          <WmpSlider
            {...KNOB}
            x={28}
            y={19}
            background={I["bass_sliderbg.bmp"]}
            {...thumbs}
            min={-14}
            max={14}
            value={bass}
            onChange={(v) => AdjustAudio(v, treble)}
            step={1}
            tooltip="Bass"
          />
          {label(30, 4, "Bass")}
          <WmpSlider
            {...KNOB}
            x={18}
            y={53}
            background={I["treble_sliderbg.bmp"]}
            {...thumbs}
            min={-14}
            max={14}
            value={treble}
            onChange={(v) => AdjustAudio(bass, v)}
            step={1}
            tooltip="Treble"
          />
          {label(28, 38, "Treble")}
          {/* <volumeSlider>: its built-in value_onchange also un-mutes. */}
          <WmpSlider
            {...KNOB}
            x={5}
            y={87}
            background={I["volume_sliderbg.bmp"]}
            {...thumbs}
            min={0}
            max={100}
            value={player.volume}
            onChange={(v) => {
              player.setVolume(v)
              player.setMute(false)
            }}
            step={5}
            tooltip="Volume"
          />
          {label(7, 72, "Volume")}
        </Layer>

        {/* The Age of Empires II logo: an unlabelled link to the game's 2000 website. */}
        <ImageButton
          x={93}
          y={7}
          img={I["aoelink_up.bmp"]}
          hover={I["aoelink_hover.bmp"]}
          down={I["aoelink_down.bmp"]}
          onClick={() => openExternal(AGE2_URL)}
        />

        <ButtonGroup
          x={224}
          y={54}
          img={I["close_min_up.bmp"]}
          hover={I["close_min_hover.bmp"]}
          down={I["close_min_down.bmp"]}
          map={M["close_min_map.bmp"]}
          elements={[
            { color: "ff0000", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "00ff00", tooltip: "Close", onClick: windowManager.close },
          ]}
        />
        {/* <returnButton> */}
        <ImageButton
          x={205}
          y={54}
          img={I["toggle_up.bmp"]}
          hover={I["toggle_hover.bmp"]}
          down={I["toggle_down.bmp"]}
          tooltip="Return to Full Mode"
          onClick={windowManager.openSkinChooser}
        />

        {/* Gear (audio), banners (playlist), eye (visualization) */}
        <ButtonGroup
          x={100}
          y={97}
          img={I["settingplaylistviz_btns_up.bmp"]}
          hover={I["settingplaylistviz_btns_hover.bmp"]}
          down={I["settingplaylistviz_btns_down.bmp"]}
          map={M["settingplaylistviz_btns_map.bmp"]}
          elements={[
            {
              color: "ff0000",
              tooltip: "Audio controls",
              onClick: () => SetPane(currentPane === audPane ? visPane : audPane),
            },
            {
              color: "00ff00",
              tooltip: "Playlist",
              onClick: () => SetPane(currentPane === plPane ? visPane : plPane),
            },
            {
              // First click returns to the visualization; once there, each click is the next preset.
              color: "0000ff",
              tooltip: pane.bgVisTip,
              enabled: pane.bgVisEnabled,
              onClick: () => {
                if (currentPane === visPane) vis.next()
                else SetPane(visPane)
              },
            },
          ]}
        />

        <SkinText
          x={116}
          y={282}
          w={146}
          value={metadata}
          sizePt={10}
          color="#FFFFFF"
          scrolling
          scrollDelay={50}
          scrollAmount={1}
          tooltip={album ? "Hide Album Info" : "Show Album Info"}
          onClick={onToggleAlbum}
        />
        {/* <currentPositionText> in the gold-resource counter, right-justified, empty when stopped */}
        <SkinText
          x={38}
          y={309}
          w={53}
          value={stopAvailable ? formatTime(player.position) : ""}
          sizePt={10}
          color="#FFFFFF"
          align="right"
        />

        <ButtonGroup
          x={109}
          y={309}
          img={I["transport_up.bmp"]}
          hover={I["transport_hover.bmp"]}
          down={I["transport_down.bmp"]}
          disabledImg={I["transport_disabled.bmp"]}
          map={M["transport_map.bmp"]}
          elements={[
            { color: "ff0000", tooltip: "Play", onClick: player.play, enabled: !playing },
            { color: "00ff00", tooltip: "Pause", onClick: player.pause, enabled: playing },
            { color: "0000ff", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
            { color: "ffff00", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
            { color: "ff00ff", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
          ]}
        />

        {/* <seekSlider top="337">: no left, so it sits at 0. The vine is the thumb. */}
        <WmpSlider
          {...KNOB}
          y={337}
          background={I["seeksliderbg.bmp"]}
          thumb={I["seekthumb_up.bmp"]}
          thumbHover={I["seekthumb_hover.bmp"]}
          thumbDown={I["seekthumb_down.bmp"]}
          borderSize={25}
          min={0}
          max={player.duration}
          value={player.position}
          onCommit={player.seek}
          step={10}
          enabled={seekable}
          tooltip={(v) => (player.duration ? `${formatTime(v)} / ${formatTime(player.duration)}` : "Seek")}
        />
      </Layer>
    </div>
  )
}
