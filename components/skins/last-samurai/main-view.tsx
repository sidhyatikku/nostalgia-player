"use client"

// The Last Samurai main window (samurai_e.wms <view id="mainView">, 344x422): the red samurai
// armour. It has no text display; track and time live in the separate metadata window. Window
// buttons only write preference mailboxes, which the invisible controlView acts on (index.tsx).

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys, useViewTimer } from "@/components/wmp/timers"
import { remoteCall } from "@/components/wmp/tsf"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { ID, toggleFrames } from "./frame"

const I = assets.images
const M = assets.maps
const P = assets.positions

export type SideView = "pl" | "eq" | "vis" | "info" | "meta" | "album"
type SoundName = keyof typeof assets.sounds

export const MAIN_W = 344
export const MAIN_H = 422

/** The film's 2003 site, as archived. */
export const openSite = () => openArchived(2004, "http://lastsamurai.warnerbros.com/")

const pad = (n: number) => (n < 10 ? `0${n}` : String(n))

/** updateSeekToolTip() (js:323-353): "mm:ss", with "hh:" only past an hour. */
function seekString(value: number) {
  const h = Math.floor(value / 3600)
  const m = Math.floor((value - h * 3600) / 60)
  const s = Math.floor(value - m * 60 - h * 3600)
  return (h === 0 ? "" : `${pad(h)}:`) + `${pad(m)}:${pad(s)}`
}

export function MainView({
  windowManager,
  powered,
  playSound,
  views,
}: {
  windowManager: SkinProps["windowManager"]
  powered: boolean
  playSound: (name: SoundName) => void
  views: Record<SideView, boolean>
}) {
  const player = usePlayer()

  // ---- Intro: playIntro() on the view's timer (js:120-136), statement for statement --------
  // introAnim starts as intro_static.png, a blank lacquer plate over the breastplate logo.
  const [intro, setIntro] = useState<"intro_static.png" | "intro_anim.gif" | null>("intro_static.png")
  const [timerInterval, setTimerInterval] = useState(1500) // timerInterval="1500" onTimer="playIntro()"
  const timerStatus = useRef(false)
  const playIntro = () => {
    if (!timerStatus.current) {
      setIntro("intro_anim.gif")
      playSound("intro.wav") // checkSoundPref('intro.wav')
      setTimerInterval(13000)
      timerStatus.current = !timerStatus.current
    } else {
      setIntro(null)
      setTimerInterval(0)
    }
  }
  // The intro has music, so the timer only starts once the page has been clicked (`powered`).
  useViewTimer(powered ? timerInterval : 0, playIntro)

  const openLibrary = () => views.pl || remoteCall(ID, "remoteCallPl")

  // viewHotKeys() (js:261-290), on every view: Winamp keys; L runs openFile('file'), the file
  // dialog, which is the music library here.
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
        openLibrary()
        break
    }
  })

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const durationString = player.duration ? formatTime(player.duration) : (player.current?.song.duration ?? "")
  const [seekTip, setSeekTip] = useState("Seek")
  const [volTip, setVolTip] = useState("Volume")
  // updateToolTip(prefId, button, tip): Show/Hide by the window's open state.
  const tip = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`

  return (
    <div style={{ position: "relative", width: MAIN_W, height: MAIN_H }}>
      <Layer z={1} img={I["main_back.png"]} shaped />

      {/* mainBackFrame */}
      <Layer z={2} w={MAIN_W} h={MAIN_H}>
        {/* The hidden egg: the little round crest on the front of the helmet. */}
        <ImageButton
          x={163}
          y={63}
          img={I["m_egg_no.png"]}
          hover={I["m_egg_hov.png"]}
          down={I["m_egg_do.png"]}
          tooltip="Toggle Window Styles"
          onClick={toggleFrames}
        />

        <CustomSlider
          x={30}
          y={179}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={player.position}
          onChange={(v) => player.mediaOpen && setSeekTip(`${seekString(v)} / ${durationString}`)}
          onCommit={(v) => {
            player.seek(v)
            setSeekTip("Seek")
          }}
          enabled={player.mediaOpen && player.duration > 0}
          tooltip={seekTip}
          onKeyDown={(e) => {
            // seekKey(event): Left/Down back 10 s, Right/Up forward 10 s, media open only.
            if (!player.mediaOpen) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(player.position > 10 ? player.position - 10 : 0)
            if (e.key === "ArrowRight" || e.key === "ArrowUp")
              player.seek(player.position < player.duration ? Math.min(player.duration, player.position + 10) : player.duration)
          }}
        />

        <ButtonGroup
          x={35}
          y={200}
          img={I["m_set_1_no.png"]}
          hover={I["m_set_1_hov.png"]}
          down={I["m_set_1_do.png"]}
          map={M["m_set_1_map.png"]}
          elements={[
            { color: "0000ff", tooltip: tip(views.meta, "Metadata Window"), onClick: () => remoteCall(ID, "remoteCallMeta") },
            { color: "0033ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            {
              color: "0066ff",
              tooltip: tip(views.info, "The Last Samurai Information"),
              onClick: () => remoteCall(ID, "remoteCallInfo"),
            },
          ]}
        />

        <ImageButton
          x={115}
          y={197}
          img={I["m_logo_no.png"]}
          hover={I["m_logo_hov.png"]}
          down={I["m_logo_do.png"]}
          tooltip="Visit The Last Samurai Website"
          onClick={openSite}
        />

        <ButtonGroup
          x={243}
          y={200}
          z={3}
          img={I["m_set_2_no.png"]}
          hover={I["m_set_2_hov.png"]}
          down={I["m_set_2_do.png"]}
          map={M["m_set_2_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Close", onClick: () => remoteCall(ID, "exitView") },
            { color: "0033ff", tooltip: "Minimize", onClick: () => remoteCall(ID, "minimizeView") },
            {
              color: "0066ff",
              down: player.mute,
              tooltip: player.mute ? "Sound" : "Mute",
              onClick: () => player.setMute(!player.mute),
            },
          ]}
        />

        <CustomSlider
          x={287}
          y={184}
          img={I["volume.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            setVolTip(String(Math.round(v))) // updateVolToolTip('volume')
            player.setMute(false)
          }}
          onCommit={() => setVolTip("Volume")}
          tooltip={volTip}
          onKeyDown={(e) => {
            // volKey(event): Right/Up louder, Left/Down quieter, ±5; any key unmutes.
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(player.volume < 95 ? player.volume + 5 : 100)
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(player.volume > 5 ? player.volume - 5 : 0)
            player.setMute(false)
          }}
        />

        {/* The transport plate is declared twice at the same spot, the first copy holding only
            <prevelement> (wms:52-66). One group draws both, so Previous keeps its hover glow. */}
        <ButtonGroup
          x={115}
          y={299}
          img={I["m_set_3_no.png"]}
          hover={I["m_set_3_hov.png"]}
          down={I["m_set_3_do.png"]}
          disabledImg={I["m_set_3_dis.png"]}
          map={M["m_set_3_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
            { color: "0033ff", tooltip: "Play", onClick: player.play, enabled: !playing },
            { color: "0066ff", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
            // openFile('file'): the file dialog becomes the music library.
            { color: "0099ff", tooltip: "Open Media File", onClick: openLibrary },
            { color: "00ccff", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
            { color: "00ffff", tooltip: tip(views.eq, "Equalizer"), onClick: () => remoteCall(ID, "remoteCallEq") },
            { color: "00ffcc", tooltip: tip(views.pl, "Playlist"), onClick: () => remoteCall(ID, "remoteCallPl") },
            { color: "00ff99", tooltip: tip(views.vis, "Visualizations"), onClick: () => remoteCall(ID, "remoteCallVis") },
          ]}
        />
        <ButtonGroup
          x={143}
          y={301}
          z={3}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.png"]}
          down={I["m_pause_do.png"]}
          map={M["m_pause_map.png"]}
          visible={playing}
          elements={[{ color: "0000ff", tooltip: "Pause", onClick: player.pause }]}
        />
      </Layer>

      {/* introAnim: the blank plate, then 124 frames x 80 ms of samurai silhouettes performing a
          sword kata, ending on the logo and a transparent frame; removed 13 s after it starts. */}
      {intro && <Layer x={97} y={191} z={20} img={I[intro]} passThrough />}
    </div>
  )
}
