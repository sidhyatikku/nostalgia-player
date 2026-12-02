"use client"

// Alienware Invader main window (awi.wms <view id="mainView">, 406x380): the "CODENAME: INVADER"
// boot intro, the pod shutter, transport, two volume controls and the LCD time.

import { useEffect, useRef, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { FrameCanvas } from "@/components/wmp/frames"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { CustomSlider } from "@/components/wmp/sliders"
import { useCatchUpTimer, useHotkeys } from "@/components/wmp/timers"
import type { SkinProps } from "../types"
import { assets, type SoundName } from "./assets.gen"
import { MAIN_CELLS, TimeDigits } from "./digits"
import { frameName, INTRO, LAST_FRAME, MAIN_BACK, SHUTTER_CLOSED } from "./frames"

const I = assets.images
const M = assets.maps
const P = assets.positions

/**
 * WMP's view timer ticks on a 15.6 ms clock, so the script's `timerInterval = 50` really fired
 * every 4 ticks = 62.5 ms. The seven music cues were tuned by ear ("// good") against that
 * rate: at 50 ms the picture runs 20% ahead of the score.
 */
const FRAME_MS = 62.5
/** Frames that must be decoded before the intro starts; the rest stream in behind the playhead. */
const START_BUFFER = 64
/** The full intro starts at frame 1; with skin sounds off it starts at 363 (js:19-22). */
const FIRST_INTRO_FRAME = 1
const SHORT_INTRO_FRAME = 363
/** A throttled tab may owe us many frames at once; catch up at most this many per wake-up. */
const MAX_CATCH_UP = 32

/** toggleShutter's music cues: intro frame -> alienskin_mix03 part (js:38-65). */
const CUES: Record<number, SoundName> = {
  1: "alienskin_mix03_part01v2.wav",
  107: "alienskin_mix03_part02v2.wav", // good
  160: "alienskin_mix03_part03v2.wav",
  226: "alienskin_mix03_part04v2.wav",
  299: "alienskin_mix03_part05v2.wav",
  363: "alienskin_mix03_part06v2.wav", // good
  493: "alienskin_mix03_part07v2.wav",
}

type Visual = {
  /** mainBack.backgroundImage: 0 = "" (nothing), an intro frame, or MAIN_BACK. */
  back: number
  /** mainBackGroup1.visible: the open player's controls. */
  group1: boolean
  /** mainBackGroup2.visible: the closed pod's two capsules. */
  group2: boolean
}

type Views = {
  meta: boolean
  pl: boolean
  eq: boolean
  vis: boolean
  toggle: (view: "meta" | "pl" | "eq" | "vis") => void
  openLibrary: () => void
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  powered: boolean
  soundFx: boolean
  playSound: (name: SoundName) => void
  views: Views
}

export function MainView({ windowManager, powered, soundFx, playSound, views }: MainViewProps) {
  const player = usePlayer()
  const [visual, setVisual] = useState<Visual>({ back: 0, group1: false, group2: false })
  // mainView timerInterval="500" onTimer="toggleShutter()"
  const [timer, setTimer] = useState(500)
  const machine = useRef({
    frameCount: 0,
    introStatus: false,
    shutterStatus: false,
    /** Port only: the first frames have arrived and the intro is under way. */
    started: false,
    timer: 500,
    visual: { back: 0, group1: false, group2: false } as Visual,
  })

  const playing = player.playState === "playing"
  // player.openState == 12 (MediaOpening): the kit reports a loading track as "buffering".
  const opening = player.playState === "buffering"
  const startFrame = soundFx ? FIRST_INTRO_FRAME : SHORT_INTRO_FRAME

  // Stream the frames the intro will need (from frame 363 when the short intro will run).
  useEffect(() => {
    if (!machine.current.introStatus) INTRO.want(startFrame)
  }, [startFrame])

  const commit = (v: Visual) => {
    const m = machine.current
    m.visual = v
    setVisual(v)
    setTimer(m.timer)
  }

  // awi.js toggleShutter(), statement for statement. It is both the intro's frame tick and the
  // shutter button's click handler.
  const toggleShutter = () => {
    const m = machine.current
    const v = { ...m.visual }
    if (!m.introStatus) {
      if (m.frameCount === 0 && !soundFx) {
        // Skin sounds off: the intro starts at frame 363, silently (js:19-22).
        m.frameCount = 362
      } else if (m.frameCount === LAST_FRAME || playing || opening) {
        // Intro done, or media is playing / opening: jump straight to the open player (js:23-32).
        v.back = MAIN_BACK
        m.timer = 0
        m.introStatus = !m.introStatus
        v.group1 = true
        m.frameCount = LAST_FRAME
        // onChangeMainPlayerState(): the antenna light follows the play state (see playbackAnim).
        INTRO.want(SHUTTER_CLOSED) // only the shutter's frames are still needed
        return commit(v)
      }

      // Port only: WMP read the frames off disk. Here the first START_BUFFER frames must have
      // arrived before the intro (and its music) starts; until then, check again next tick.
      if (!m.started) {
        if (!INTRO.bufferedAhead(m.frameCount + 1, START_BUFFER)) return
        m.started = true
      }

      m.frameCount++
      v.back = m.frameCount
      m.timer = FRAME_MS
      INTRO.setPlayhead(m.frameCount)

      const cue = CUES[m.frameCount]
      if (cue) playSound(cue) // checkSoundPref()
      return commit(v)
    }

    v.group1 = false
    v.group2 = false
    // playbackAnim.visible = false: implied by group1 (see playbackAnim below)

    if (!m.shutterStatus) {
      m.frameCount--
      v.back = m.frameCount
      m.timer = FRAME_MS
      if (m.frameCount === SHUTTER_CLOSED) {
        m.timer = 0
        m.shutterStatus = !m.shutterStatus
        v.group2 = true
      }
    } else {
      m.frameCount++
      v.back = m.frameCount
      m.timer = FRAME_MS
      if (m.frameCount === LAST_FRAME) {
        v.back = MAIN_BACK
        m.timer = 0
        m.shutterStatus = !m.shutterStatus
        v.group1 = true
        // onChangeMainPlayerState()
      }
    }
    commit(v)
  }

  // The view timer, driven by the wall clock so the frames stay on the music's 62.5 ms grid even
  // when the browser's timers jitter (kit useCatchUpTimer). Sound-bearing intros wait for the
  // first click (`powered`). (When media is already playing, the first tick skips the intro, so
  // there's nothing to wait for. A track merely loading before the first click doesn't count:
  // that's usually the browser refusing to autoplay.)
  const clockRunning = powered || !soundFx || playing
  useCatchUpTimer(timer, clockRunning, toggleShutter, () => machine.current.timer, MAX_CATCH_UP)

  // onHotKeyPress(): Winamp keys. `event.keycode` is a character code, so both cases work.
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
        // openMediaFile() is called without its 'file' argument, so L does nothing (js:887-889).
        break
    }
  })

  const stopAvailable = playing || player.playState === "paused" || opening
  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`
  const setVolume = (v: number) => {
    player.setVolume(v)
    player.setMute(false)
  }

  // Before the intro's first tick, mainBack is empty. Port only: the intro's first frame stands
  // in as a poster while we wait for the first click (or for the frames to arrive).
  const poster = visual.back === 0 && !playing && !opening ? startFrame : 0
  const shown = visual.back || poster
  const still = visual.back === MAIN_BACK || (visual.back === SHUTTER_CLOSED && visual.group2)
  const shape = visual.back === MAIN_BACK ? I["main_back.png"].region : I[frameName(SHUTTER_CLOSED)].region

  return (
    <div style={{ position: "relative", width: 406, height: 380 }}>
      {/* mainBack: drawn on a canvas so streaming frames never blank. While it animates the whole
          frame drags the window; at rest only the pod's own pixels do. */}
      <FrameCanvas seq={INTRO} frame={shown} style={{ pointerEvents: still || !shown ? "none" : "auto" }} />
      {still && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: shape ? `path('${shape}')` : undefined,
            pointerEvents: "auto",
          }}
        />
      )}

      {/* mainBackGroup1 (zIndex 10): the open player */}
      <Layer z={10} w={406} h={380} visible={visual.group1}>
        <ButtonGroup
          x={123}
          y={85}
          img={I["m_top_no.png"]}
          hover={I["m_top_hov.gif"]}
          down={I["m_top_do.png"]}
          map={M["m_top_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: showHide(views.meta, "Metadata"),
              onClick: () => {
                playSound("window.wav")
                views.toggle("meta")
              },
            },
            {
              color: "0033ff",
              tooltip: showHide(views.pl, "Playlist"),
              onClick: () => {
                playSound("window.wav")
                views.toggle("pl")
              },
            },
            {
              color: "0066ff",
              tooltip: showHide(views.eq, "Equalizer"),
              onClick: () => {
                playSound("window.wav")
                views.toggle("eq")
              },
            },
            {
              color: "0099ff",
              tooltip: showHide(views.vis, "Visualizations"),
              onClick: () => {
                playSound("window.wav")
                views.toggle("vis")
              },
            },
            {
              color: "00ccff",
              tooltip: "Open Media File",
              onClick: () => {
                playSound("click.wav")
                views.openLibrary()
              },
            },
          ]}
        />

        {/* The curved VOL bar meter. */}
        <CustomSlider
          x={142}
          y={158}
          img={I["volume.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          onChange={setVolume}
          tooltip="Volume"
          onKeyDown={(e) => {
            // onVolKeyPress(): arrows +-5, and always unmute.
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(Math.min(100, player.volume + 5))
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(Math.max(0, player.volume - 5))
            player.setMute(false)
          }}
        />

        {/* Hidden behaviour: the ribbed drum is a second volume control (customSlider volume2,
            cursor="default", tabStop="false"). Drag it up or down and it rotates. */}
        <CustomSlider
          x={169}
          y={165}
          img={I["volume2.png"]}
          pos={P["volume_map2.png"]}
          max={100}
          value={player.volume}
          onChange={setVolume}
          tooltip="Volume"
          cursor="default"
          tabStop={false}
        />

        <ButtonGroup
          x={137}
          y={230}
          img={I["m_bot_no.png"]}
          hover={I["m_bot_hov.gif"]}
          down={I["m_bot_do.png"]}
          hoverDown={I["m_bot_do_hov.gif"]}
          map={M["m_bot_map.png"]}
          elements={[
            {
              color: "0000ff",
              down: player.mute,
              tooltip: player.mute ? "Sound" : "Mute",
              onClick: () => player.setMute(!player.mute),
            },
            {
              color: "0033ff",
              tooltip: "Previous",
              enabled: !!player.playlist,
              onClick: () => {
                playSound("click.wav")
                player.previous()
              },
            },
            {
              color: "0066ff",
              tooltip: "Stop",
              enabled: stopAvailable,
              onClick: () => {
                playSound("click.wav")
                player.stop()
              },
            },
            {
              color: "0099ff",
              tooltip: "Next",
              enabled: !!player.playlist,
              onClick: () => {
                playSound("click.wav")
                player.next()
              },
            },
            {
              color: "00ccff",
              tooltip: "Play",
              enabled: !playing,
              onClick: () => {
                playSound("click.wav")
                player.play()
              },
            },
          ]}
        />
        {/* pausebutton visible="wmpenabled:player.controls.pause": covers the play oval while playing. */}
        <ImageButton
          x={140}
          y={274}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.gif"]}
          down={I["m_pause_do.png"]}
          visible={playing}
          tooltip="Pause"
          onClick={() => {
            playSound("click.wav")
            player.pause()
          }}
        />

        {/* Close / minimize went through prefs exitView / minimizeView to the hidden controlView. */}
        <ButtonGroup
          x={213}
          y={48}
          img={I["m_min_no.png"]}
          hover={I["m_min_hov.gif"]}
          down={I["m_min_do.png"]}
          map={M["m_min_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Close", onClick: windowManager.close },
            { color: "0033ff", tooltip: "Minimize", onClick: windowManager.minimize },
          ]}
        />
        <ButtonGroup
          x={213}
          y={282}
          img={I["m_full_no.png"]}
          hover={I["m_full_hov.gif"]}
          down={I["m_full_do.png"]}
          map={M["m_full_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            {
              color: "0033ff",
              tooltip: "Close Shutter",
              onClick: () => {
                playSound("shutter_close.wav")
                toggleShutter()
              },
            },
          ]}
        />

        <TimeDigits x={112} y={106} h={14} cells={MAIN_CELLS} />

        {/* playbackAnim: the antenna's light strip flickers only while playing with the pod open. */}
        <Layer x={302} y={34} img={I["m_playback_anim.gif"]} visible={playing} passThrough />
      </Layer>

      {/* mainBackGroup2 (zIndex 20): the closed pod */}
      <Layer z={20} w={406} h={380} visible={visual.group2}>
        <ButtonGroup
          x={199}
          y={55}
          img={I["m_close_no.png"]}
          hover={I["m_close_hov.gif"]}
          down={I["m_close_do.png"]}
          map={M["m_close_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Close", onClick: windowManager.close },
            { color: "0033ff", tooltip: "Minimize", onClick: windowManager.minimize },
          ]}
        />
        <ButtonGroup
          x={199}
          y={278}
          img={I["m_shutter_no.png"]}
          hover={I["m_shutter_hov.gif"]}
          down={I["m_shutter_do.png"]}
          map={M["m_shutter_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            {
              color: "0033ff",
              // Sic: the open button says "Close Shutter" too (locOpenShutter is never used).
              tooltip: "Close Shutter",
              onClick: () => {
                playSound("alienskin_mix03_part07v2.wav")
                toggleShutter()
              },
            },
          ]}
        />
      </Layer>
    </div>
  )
}
