"use client"

// TDK Digital MixMaster main window (tdk.wms <VIEW id="module_main">, 610x420): a 420-px steel
// disc (main_bg.jpg clipped by main_bgmask.gif) plus room on the right for the EQ drawer, which
// slides out from behind it. Most buttons have no normal image: their art is part of the disc,
// and only the hover / pressed / disabled states are drawn.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openLink } from "@/components/wmp/links"
import { useMover } from "@/components/wmp/motion"
import { loadPref, savePref, useBoolPref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider, Slider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { I, M, P } from "./art"
import { assets } from "./assets.gen"

const ID = assets.id
const EQ_IN = { x: 30, y: 80 }
const EQ_OUT = { x: 316, y: 260 }

let measureCtx: CanvasRenderingContext2D | null = null
/** WMP's text.textWidth, for updateMetadata()'s "pad it when it scrolls". */
function textWidth(text: string, font: string) {
  if (typeof document === "undefined") return 0
  measureCtx ??= document.createElement("canvas").getContext("2d")
  if (!measureCtx) return 0
  measureCtx.font = font
  return measureCtx.measureText(text).width
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  launchPlaylist: () => void
  launchInfo: () => void
  openLibrary: () => void
  /** The album window (not in the original): open, and the scrolling title's toggle. */
  album: boolean
  toggleAlbum: () => void
}

export function MainView({ windowManager, launchPlaylist, launchInfo, openLibrary, album, toggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  const vis = useVisPreset()
  const [eqEnable, setEqEnable] = useBoolPref(ID, "eqEnable", false)

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"

  // tdk.js globals.
  const machine = useRef({ eqStatus: false, visOn: true })

  // ---- EQ drawer: showEq() / chkEq() (js:252-263) ------------------------------------------
  const [drawer, moveDrawer] = useMover(EQ_IN.x, EQ_IN.y)
  const [eqSub, setEqSub] = useState(false)
  /** eq subview onEndMove: flips eqStatus and shows the drawer's controls only once it's out. */
  const chkEq = () => {
    const m = machine.current
    m.eqStatus = !m.eqStatus
    setEqSub(m.eqStatus)
    savePref(ID, "eqStatus", String(m.eqStatus)) // savePrefs() at shutdown
  }
  const showEq = () => {
    const to = machine.current.eqStatus ? EQ_IN : EQ_OUT
    // moveTo(…, 200): onEndMove fires after 200 ms, even for a zero-distance move.
    moveDrawer(to.x, to.y, 200, chkEq)
  }

  // init() → loadPrefs() (js:310-339): eqStatus is loaded inverted and showEq() toggles it back,
  // so a drawer left open slides out again (and a closed one "moves" in place). Deferred a tick so
  // the slide is a real transition and React's dev double-mount can't run it twice.
  useEffect(() => {
    const m = machine.current
    const id = window.setTimeout(() => {
      m.eqStatus = loadPref(ID, "eqStatus", "--").toLowerCase() !== "true"
      showEq()
    }, 0)
    return () => window.clearTimeout(id)
    // Runs once, like the view's onload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ---- Visualization: detVis() (js:126-132) -------------------------------------------------
  const [visVisible, setVisVisible] = useState(false)
  const detVis = (override = false) => setVisVisible(machine.current.visOn && (stopAvailable || override))
  // onPlayStateChange() → detVis(): the visualization pops up when playback starts and hides on stop.
  useEffect(() => {
    const id = window.setTimeout(() => setVisVisible(machine.current.visOn && stopAvailable), 0)
    return () => window.clearTimeout(id)
  }, [player.playState, stopAvailable])

  // ---- Sticky caps whose `down` was a one-off "JScript:" expression read at load -------------
  // Hidden behaviour: the repeat cap calls shuffleClick(), so it flips shuffle, never repeat, and
  // neither cap's art follows the real modes afterwards.
  const [shuffleDown, setShuffleDown] = useState(player.shuffle)
  const [repeatDown, setRepeatDown] = useState(player.repeat)
  const [muteDown, setMuteDown] = useState(player.mute)
  const shuffleClick = () => player.setShuffle(!player.shuffle)

  // ---- Volume: decVol() / incVol() (js:12-46), ±7 -------------------------------------------
  const setVolume = (v: number) => {
    player.setVolume(v)
    player.setMute(false)
    setMuteDown(false)
  }
  const decVol = () => setVolume(player.volume > 7 ? player.volume - 7 : 0)
  const incVol = () => setVolume(player.volume < 93 ? player.volume + 7 : 100)

  // updateMetadata() (js:269-292): "author - name", padded with ten spaces when it scrolls.
  const metaFont = `bold ${(8 * 96) / 72}px Tahoma`
  let metadata = [player.current?.artist.name, player.current?.song.title].filter(Boolean).join(" - ")
  if (metadata && textWidth(metadata, metaFont) > 110) metadata += "          "

  return (
    <div style={{ position: "relative", width: 610, height: 420 }}>
      {/* EQ drawer (z 0): hidden behind the disc until it slides out. */}
      <Layer x={drawer.x} y={drawer.y} z={1} img={I["eq_bg.png"]} shaped moveMs={drawer.ms}>
        <Layer img={I["eq_bg.png"]} visible={eqSub} shaped>
          {eq.gains.map((g, i) => (
            <Slider
              key={i}
              x={114 + 14 * i}
              y={11}
              w={4}
              h={50}
              direction="vertical"
              track={I["main_eq_slider.gif"]}
              thumb={I["main_eq_knob.gif"]}
              borderSize={6}
              min={-10}
              max={10}
              value={Math.max(-10, Math.min(10, g))}
              onChange={(v) => eq.setGain(i, v)}
              tooltip="Graphic equalizer control"
            />
          ))}
          <SkinText
            x={54}
            y={95}
            z={2}
            w={139}
            h={30}
            value={eq.presetTitle}
            font="Trebuchet MS"
            sizePt={18}
            bold
            color="#54534E"
            align="center"
            passThrough
          />
          <ImageButton
            x={227}
            y={66}
            z={3}
            w={32}
            h={13}
            hover={I["eq_next_hover.gif"]}
            down={I["eq_next_down.gif"]}
            tooltip="Next Equalizer Preset"
            onClick={eq.nextPreset}
          />
          <ImageButton
            x={194}
            y={66}
            z={3}
            w={32}
            h={13}
            hover={I["eq_prev_hover.gif"]}
            down={I["eq_prev_down.gif"]}
            tooltip="Previous Equalizer Preset"
            onClick={eq.previousPreset}
          />
          <ImageButton
            x={62}
            y={66}
            z={3}
            w={48}
            h={13}
            hover={I["eq_enable_hover.gif"]}
            down={I["eq_enable_down.gif"]}
            hoverDown={I["eq_enable_hoverdown.gif"]}
            isDown={eqEnable}
            tooltip="Enable Equalizer"
            downTooltip="Disable Equalizer"
            onClick={() => setEqEnable(!eqEnable)}
          />
          <ImageButton
            x={256}
            y={11}
            z={3}
            w={11}
            h={10}
            hover={I["eq_close_hover.gif"]}
            down={I["eq_close_down.gif"]}
            tooltip="Close Equalizer"
            onClick={showEq}
          />
        </Layer>
      </Layer>

      {/* The disc. Hidden: the TDK logo under the LCD is an invisible link to tdk.com. */}
      <Layer z={2} w={420} h={420} style={{ clipPath: `path('${I["main_bgmask.gif"].region}')` }}>
        <Layer img={I["main_bg.jpg"]} />
        <ImageButton x={190} y={269} w={77} h={18} onClick={() => openLink("http://www.tdk.com")} />
      </Layer>

      {/* Ring of lights, while playing (visible="wmpenabled:player.controls.pause"). */}
      {playing && <Layer x={93} y={73} z={2} img={I["ringanim.gif"]} passThrough />}

      <SkinText
        x={172}
        y={150}
        z={2}
        w={110}
        value={metadata}
        font="Tahoma"
        sizePt={8}
        bold
        color="#000000"
        scrolling
        scrollDelay={100}
        scrollAmount={4}
        tooltip={album ? "Hide Album Info" : "Show Album Info"}
        onClick={toggleAlbum}
      />
      <SkinText
        x={198}
        y={133}
        z={2}
        w={60}
        value={stopAvailable ? formatTime(player.position) : ""}
        font="Impact"
        sizePt={12}
        color="#000000"
        align="center"
        passThrough
      />

      <CustomSlider
        x={135}
        y={160}
        z={2}
        img={I["main_pos.gif"]}
        pos={P["main_pos_map.gif"]}
        max={player.duration}
        value={player.position}
        enabled={player.mediaOpen && player.duration > 0}
        onCommit={(v) => player.seek(v)}
        tooltip="Position"
      />

      {/* The visualization, shaped by main_vis_mask.gif. Click for the next preset. */}
      <Layer
        x={131}
        y={169}
        z={2}
        w={203}
        h={93}
        visible={visVisible}
        style={{ clipPath: `path('${I["main_vis_mask.gif"].region}')` }}
      >
        <div
          onClick={vis.next}
          onPointerDown={(e) => e.stopPropagation()}
          style={{ position: "absolute", inset: 0, pointerEvents: "auto" }}
        >
          {visVisible && <Visualizer w={203} h={94} preset={vis.index} playing={playing} />}
        </div>
      </Layer>

      <ButtonGroup
        x={308}
        y={177}
        z={3}
        hover={I["main_pleqbuttons_hover.gif"]}
        down={I["main_pleqbuttons_down.gif"]}
        map={M["main_pleqbuttons_mask.gif"]}
        elements={[
          { color: "ff0000", tooltip: "Playlist", onClick: launchPlaylist },
          { color: "00ff00", tooltip: "Equalizer", onClick: showEq },
        ]}
      />

      {/* The power-on intro: plays once and ends on a transparent frame. */}
      <Layer x={123} y={121} z={4} img={I["main_introanim.gif"]} passThrough />

      {/* Volume arc (min=100, max=0: frame 0 is full volume). */}
      <CustomSlider
        x={229}
        y={327}
        z={4}
        img={I["main_vol.gif"]}
        pos={P["main_vol_map.gif"]}
        min={100}
        max={0}
        value={player.volume}
        onChange={setVolume}
        tooltip="Volume"
      />

      <ImageButton
        x={38}
        y={157}
        z={5}
        w={52}
        h={21}
        hover={I["main_shuffle_hover.gif"]}
        down={I["main_shuffle_down.gif"]}
        disabledImg={I["main_shuffle_disabled.gif"]}
        isDown={shuffleDown}
        tooltip="Click to turn Shuffle Mode ON"
        downTooltip="Click to turn Shuffle Mode OFF"
        onClick={() => {
          setShuffleDown(!shuffleDown)
          shuffleClick()
        }}
      />
      <ImageButton
        x={38}
        y={253}
        z={5}
        w={52}
        h={21}
        hover={I["main_repeat_hover.gif"]}
        down={I["main_repeat_down.gif"]}
        disabledImg={I["main_repeat_disabled.gif"]}
        isDown={repeatDown}
        tooltip="Click to turn Repeat Mode ON"
        downTooltip="Click to turn Repeat Mode OFF"
        onClick={() => {
          setRepeatDown(!repeatDown)
          shuffleClick() // sic (wms:307): repeatClick() is never used
        }}
      />

      <ButtonGroup
        x={15}
        y={178}
        z={5}
        hover={I["main_cbuttons_hover.gif"]}
        down={I["main_cbuttons_down.gif"]}
        disabledImg={I["main_cbuttons_disabled.gif"]}
        map={M["main_cbuttons_mask.gif"]}
        elements={[
          { color: "00ff00", tooltip: "Play", onClick: player.play, enabled: !playing },
          { color: "ff0000", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
          { color: "ffff00", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
          { color: "0000ff", tooltip: "Pause", onClick: player.pause, enabled: playing },
          { color: "00ffff", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
          { color: "ff00ff", tooltip: "Open File", onClick: openLibrary },
        ]}
      />

      <ButtonGroup
        x={327}
        y={128}
        z={5}
        hover={I["main_ring_hover.gif"]}
        down={I["main_ring_down.gif"]}
        disabledImg={I["main_ring_disabled.gif"]}
        map={M["main_ring_mask.gif"]}
        elements={[
          { color: "ff0000", tooltip: "Close", onClick: windowManager.close },
          { color: "ffff00", tooltip: "Return to Full Mode", onClick: windowManager.openSkinChooser },
          { color: "00ff00", tooltip: "Minimize", onClick: windowManager.minimize },
          {
            color: "00ffff",
            tooltip: "Show Visualization",
            onClick: () => {
              machine.current.visOn = !visVisible
              detVis(true)
            },
          },
          { color: "0000ff", tooltip: "TDK Information", onClick: launchInfo },
        ]}
      />

      <ButtonGroup
        x={228}
        y={359}
        z={5}
        hover={I["main_volbuttons_hover.gif"]}
        down={I["main_volbuttons_down.gif"]}
        disabledImg={I["main_volbuttons_disabled.gif"]}
        map={M["main_volbuttons_mask.gif"]}
        elements={[
          { color: "ff0000", tooltip: "Decrease Volume", onClick: decVol, enabled: player.volume !== 0 },
          { color: "00ff00", tooltip: "Increase Volume", onClick: incVol, enabled: player.volume !== 100 },
          {
            color: "ffff00",
            tooltip: "Mute",
            down: muteDown,
            onClick: () => {
              setMuteDown(!muteDown)
              player.setMute(!player.mute)
            },
          },
        ]}
      />
    </div>
  )
}
