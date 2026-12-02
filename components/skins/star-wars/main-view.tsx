"use client"

// Star Wars main window (sw.wms <view id="mainView">, 442x254): the freighter with its round HUD,
// the iris shutter and the Darth Vader intro.

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { seekDigits } from "@/components/wmp/digits"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const P = assets.positions
const ID = assets.id

export type SoundName = keyof typeof assets.sounds
export type SideView = "pl" | "eq" | "vis" | "album"
export type Views = Record<SideView, boolean> & {
  toggle: (view: SideView) => void
  openLibrary: () => void
}

type ShutterImage = "m_shutter_static.png" | "m_intro_anim.gif" | "m_shutter_open.gif" | "m_shutter_close.gif"

type Shutter = {
  /** shutterSub.backgroundImage; null = "" */
  img: ShutterImage | null
  key: number
  /** shutterStatic.visible (zIndex 39: under the animation) */
  staticVisible: boolean
  /** mainBackGroup1.visible: the HUD controls */
  controls: boolean
  /** btnShutter.upToolTip (unset until the intro ends) */
  tip?: string
}

/** onVolKeyPress() */
export const volumeKey = (key: string, v: number) => {
  if (key === "ArrowRight" || key === "ArrowUp") return v < 95 ? v + 5 : 100
  if (key === "ArrowLeft" || key === "ArrowDown") return v > 5 ? v - 5 : 0
  return null
}

type MainViewProps = {
  powered: boolean
  skinSounds: boolean
  playSound: (name: SoundName) => void
  views: Views
  windowManager: SkinProps["windowManager"]
}

export function MainView({ powered, skinSounds, playSound, views, windowManager }: MainViewProps) {
  const player = usePlayer()
  const busy = () => player.playState === "playing" || player.playState === "buffering"

  // onLoadMain(): loading the view while something plays (or opens) skips the intro entirely.
  const [startOpen] = useState(busy)
  const [shutter, setShutter] = useState<Shutter>(() =>
    startOpen
      ? { img: null, key: 0, staticVisible: false, controls: true, tip: "Close Shutter" }
      : { img: "m_shutter_static.png", key: 0, staticVisible: false, controls: true },
  )
  const [timer, setTimer] = useState(startOpen ? 0 : 1000) // timerInterval="1000" onTimer="introStart()"
  const machine = useRef({ introStatus: 1, shutterStatus: startOpen })
  const [seekDrag, setSeekDrag] = useState<number | null>(null)
  const [volDrag, setVolDrag] = useState(false)
  const [remaining, setRemaining] = useBoolPref(ID, "seekStatus", false)

  // sw.js introStart(), statement for statement.
  const introStart = () => {
    const m = machine.current
    if (busy()) {
      setShutter((s) => ({ ...s, img: null, staticVisible: false, controls: true, tip: "Close Shutter" }))
      m.shutterStatus = !m.shutterStatus
      m.introStatus = 1
      setTimer(0)
    } else if (m.introStatus === 1) {
      if (!skinSounds) {
        // Skin sounds off: no Vader, the iris opens 50 ms later.
        setTimer(50)
        m.introStatus = 0
        return
      }
      playSound("vader.wav")
      setTimer(8500)
      m.introStatus = 0
    } else if (m.introStatus === 0) {
      playSound("intro.wav")
      setShutter((s) => ({
        img: "m_intro_anim.gif",
        key: s.key + 1,
        staticVisible: false,
        controls: true,
        tip: "Close Shutter",
      }))
      m.shutterStatus = !m.shutterStatus
      m.introStatus = 2
      setTimer(0)
    }
  }
  // The intro (and its sounds) waits for the first click on the page.
  useViewTimer(powered ? timer : 0, introStart)

  // sw.js toggleShutter().
  const toggleShutter = () => {
    const m = machine.current
    if (m.shutterStatus) {
      setShutter((s) => ({ img: "m_shutter_close.gif", key: s.key + 1, staticVisible: true, controls: false, tip: "Open Shutter" }))
    } else {
      setShutter((s) => ({ img: "m_shutter_open.gif", key: s.key + 1, staticVisible: false, controls: true, tip: "Close Shutter" }))
    }
    m.shutterStatus = !m.shutterStatus
  }

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const click = () => playSound("button.wav")
  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`

  // updateMetadata(): "status - author - title / playlist" while open, else "author - title / playlist".
  const author = player.current?.artist.name ?? ""
  const title = player.current?.song.title ?? ""
  const list = player.playlist?.album.name ?? ""
  let metadata = ""
  if (player.mediaOpen && player.current) metadata = `${player.status}${author ? ` - ${author}` : ""} - ${title} / ${list}`
  else if (player.current) metadata = `${author ? `${author} - ` : ""}${title} / ${list}`
  const durationString = player.current?.song.duration ?? (player.duration ? formatTime(player.duration) : "")

  // drawSeekDigits(seek.value): skipped while the playlist is empty (the strips stay at "0").
  let digits = [0, 0, 0, 0]
  if (player.playlist) {
    const s = seekDrag ?? (stopAvailable ? player.position : 0)
    digits = seekDigits(remaining ? player.duration - s : s)
  }
  const digitTip = remaining ? "Click to show elapsed time" : "Click to show remaining time"
  const toggleClock = () => setRemaining(!remaining)

  return (
    <div style={{ position: "relative", width: 442, height: 254 }}>
      <Layer img={I["main_back.png"]} shaped />
      <Layer x={193} y={45} z={30} img={I["m_glare.png"]} passThrough />

      {/* mainBackGroup1: the HUD */}
      <Layer z={20} w={442} h={254} visible={shutter.controls}>
        {/* Port addition: clicking the metadata toggles the album window. */}
        <SkinText
          x={233}
          y={162}
          w={85}
          h={30}
          value={metadata}
          font="Tahoma"
          sizePt={10}
          color="#EAA62F"
          align="center"
          scrolling={player.mediaOpen}
          scrollDelay={40}
          scrollAmount={1}
          tooltip={views.album ? "Hide Album Info" : "Show Album Info"}
          onClick={() => views.toggle("album")}
        />
        <Layer x={228} y={163} z={5} img={I["m_meta_mask.png"]} passThrough />

        <CustomSlider
          x={194}
          y={70}
          img={I["volume.png"]}
          pos={P["volume_map.png"]}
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
            const v = volumeKey(e.key, player.volume)
            if (v === null) return
            player.setVolume(v)
            player.setMute(false)
          }}
        />
        <ImageButton
          x={227}
          y={59}
          img={I["m_mute_no.png"]}
          hover={I["m_mute_hov.png"]}
          down={I["m_mute_do.png"]}
          isDown={player.mute}
          tooltip="Mute"
          downTooltip="Sound"
          onClick={() => player.setMute(!player.mute)}
        />

        <ImageButton
          x={246}
          y={49}
          img={I["m_vis_no.png"]}
          hover={I["m_vis_hov.png"]}
          down={I["m_vis_do.png"]}
          tooltip={showHide(views.vis, "Visualizations")}
          onClick={() => {
            playSound("window.wav")
            views.toggle("vis")
          }}
        />
        <ImageButton
          x={272}
          y={48}
          img={I["m_eq_no.png"]}
          hover={I["m_eq_hov.png"]}
          down={I["m_eq_do.png"]}
          tooltip={showHide(views.eq, "Equalizer")}
          onClick={() => {
            playSound("window.wav")
            views.toggle("eq")
          }}
        />
        <ImageButton
          x={295}
          y={53}
          img={I["m_pl_no.png"]}
          hover={I["m_pl_hov.png"]}
          down={I["m_pl_do.png"]}
          tooltip={showHide(views.pl, "Playlist")}
          onClick={() => {
            playSound("window.wav")
            views.toggle("pl")
          }}
        />

        <ImageButton
          x={221}
          y={151}
          img={I["m_open_no.png"]}
          hover={I["m_open_hov.png"]}
          down={I["m_open_do.png"]}
          tooltip="Open Media File"
          onClick={() => {
            click()
            views.openLibrary()
          }}
        />
        <ImageButton
          x={221}
          y={120}
          img={I["m_prev_no.png"]}
          hover={I["m_prev_hov.png"]}
          down={I["m_prev_do.png"]}
          disabledImg={I["m_prev_dis.png"]}
          enabled={!!player.playlist}
          tooltip="Previous"
          onClick={() => {
            click()
            player.previous()
          }}
        />
        <ImageButton
          x={226}
          y={101}
          img={I["m_play_no.png"]}
          hover={I["m_play_hov.png"]}
          down={I["m_play_do.png"]}
          disabledImg={I["m_play_dis.png"]}
          enabled={!playing}
          tooltip="Play"
          onClick={() => {
            click()
            player.play()
          }}
        />
        <ImageButton
          x={226}
          y={101}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.png"]}
          down={I["m_pause_do.png"]}
          visible={playing}
          tooltip="Pause"
          onClick={() => {
            click()
            player.pause()
          }}
        />
        <ImageButton
          x={239}
          y={84}
          img={I["m_stop_no.png"]}
          hover={I["m_stop_hov.png"]}
          down={I["m_stop_do.png"]}
          disabledImg={I["m_stop_dis.png"]}
          enabled={stopAvailable}
          tooltip="Stop"
          onClick={() => {
            click()
            player.stop()
          }}
        />
        <ImageButton
          x={258}
          y={74}
          img={I["m_next_no.png"]}
          hover={I["m_next_hov.png"]}
          down={I["m_next_do.png"]}
          disabledImg={I["m_next_dis.png"]}
          enabled={!!player.playlist}
          tooltip="Next"
          onClick={() => {
            click()
            player.next()
          }}
        />

        <Layer x={248} y={114} img={I["m_logo_no.png"]} passThrough />

        <CustomSlider
          x={326}
          y={118}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={stopAvailable ? player.position : 0}
          onChange={setSeekDrag}
          onCommit={(v) => {
            player.seek(v)
            setSeekDrag(null)
          }}
          enabled={player.mediaOpen && player.duration > 0}
          tooltip={(v) => (seekDrag !== null && player.mediaOpen ? `${formatTime(v)} / ${durationString}` : "Seek")}
          onKeyDown={(e) => {
            // onSeekKeyPress(): open media only; forward stops at the end.
            if (!player.mediaOpen || !player.duration) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(player.position > 10 ? player.position - 10 : 0)
            if (e.key === "ArrowRight" || e.key === "ArrowUp")
              player.seek(player.position < player.duration ? player.position + 10 : player.duration)
          }}
        />

        {/* the clock: glyph strips slid by drawSeekDigits(); any glyph toggles elapsed/remaining */}
        <Layer x={247} y={191} z={22} w={48} h={12}>
          <Glyph x={0} w={6} img={I["time_dash.png"]} visible={remaining} onClick={toggleClock} />
          <Glyph x={7} w={9} img={I["time_1.png"]} glyph={digits[0]} tooltip={digitTip} onClick={toggleClock} />
          <Glyph x={16} w={9} img={I["time_2.png"]} glyph={digits[1]} tooltip={digitTip} onClick={toggleClock} />
          <Glyph x={25} w={6} img={I["time_sign.png"]} onClick={toggleClock} />
          <Glyph x={30} w={9} img={I["time_3.png"]} glyph={digits[2]} tooltip={digitTip} onClick={toggleClock} />
          <Glyph x={39} w={9} img={I["time_4.png"]} glyph={digits[3]} tooltip={digitTip} onClick={toggleClock} />
        </Layer>
      </Layer>

      {/* shutterSub is passThrough: whatever controls are visible under the iris still take clicks */}
      <Layer x={185} y={37} z={40} w={180} h={180}>
        {shutter.staticVisible && <Picture img={I["m_shutter_static.png"]} style={{ position: "absolute" }} />}
        {shutter.img && <Picture key={shutter.key} img={I[shutter.img]} style={{ position: "absolute" }} />}
      </Layer>

      {/* mainBackGroup2: above the iris */}
      <Layer z={52} w={442} h={254}>
        <ImageButton
          x={315}
          y={24}
          img={I["m_shutter_no.png"]}
          hover={I["m_shutter_hov.png"]}
          down={I["m_shutter_do.png"]}
          tooltip={shutter.tip}
          onClick={() => {
            click()
            toggleShutter()
          }}
        />
        <ImageButton
          x={331}
          y={62}
          img={I["m_close_no.png"]}
          hover={I["m_close_hov.png"]}
          down={I["m_close_do.png"]}
          tooltip="Close"
          onClick={windowManager.close}
        />
        <ImageButton
          x={342}
          y={78}
          img={I["m_fullmode_no.png"]}
          hover={I["m_fullmode_hov.png"]}
          down={I["m_fullmode_do.png"]}
          tooltip="Return To Full Mode"
          onClick={windowManager.openSkinChooser}
        />
        <ImageButton
          x={349}
          y={94}
          img={I["m_min_no.png"]}
          hover={I["m_min_hov.png"]}
          down={I["m_min_do.png"]}
          tooltip="Minimize"
          onClick={windowManager.minimize}
        />
      </Layer>
    </div>
  )
}

/** One clock cell: a w×12 window onto a glyph strip, slid to -glyph*w (out of range = empty). */
function Glyph({
  x,
  w,
  img,
  glyph = 0,
  visible = true,
  tooltip,
  onClick,
}: {
  x: number
  w: number
  img: { src: string; w: number }
  glyph?: number
  visible?: boolean
  tooltip?: string
  onClick: () => void
}) {
  if (!visible) return null
  const inRange = glyph >= 0 && glyph * w < img.w
  return (
    <div
      title={tooltip}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClick}
      style={{
        position: "absolute",
        left: x,
        top: 0,
        width: w,
        height: 12,
        backgroundImage: inRange ? `url(${img.src})` : undefined,
        backgroundPosition: `${-glyph * w}px 0`,
        backgroundRepeat: "no-repeat",
        pointerEvents: "auto",
      }}
    />
  )
}
