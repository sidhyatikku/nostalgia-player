"use client"

// Alienware Darkstar main window (aw_dark.wms <view id="mainView">, 456x456): the four-pointed
// "dark star" with the shutter (78 script-driven frames), the playback pulse and the digit clock.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { DigitCell, seekDigits } from "@/components/wmp/digits"
import { FrameCanvas, useFramesLoaded } from "@/components/wmp/frames"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { useAlphaBlend } from "@/components/wmp/motion"
import { loadPref, savePref, usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import { remoteCall } from "@/components/wmp/tsf"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { LAST_FRAME, SHUTTER } from "./extras"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

export type SoundName = keyof typeof assets.sounds
export type SideView = "pl" | "eq" | "vis" | "album"

/** Both alienware.com buttons (logo and "i"), sent to the Internet Archive. */
export const visitAlienware = () => openArchived(2005, "http://www.alienware.com/")

/** The shutter's backgroundImage: 0 = shutter_static.png (as loaded), else shutter_f<n>.png. */
type Frame = number

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  powered: boolean
  /** checkSoundPref(file) */
  playSound: (name: SoundName) => void
  views: Record<SideView, boolean> & { openLibrary: () => void }
}

/** The four clock digits (time1..time4) at their x offsets inside the 189,176 subview. */
const DIGIT_X = [5, 20, 41, 57]

export function MainView({ windowManager, powered, playSound, views }: MainViewProps) {
  const player = usePlayer()
  const framesReady = useFramesLoaded(SHUTTER)

  /* ---------------------------------------------------------------------------------------- */
  /* Intro and shutter: timerEvent(), toggleShutter(), onEndShutterBlend()                    */
  /* ---------------------------------------------------------------------------------------- */

  // dark.js globals, plus the "shutter" preference the script uses as a mailbox between
  // toggleShutter / onEndShutterBlend and the timer (onLoadSkin resets it to "idle"; only this
  // view reads it, so it lives here instead of localStorage).
  const machine = useRef({
    introStatus: false,
    animIndex: 1,
    shutterStatus: false,
    shutterCheck: false,
    shutter: "idle" as "idle" | "true" | "false",
  })
  const [frame, setFrame] = useState<Frame>(0)
  const [timerInterval, setTimerInterval] = useState(1500) // mainView timerInterval="1500"
  const [backFrame, setBackFrame] = useState(false) // mainBackFrame.visible
  const [backSets, setBackSets] = useState(false) // mainBackSet1.visible = mainBackSet2.visible
  const [shutterTip, setShutterTip] = useState("Close Shutter")

  // onEndShutterBlend()
  const shutterAnim = useAlphaBlend(255, (alpha) => {
    const m = machine.current
    if (alpha === 255 && m.shutterCheck) {
      m.shutter = "true"
      playSound("shutter_open.wav")
    }
    m.shutterCheck = false
  })

  // timerEvent(), statement for statement. checkOnState() (the window lights) is derived from
  // the open windows below instead of being polled every tick.
  const timerEvent = () => {
    const m = machine.current
    if (!m.introStatus) {
      if (m.animIndex === 1) playSound("shutter_open.wav")
      m.animIndex++
      setFrame(m.animIndex)
      setTimerInterval(50)
      if (m.animIndex === LAST_FRAME) {
        m.introStatus = !m.introStatus
        shutterAnim.alphaBlendTo(0, 500)
        setBackFrame(true)
        setBackSets(true)
      }
    } else if (m.shutter === "true") {
      m.animIndex--
      setFrame(m.animIndex)
      if (m.animIndex === 1) {
        m.shutter = "idle"
        setBackSets(true)
      }
    } else if (m.shutter === "false") {
      m.animIndex++
      setFrame(m.animIndex)
      if (m.animIndex === LAST_FRAME) {
        m.shutter = "idle"
        shutterAnim.alphaBlendTo(0, 500)
        setBackFrame(true)
        setBackSets(true)
      }
    }
  }

  // toggleShutter()
  const toggleShutter = () => {
    const m = machine.current
    if (!m.shutterStatus) {
      shutterAnim.alphaBlendTo(255, 500)
      setShutterTip("Open Shutter")
      setBackFrame(false)
      setBackSets(false)
      m.shutterStatus = !m.shutterStatus
    } else {
      setBackFrame(false)
      setBackSets(false)
      setShutterTip("Close Shutter")
      m.shutterStatus = !m.shutterStatus
      m.shutter = "false"
      playSound("shutter_open.wav")
    }
    m.shutterCheck = true
  }

  // The intro waits for the first click (so shutter_open.wav isn't blocked) and for the frames.
  // After it the timer keeps running every 50 ms for the life of the skin, as in WMP.
  useViewTimer(powered && framesReady ? timerInterval : 0, timerEvent)

  /* ---------------------------------------------------------------------------------------- */
  /* Clock: setTimeStatus(), SetTimeShowState(), loadMainPrefs() / saveMainPrefs()            */
  /* ---------------------------------------------------------------------------------------- */

  // seekStatus "true" = remaining time. loadMainPrefs() keeps the INVERSE of the saved value in a
  // global and then SetTimeShowState() toggles the preference (to that same value);
  // mainShutDown() saves the global back. So the mode flips on every launch (remaining first),
  // and a click during a session is forgotten at shutdown.
  const [seekStatus] = useState(() => loadPref(ID, "seekStatus", "--") !== "true")
  const [seekStatusPref, setSeekStatusPref] = usePref(ID, "seekStatus", String(seekStatus))
  useEffect(() => {
    savePref(ID, "seekStatus", String(seekStatus))
    return () => savePref(ID, "seekStatus", String(seekStatus))
  }, [seekStatus])
  const remaining = seekStatusPref === "true"

  /* ---------------------------------------------------------------------------------------- */
  /* Playback pulse: checkPlayerState()                                                       */
  /* ---------------------------------------------------------------------------------------- */

  const playBackAnim = useAlphaBlend(0)
  const { alphaBlendTo: playBackBlendTo } = playBackAnim
  const playState = player.playState
  useEffect(() => {
    if (playState === "paused") playBackBlendTo(0, 500)
    if (playState === "playing") playBackBlendTo(255, 500)
    const stopAvailable = playState === "playing" || playState === "paused" || playState === "buffering"
    if (!stopAvailable) playBackBlendTo(0, 500)
  }, [playState, playBackBlendTo])

  /* ---------------------------------------------------------------------------------------- */

  const [scrub, setScrub] = useState<number | null>(null)
  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"

  // updateMetadata(): "status - author - title" while media is open, "author - title" before.
  const artist = player.current?.artist.name ?? ""
  const title = player.current?.song.title ?? ""
  const metadata = player.mediaOpen
    ? [player.status, artist, title].filter(Boolean).join(" - ")
    : player.current
      ? [artist, title].filter(Boolean).join(" - ")
      : ""

  // drawSeekDigits(seek.value): the seek slider's value follows the position, and a drag.
  // (Returns early with an empty playlist, leaving 00:00.)
  const seekValue = scrub ?? (stopAvailable ? player.position : 0)
  const shown = player.playlist ? (remaining ? Math.max(0, player.duration - seekValue) : seekValue) : 0
  // Each digit is a 15 px window onto time.png, shifted left by digit * 15 (a tens-of-minutes
  // digit of 10+ runs off the strip and shows nothing).
  const digits = seekDigits(shown)
  const timeTip = remaining ? "Click to show elapsed time" : "Click to show remaining time"
  // SetTimeShowState()
  const setTimeShowState = () => setSeekStatusPref(remaining ? "false" : "true")

  // updateSeekToolTip(): "mm:ss / duration" (hours only when non-zero).
  const seekTip = (v: number) =>
    player.mediaOpen && player.duration ? `${formatTime(v)} / ${formatTime(player.duration)}` : "Seek"

  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`
  const click = () => playSound("click.wav")

  return (
    <div style={{ position: "relative", width: 456, height: 456 }}>
      <Layer z={1} img={I["main_back.png"]} shaped />

      {/* mainBackFrame: the control panel, hidden while the shutter is closed or moving */}
      <Layer z={10} w={456} h={456} visible={backFrame}>
        {/* Clicking the metadata toggles the album window (an addition, through its own mailbox). */}
        <SkinText
          x={176}
          y={165}
          w={101}
          h={30}
          value={metadata}
          font="Arial"
          sizePt={7}
          color="#FF1425"
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={showHide(views.album, "Album Info")}
          onClick={() => remoteCall(ID, "remoteCallAlbum")}
        />

        <CustomSlider
          x={136}
          y={153}
          img={I["volume.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
          tooltip={(v) => String(Math.round(v))}
          onKeyDown={(e) => {
            // volKey(event)
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(player.volume < 95 ? player.volume + 5 : 100)
            else if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(player.volume > 5 ? player.volume - 5 : 0)
            player.setMute(false)
          }}
        />

        <ButtonGroup
          x={151}
          y={140}
          img={I["m_top_no.png"]}
          hover={I["m_top_hov.gif"]}
          down={I["m_top_do.png"]}
          hoverDown={I["m_top_do_hov.png"]}
          map={M["m_top_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: player.mute ? "Sound" : "Mute",
              down: player.mute,
              onClick: () => {
                click()
                player.setMute(!player.mute)
              },
            },
            {
              color: "0033ff",
              tooltip: "Open Media File",
              onClick: () => {
                click()
                views.openLibrary()
              },
            },
            { color: "0066ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "0099ff", tooltip: "Minimize", onClick: () => remoteCall(ID, "minimizeView") },
            { color: "00ccff", tooltip: "Close", onClick: () => remoteCall(ID, "exitView") },
          ]}
        />

        {/* The red ALIENWARE wordmark */}
        <ImageButton
          x={164}
          y={260}
          img={I["m_logo_no.png"]}
          hover={I["m_logo_hov.gif"]}
          down={I["m_logo_do.png"]}
          tooltip="Visit Alienware.com"
          onClick={visitAlienware}
        />

        <ButtonGroup
          x={151}
          y={284}
          img={I["m_left_no.png"]}
          hover={I["m_left_hov.gif"]}
          down={I["m_left_do.png"]}
          disabledImg={I["m_left_dis.png"]}
          map={M["m_left_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Previous",
              enabled: !!player.playlist,
              onClick: () => {
                click()
                player.previous()
              },
            },
            {
              color: "0033ff",
              tooltip: "Stop",
              enabled: stopAvailable,
              onClick: () => {
                click()
                player.stop()
              },
            },
          ]}
        />
        <ImageButton
          x={224}
          y={284}
          z={22}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.gif"]}
          down={I["m_pause_do.png"]}
          visible={playing}
          tooltip="Pause"
          onClick={() => {
            click()
            player.pause()
          }}
        />
        <ButtonGroup
          x={224}
          y={284}
          img={I["m_right_no.png"]}
          hover={I["m_right_hov.gif"]}
          down={I["m_right_do.png"]}
          disabledImg={I["m_right_dis.png"]}
          map={M["m_right_map.png"]}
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
              tooltip: "Next",
              enabled: !!player.playlist,
              onClick: () => {
                click()
                player.next()
              },
            },
          ]}
        />

        <CustomSlider
          x={304}
          y={153}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={stopAvailable ? player.position : 0}
          enabled={player.mediaOpen && player.duration > 0}
          onChange={setScrub}
          onCommit={(v) => {
            player.seek(v)
            setScrub(null)
          }}
          tooltip={seekTip}
          onKeyDown={(e) => {
            // seekKey(event): Left/Down back 10 s, Right/Up forward 10 s.
            if (!player.mediaOpen) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(player.position > 10 ? player.position - 10 : 0)
            if (e.key === "ArrowRight" || e.key === "ArrowUp")
              player.seek(player.position < player.duration ? Math.min(player.duration, player.position + 10) : player.duration)
          }}
        />
      </Layer>

      {/* playBackAnim: red pulses round the alien head while playing */}
      <Layer
        x={155}
        y={170}
        z={29}
        img={I["m_playback_anim.gif"]}
        opacity={playBackAnim.opacity}
        fadeMs={playBackAnim.fadeMs}
        passThrough
      />

      {/* The digit clock. Outside mainBackFrame, so it sits under the (passThrough) shutter and its
          digits stay clickable through the closed plate. timeDash (the "-" of remaining time)
          lives in a subview that is visible="false", so it never shows (wms:85-87). */}
      <Layer x={189} y={176} z={30} w={72} h={12}>
        <Layer x={36} img={I["time_sign.png"]} passThrough />
        {DIGIT_X.map((x, i) => (
          <DigitCell
            key={x}
            x={x}
            w={15}
            h={12}
            img={I["time.png"]}
            digit={digits[i]}
            tooltip={timeTip}
            role="button"
            label={timeTip}
            onClick={setTimeShowState}
          />
        ))}
      </Layer>

      {/* shutterAnim: passThrough, above the clock (same zIndex, later in the document) */}
      <Layer
        x={80}
        y={80}
        z={30}
        w={295}
        h={297}
        opacity={shutterAnim.opacity}
        fadeMs={shutterAnim.fadeMs}
        passThrough
      >
        {frame === 0 ? (
          <Layer img={I["shutter_static.png"]} passThrough />
        ) : (
          <FrameCanvas seq={SHUTTER} frame={frame} style={{ pointerEvents: "none" }} />
        )}
      </Layer>

      {/* mainBackSet1 / mainBackSet2: the arm buttons and their window lights */}
      <Layer z={50} w={456} h={456} visible={backSets}>
        <ImageButton
          x={81}
          y={128}
          img={I["m_pl_no.png"]}
          hover={I["m_pl_hov.gif"]}
          down={I["m_pl_do.png"]}
          tooltip={showHide(views.pl, "Playlist")}
          onClick={() => {
            click()
            remoteCall(ID, "remoteCallPl")
          }}
        />
        <ImageButton
          x={299}
          y={81}
          img={I["m_eq_no.png"]}
          hover={I["m_eq_hov.gif"]}
          down={I["m_eq_do.png"]}
          tooltip={showHide(views.eq, "Equalizer")}
          onClick={() => {
            click()
            remoteCall(ID, "remoteCallEq")
          }}
        />
        <Layer x={290} y={117} img={I["m_eq_on.png"]} visible={views.eq} passThrough />
        <Layer x={118} y={152} img={I["m_pl_on.png"]} visible={views.pl} passThrough />

        {/* The "i" button: meant to open an "Alienware Information" window that was cut; it
            became a second alienware.com link, and its light (info_on.png) never comes on. */}
        <ImageButton
          x={127}
          y={348}
          img={I["m_info_no.png"]}
          hover={I["m_info_hov.gif"]}
          down={I["m_info_do.png"]}
          tooltip="Visit Alienware.com"
          onClick={visitAlienware}
        />
        <ImageButton
          x={347}
          y={301}
          img={I["m_vis_no.png"]}
          hover={I["m_vis_hov.gif"]}
          down={I["m_vis_do.png"]}
          tooltip={showHide(views.vis, "Visualizations")}
          onClick={() => {
            click()
            remoteCall(ID, "remoteCallVis")
          }}
        />
        <ImageButton
          x={331}
          y={227}
          img={I["m_shutter_no.png"]}
          hover={I["m_shutter_hov.gif"]}
          down={I["m_shutter_do.png"]}
          tooltip={shutterTip}
          onClick={toggleShutter}
        />
        <Layer x={323} y={291} img={I["vis_on.png"]} visible={views.vis} passThrough />
        <Layer x={114} y={292} img={I["info_on.png"]} visible={false} passThrough />
      </Layer>
    </div>
  )
}
