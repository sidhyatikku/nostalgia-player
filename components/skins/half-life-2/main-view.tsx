"use client"

// Half-Life 2 main window (hl2_se.wms <view id="mainView">, 339x300).

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys, useViewTimer } from "@/components/wmp/timers"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps
const P = assets.positions

type SoundName = keyof typeof assets.sounds
type OuterImage = "shutter_out_open_static.png" | "shutter_out_open.gif" | "shutter_out_close.gif"
type CenterImage = "shutter_static.png" | "shutter_open.gif" | "shutter_close.gif" | "shutter_pulse.gif" | null

type Visual = {
  outer: OuterImage
  outerKey: number
  /** topShutterSub frame, shutter_f01..f09. */
  topFrame: number
  center: CenterImage
  centerKey: number
  /** centerShutterSubStatic.visible */
  centerStatic: boolean
  /** mainBackFrame.visible: the display and its controls. */
  controls: boolean
  buttonEnabled: boolean
  buttonTip: string
}

const INITIAL: Visual = {
  outer: "shutter_out_open_static.png",
  outerKey: 0,
  topFrame: 1,
  center: "shutter_static.png",
  centerKey: 0,
  centerStatic: false,
  controls: false,
  buttonEnabled: false,
  buttonTip: "Close Shutter",
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  powered: boolean
  playSound: (name: SoundName) => void
  views: {
    pl: boolean
    eq: boolean
    vis: boolean
    info: boolean
    album: boolean
    toggle: (view: "pl" | "eq" | "vis" | "info" | "album") => void
    openLibrary: () => void
  }
}

export function MainView({ windowManager, powered, playSound, views }: MainViewProps) {
  const player = usePlayer()
  const [visual, setVisual] = useState<Visual>(INITIAL)
  const [timer, setTimer] = useState(1500) // mainView timerInterval="1500" onTimer="toggleShutter()"
  const machine = useRef({ frameCount: 1, shutterStatus: false, outerStatus: false, shutterPulse: false, visual: INITIAL })

  const commit = (v: Visual, interval: number) => {
    machine.current.visual = v
    setVisual(v)
    setTimer(interval)
  }

  // hl2.js toggleShutter(), statement for statement.
  const toggleShutter = () => {
    const m = machine.current
    const v = { ...m.visual }
    let t = timer
    if (!m.shutterStatus) {
      if (!m.outerStatus) {
        v.outer = "shutter_out_open.gif"
        v.outerKey++
        t = 1500
        playSound("s_outer.wav")
        m.outerStatus = true
        return commit(v, t)
      }
      if (m.frameCount === 1) playSound("s_trans.wav")
      m.frameCount++
      v.topFrame = m.frameCount
      t = 100
      if (m.frameCount === 9) {
        playSound("s_inner2.wav")
        t = 0
        v.center = "shutter_open.gif"
        v.centerKey++
        v.centerStatic = false
        m.shutterStatus = true
        v.buttonEnabled = true
        v.controls = true
        v.buttonTip = "Close Shutter"
      }
      return commit(v, t)
    }

    if (m.shutterPulse) {
      t = 0
      v.center = "shutter_pulse.gif"
      v.centerKey++
      m.outerStatus = !m.outerStatus
      m.shutterPulse = false
      v.buttonTip = "Close Outer Shutter"
      v.buttonEnabled = true
      return commit(v, t)
    }
    if (!m.outerStatus) {
      v.outer = "shutter_out_close.gif"
      v.outerKey++
      v.center = null
      m.shutterStatus = false
      t = 0
      v.buttonEnabled = true
      v.buttonTip = "Open Shutter"
      playSound("s_outer.wav")
      return commit(v, t)
    }
    if (m.frameCount === 1) {
      t = 2500
      v.center = "shutter_close.gif"
      v.centerKey++
      v.centerStatic = true
      m.shutterPulse = true
      v.controls = false
      playSound("s_inner1.wav")
      return commit(v, t)
    }
    if (m.frameCount === 9) playSound("s_trans.wav")
    m.frameCount--
    v.topFrame = m.frameCount
    t = 100
    commit(v, t)
  }

  // The intro waits for the first click/keypress on the page so its sounds aren't blocked.
  useViewTimer(powered ? timer : 0, toggleShutter)

  // viewHotKeys(): Winamp-style keys, plus L for "open".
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
  const metadata = player.mediaOpen
    ? [player.status, player.current?.artist.name, player.current?.song.title].filter(Boolean).join(" - ")
    : ""
  const durationString = player.duration ? formatTime(player.duration) : (player.current?.song.duration ?? "")
  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`

  const centerImg = visual.center ? I[visual.center] : null

  return (
    <div style={{ position: "relative", width: 339, height: 300 }}>
      <Layer z={1} img={I["main_back.png"]} shaped />
      <Layer x={57} y={54} z={10} img={I["m_transparency.png"]} passThrough />
      <Layer x={71} y={79} z={6} img={I["m_meta.png"]} passThrough />

      <ImageButton
        x={193}
        y={46}
        z={10}
        img={I["m_shutter_no.png"]}
        hover={I["m_shutter_hov.gif"]}
        down={I["m_shutter_do.png"]}
        enabled={visual.buttonEnabled}
        tooltip={visual.buttonTip}
        onClick={() => {
          machine.current.visual = { ...machine.current.visual, buttonEnabled: false }
          toggleShutter()
        }}
      />

      {/* mainBackFrame: the display, visible once the shutters are open */}
      <Layer z={5} w={339} h={300} visible={visual.controls}>
        <SkinText
          x={83}
          y={80}
          w={139}
          h={30}
          value={metadata}
          font="Arial"
          sizePt={10}
          bold
          color="#FF7A22"
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={views.album ? "Hide Album Info" : "Show Album Info"}
          onClick={() => views.toggle("album")}
        />
        <SkinText
          x={76}
          y={95}
          z={2}
          w={47}
          value={stopAvailable ? formatTime(player.position) : "00:00"}
          font="Trebuchet MS"
          sizePt={8}
          bold
          color="#FF7A22"
          align="center"
        />
        <SkinText
          x={69}
          y={112}
          z={2}
          w={45}
          value={durationString}
          font="Trebuchet MS"
          sizePt={8}
          bold
          color="#FF7A22"
          align="center"
        />

        <ButtonGroup
          x={229}
          y={23}
          img={I["m_trans_no.png"]}
          hover={I["m_trans_hov.gif"]}
          down={I["m_trans_do.png"]}
          map={M["m_trans_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
            { color: "0066ff", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
            { color: "0033ff", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
            { color: "0099ff", tooltip: "Play", onClick: player.play, enabled: !playing },
          ]}
        />
        <ButtonGroup
          x={258}
          y={27}
          z={6}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.gif"]}
          down={I["m_pause_do.png"]}
          map={M["m_pause_map.png"]}
          visible={playing}
          elements={[{ color: "0000ff", tooltip: "Pause", onClick: player.pause }]}
        />

        <ButtonGroup
          x={103}
          y={101}
          z={6}
          img={I["m_logo_no.png"]}
          hover={I["m_logo_hov.gif"]}
          down={I["m_logo_do.png"]}
          map={M["m_logo_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: showHide(views.info, "Half-Life 2 Information"),
              onClick: () => views.toggle("info"),
            },
          ]}
        />

        <CustomSlider
          x={67}
          y={127}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={player.position}
          onCommit={(v) => player.seek(v)}
          enabled={player.mediaOpen && player.duration > 0}
          tooltip={(v) => (player.duration ? `${formatTime(v)} / ${formatTime(player.duration)}` : "Seek")}
          onKeyDown={(e) => {
            if (!player.duration) return
            if (e.key === "ArrowLeft" || e.key === "ArrowUp") player.seek(Math.max(0, player.position - 10))
            if (e.key === "ArrowRight" || e.key === "ArrowDown") player.seek(Math.min(player.duration, player.position + 10))
          }}
        />

        <ButtonGroup
          x={133}
          y={195}
          img={I["m_open_no.png"]}
          hover={I["m_open_hov.gif"]}
          down={I["m_open_do.png"]}
          map={M["m_open_map.png"]}
          elements={[{ color: "0000ff", tooltip: "Open Media File", onClick: views.openLibrary }]}
        />

        <CustomSlider
          x={175}
          y={96}
          img={I["volume.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            if (player.mute) player.setMute(false)
          }}
          tooltip={(v) => String(Math.round(v))}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(player.volume + 5)
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(player.volume - 5)
            if (e.key.startsWith("Arrow")) player.setMute(false)
          }}
        />
      </Layer>

      {/* Always-available buttons */}
      <Layer z={10} w={339} h={300}>
        <ImageButton
          x={40}
          y={189}
          img={I["m_mute_no.png"]}
          hover={I["m_mute_hov.gif"]}
          down={I["m_mute_do.png"]}
          isDown={player.mute}
          tooltip="Mute"
          downTooltip="Sound"
          onClick={() => player.setMute(!player.mute)}
        />
        <ButtonGroup
          x={120}
          y={239}
          img={I["m_win_no.png"]}
          hover={I["m_win_hov.gif"]}
          down={I["m_win_do.png"]}
          map={M["m_win_map.png"]}
          elements={[
            { color: "0000ff", tooltip: showHide(views.vis, "Visualizations"), onClick: () => views.toggle("vis") },
            { color: "0033ff", tooltip: showHide(views.eq, "Equalizer"), onClick: () => views.toggle("eq") },
            { color: "0066ff", tooltip: showHide(views.pl, "Playlist"), onClick: () => views.toggle("pl") },
          ]}
        />
        <ButtonGroup
          x={247}
          y={120}
          img={I["m_min_no.png"]}
          hover={I["m_min_hov.gif"]}
          down={I["m_min_do.png"]}
          map={M["m_min_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "0033ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "0066ff", tooltip: "Close", onClick: windowManager.close },
          ]}
        />
      </Layer>

      {/* Shutters. The static disc sits under the animated one, so close animations stay visible. */}
      <Layer x={59} y={56} z={8} w={185} h={185}>
        {visual.centerStatic && <Picture img={I["shutter_static.png"]} style={{ position: "absolute" }} />}
        {centerImg && <Picture key={visual.centerKey} img={centerImg} style={{ position: "absolute" }} />}
      </Layer>
      <Layer x={206} y={0} z={20} img={I[`shutter_f0${visual.topFrame}.png` as "shutter_f01.png"]} passThrough />
      <Layer x={52} y={50} z={25} w={198} h={197}>
        <Picture key={visual.outerKey} img={I[visual.outer]} style={{ position: "absolute" }} />
      </Layer>
    </div>
  )
}
