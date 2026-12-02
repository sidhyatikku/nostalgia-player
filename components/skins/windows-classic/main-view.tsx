"use client"

// Windows Classic's one view (professional.wms <view>, 400x364) with professional.js ported
// function for function. The visualization, playlist and graphic equalizer share the screen as
// panes, switched instantly from the sidebar; the green LCD under the screen flips between the
// play status and the track name every 6 seconds.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useOpaqueRegion } from "@/components/wmp/clip"
import { coupledGains, enableSplineTension, useEqualizer, useSplineTension, writeGains } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { WmpText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps

/**
 * WMP 7/8 <slider> rendering, as this port had it: positions rounded from the left / top edge,
 * the thumb centred by the plain thumb image's size, images tiled the WMP way (borderSize caps,
 * the middle repeated), and no foreground while disabled.
 */
const SLIDER = { snap: "start", thumbSize: "base", tiled: "caps", foregroundWhenDisabled: false } as const

// professional.js pane ids. vidPane (1) never comes up: music plays as audio, so vidIsRunning
// stays false (StartVideo() is never called) and the video button stays disabled.
const visPane = 0
const plPane = 2
const eqPane = 3
type Pane = typeof visPane | typeof plPane | typeof eqPane
const vidIsRunning = false

/** xPl / xEq / xVis / xVid: invisible TEXT elements used as a tooltip string table. */
const xPl = { toolTip: "Playlist", value: "Close playlist" }
const xEq = { toolTip: "Graphic equalizer", value: "Close graphic equalizer" }
const xVis = { toolTip: "Next visualization", value: "Return to visualization" }
const xVid = { value: "Return to video" }

type Tips = { bgVis: string; bgVid: string; bgPl: string; bgEq: string }
const LABEL = { font: "Tahoma", sizePt: 7, color: "#999999" } as const

export function MainView({
  windowManager,
  album,
  onToggleAlbum,
}: {
  windowManager: SkinProps["windowManager"]
  /** The album window is open; clicking the LCD text toggles it. */
  album: boolean
  onToggleAlbum: () => void
}) {
  const player = usePlayer()
  const eq = useEqualizer()
  const spline = useSplineTension()
  const vis = useVisPreset()
  const pauseClip = useOpaqueRegion(I["pause_01_df.bmp"])

  // --- professional.js -----------------------------------------------------------------------

  // The wms gives bgEq upToolTip="Audio Settings", but OnLoad() -> SetPane(visPane) replaces it
  // with "Graphic equalizer" before anyone can see it.
  const [pane, setPaneState] = useState<{ current: Pane; tips: Tips }>({
    current: visPane,
    tips: { bgVis: xVis.toolTip, bgVid: "", bgPl: xPl.toolTip, bgEq: xEq.toolTip },
  })
  const currentPane = pane.current

  // SetPane(newPane): exactly one of visEffects / sPl / sEq shows, and the sidebar's tooltips
  // say where each button takes you from here.
  const SetPane = (newPane: Pane) => {
    const tips = { ...pane.tips }
    switch (newPane) {
      case visPane:
        tips.bgVis = xVis.toolTip
        tips.bgVid = ""
        tips.bgPl = xPl.toolTip
        tips.bgEq = xEq.toolTip
        break
      case plPane:
        tips.bgVis = vidIsRunning ? "" : xVis.value
        tips.bgVid = vidIsRunning ? xVid.value : ""
        tips.bgPl = xPl.value
        tips.bgEq = xEq.toolTip
        break
      case eqPane:
        tips.bgVis = vidIsRunning ? "" : xVis.value
        tips.bgVid = vidIsRunning ? xVid.value : ""
        tips.bgPl = xPl.toolTip
        tips.bgEq = xEq.value
        break
    }
    setPaneState({ current: newPane, tips })
  }

  // UpdateMetadata(status): the LCD shows a snapshot of player.status or the track name. The
  // 6 s view timer flips between the two; a play-state change shows the status straight away.
  const script = useRef({ update: false })
  const [metadata, setMetadata] = useState("")
  const UpdateMetadata = (status: boolean) => {
    if (!player.mediaOpen) return
    const s = script.current
    s.update = status ? true : !s.update
    setMetadata(s.update ? player.status : (player.current?.song.title ?? ""))
  }
  useViewTimer(6000, () => UpdateMetadata(false))

  const handlers = useRef({ UpdateMetadata })
  useEffect(() => {
    handlers.current = { UpdateMetadata }
  })
  // OnLoad(): SetPane(visPane) is the initial state; EndVideo() changes nothing for audio. The
  // ref guard keeps a remounted effect (React strict mode) from flipping the LCD twice.
  const loaded = useRef(false)
  useEffect(() => {
    if (loaded.current) return
    loaded.current = true
    handlers.current.UpdateMetadata(false)
  }, [])
  // <player playState_onchange="UpdateMetadata(true);">
  const lastState = useRef(player.playState)
  useEffect(() => {
    if (lastState.current === player.playState) return
    lastState.current = player.playState
    handlers.current.UpdateMetadata(true)
  }, [player.playState])

  // <equalizerSettings enableSplineTension="true"/>: equalizerSettings is one global object, so
  // loading the skin switches spline tension on for everyone.
  useEffect(enableSplineTension, [])

  // Each band drags its neighbours (spline tension) from where they were when the drag began.
  const dragStart = useRef<readonly number[] | null>(null)
  const setBand = (band: number, v: number) => {
    if (!dragStart.current) dragStart.current = eq.gains
    writeGains(coupledGains(dragStart.current, band, v, spline.enabled, spline.tension))
  }

  // --- elements ------------------------------------------------------------------------------

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const seekable = player.mediaOpen && player.duration > 0

  return (
    <div style={{ position: "relative", width: 400, height: 364 }}>
      <Layer img={I["background.bmp"]} shaped />

      <ButtonGroup
        x={346}
        y={162}
        img={I["closeminimizebtnset_default.bmp"]}
        hover={I["closeminimizebtnset_hover.bmp"]}
        down={I["closeminimizebtnset_down.bmp"]}
        map={M["closeminimizebtnset_map.bmp"]}
        elements={[
          { color: "00ff00", tooltip: "Minimize", onClick: windowManager.minimize },
          { color: "ffff00", tooltip: "Return to Full Mode", onClick: windowManager.openSkinChooser },
          { color: "ff0000", tooltip: "Close", onClick: windowManager.close },
        ]}
      />

      {/* The sidebar. bgVid (#0000FF) has no pixels in sidebar_map.bmp, so the "Switch to Video"
          button is never drawn and can't be clicked, whatever the script does to it. */}
      <ButtonGroup
        x={9}
        y={162}
        img={I["sidebar_default.bmp"]}
        hover={I["sidebar_hover.bmp"]}
        down={I["sidebar_down.bmp"]}
        disabledImg={I["sidebar_disabled.bmp"]}
        map={M["sidebar_map.bmp"]}
        elements={[
          {
            color: "00ff00",
            tooltip: pane.tips.bgPl,
            onClick: () => SetPane(currentPane === plPane ? visPane : plPane),
          },
          {
            // The first click returns to the visualization, then each click is the next preset.
            color: "ff0000",
            tooltip: pane.tips.bgVis,
            enabled: !vidIsRunning,
            onClick: () => {
              if (currentPane === visPane) vis.next()
              else SetPane(visPane)
            },
          },
          {
            color: "ffff00",
            tooltip: pane.tips.bgEq,
            onClick: () => SetPane(currentPane === eqPane ? visPane : eqPane),
          },
          { color: "0000ff", tooltip: pane.tips.bgVid, enabled: vidIsRunning },
        ]}
      />

      {/* The green LCD strip. Its text shows and hides the album window. */}
      <WmpText
        x={136}
        y={241}
        w={140}
        value={metadata}
        sizePt={8}
        color="#003300"
        align="center"
        tooltip={album ? "Hide Album Info" : "Show Album Info"}
        cursor="pointer"
        onClick={onToggleAlbum}
        focusable
      />
      {/* <currentPositionText>: right-justified by default, empty while stopped */}
      <WmpText
        x={65}
        y={243}
        w={47}
        value={stopAvailable ? formatTime(player.position) : ""}
        sizePt={8}
        color="#003300"
        align="right"
      />

      {/* <seekSlider>: the 10x10 green tile becomes a capsule (4 px caps) that grows to the thumb */}
      <WmpSlider
        {...SLIDER}
        x={157}
        y={267}
        background={I["seek.bmp"]}
        foreground={I["seek_fill.bmp"]}
        thumb={I["seek_thumb.bmp"]}
        borderSize={4}
        max={player.duration}
        value={player.position}
        onCommit={player.seek}
        step={10}
        enabled={seekable}
        tooltip="Seek"
      />

      {/* Transport. The group's <pauseelement> (#FFFF00) has no pixels in the map either; pausing
          is the separate pause button below. No disabledImage: unavailable buttons look normal. */}
      <ButtonGroup
        x={56}
        y={277}
        img={I["transportbtns_default.bmp"]}
        hover={I["transportbtns_hover.bmp"]}
        down={I["transportbtns_down.bmp"]}
        map={M["transportbtns_map.bmp"]}
        elements={[
          { color: "ff0000", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
          { color: "00ff00", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
          { color: "0000ff", tooltip: "Play", onClick: player.play, enabled: !playing },
          { color: "ffff00", tooltip: "Pause", onClick: player.pause, enabled: playing },
          { color: "ff00ff", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
        ]}
      />
      {/* <pausebutton visible="wmpenabled:player.controls.pause">: the disc's "play/pause" half,
          shown over the play disc only while pausing is possible. Its clippingImage keeps the
          magenta part (over the stop crescent) click-through. */}
      <div
        style={{
          position: "absolute",
          left: 57,
          top: 280,
          zIndex: 2,
          width: 50,
          height: 60,
          clipPath: pauseClip ? `path('${pauseClip}')` : undefined,
          pointerEvents: "none",
        }}
      >
        <ImageButton
          img={I["pause_01_df.bmp"]}
          hover={I["pause_02_rv.bmp"]}
          down={I["pause_03_dwn.bmp"]}
          disabledImg={I["pause_04_dis.bmp"]}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />
      </div>

      {/* <mutebutton>: no hoverDownImage, so the muted speaker stays dark yellow under the mouse
          (muteon_up / muteon_hover are never used). */}
      <ImageButton
        x={255}
        y={289}
        img={I["soundon_up_btn.bmp"]}
        hover={I["soundon_hover_btn.bmp"]}
        down={I["muteon_down_btn.bmp"]}
        isDown={player.mute}
        tooltip="Mute"
        downTooltip="Sound"
        onClick={() => player.setMute(!player.mute)}
      />
      {/* <volumeSlider>: its built-in value_onchange also un-mutes. */}
      <WmpSlider
        {...SLIDER}
        x={277}
        y={287}
        background={I["volumesliderbar.bmp"]}
        thumb={I["volumethumb.bmp"]}
        borderSize={8}
        value={player.volume}
        onChange={(v) => {
          player.setVolume(v)
          player.setMute(false)
        }}
        step={5}
        tooltip="Volume"
      />

      {/* visEffects (zIndex 1): the app-wide visualization; it has no onClick. */}
      {currentPane === visPane && (
        <div
          title={`${vis.current.effect}: ${vis.current.preset}`}
          onPointerDown={(e) => e.stopPropagation()}
          style={{ position: "absolute", left: 75, top: 36, zIndex: 1, pointerEvents: "auto" }}
        >
          <Visualizer w={250} h={188} preset={vis.index} playing={playing} />
        </div>
      )}

      {/* sPl: the playlist pane, which doubles as the music library */}
      {currentPane === plPane && (
        <div style={{ position: "absolute", left: 76, top: 37 }}>
          <PlaylistControl
            w={247}
            h={177}
            columns={["title", "length"]}
            look={{
              background: "#000000",
              color: "#CCCCCC",
              playingColor: "#FFFFFF",
              playingBackground: "#336633",
              selectedBackground: "rgba(204,204,204,0.18)",
              border: "#4d4d4d",
              font: "Tahoma",
              sizePt: 7,
            }}
          />
        </div>
      )}

      {/* sEq: the graphic equalizer pane. Band positions come from the .wms jscript: expressions
          (each band 20 px right of the previous one). */}
      <Layer x={103} y={5} w={250} h={215} visible={currentPane === eqPane}>
        <WmpText x={5} y={35} value="Graphic Equalizer" {...LABEL} />
        <WmpText x={120} y={35} w={52} value="Reset" align="right" {...LABEL} />
        {/* The reset button is the balance thumb re-used. It resets the bands, not the balance. */}
        <ImageButton
          x={174}
          y={38}
          img={I["balancethumb.bmp"]}
          hover={I["balancethumb_hover.bmp"]}
          down={I["balancethumb_down.bmp"]}
          tooltip="Reset equalizer settings"
          onClick={eq.reset}
        />
        {eq.gains.map((g, i) => (
          <WmpSlider
            key={i}
            {...SLIDER}
            x={5 + i * 20}
            y={50}
            direction="vertical"
            background={I["eqbar.bmp"]}
            thumb={I["audiothumb_up.bmp"]}
            thumbHover={I["audiothumb_hover.bmp"]}
            thumbDown={I["audiothumb_down.bmp"]}
            borderSize={8}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => setBand(i, v)}
            onCommit={() => {
              dragStart.current = null
            }}
            step={1}
            tooltip="Graphic equalizer control"
          />
        ))}
        <WmpText x={5} y={190} value="Balance" {...LABEL} />
        <WmpSlider
          {...SLIDER}
          x={5}
          y={205}
          z={1}
          background={I["balancebar.bmp"]}
          thumb={I["balancethumb.bmp"]}
          thumbHover={I["balancethumb_hover.bmp"]}
          thumbDown={I["balancethumb_down.bmp"]}
          borderSize={7}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={eq.setBalance}
          step={10}
          tooltip="Balance"
        />
      </Layer>
    </div>
  )
}
