"use client"

// NVIDIA Reactor main window (nvidia.wms <view id="mainView">): one window, several modes.
//
// - Audio: 285x301, fixed. The green glass "reactor" screen crackles with lightning while playing
//   and shows a calm sine wave while paused (m_playback_anim.gif / m_pause_anim.gif, 500 ms fades).
// - Playlist: at least 700x480, resizable. Library list, search, track grid, badge tile.
// - Visualization: at least 285x301, resizable.
// - Video: entered automatically by nvidia.js when a video plays. Music plays here as audio, so
//   `videoItem` is always "false" and this mode can't be reached (see the port notes).
//
// Every geometry below is the .wms layout evaluated against the current view size W x H:
// `jscript:view.width-114` and friends, plus the horizontal/vertical "stretch" anchors.

import { useContext, useEffect, useEffectEvent, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup, type GroupElement } from "@/components/wmp/button-group"
import { DigitCell, seekDigits } from "@/components/wmp/digits"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useAlphaBlends } from "@/components/wmp/motion"
import { Picture } from "@/components/wmp/picture"
import { loadPref, savePref, usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider, WmpSlider } from "@/components/wmp/sliders"
import { useHotkeys, useViewTimer } from "@/components/wmp/timers"
import { StageContext, type WindowApi } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { ModeStrip, ShuffleRepeat } from "./controls"
import { THUMB_SLIDER } from "./extras"
import { PlaylistMode } from "./playlist-mode"
import { VisMode } from "./vis-mode"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

export type Mode = "audio" | "pl" | "vis"
/** The modeAudio / modePl / modeVis preferences, folded into one ("--" = none saved yet). */
type ModePref = Mode | "--"
export type SoundName = keyof typeof assets.sounds
type ImageName = keyof typeof I

/** onLoadMain() saves these when they are still "--": playback animation on, album art off. */
const PREF_DEFAULTS: Record<string, string> = { audioVis: "true", albumArt: "false", seekStatus: "false" }

/** The skin's 2004 NVIDIA link. Still live, so it gets https and a new tab instead of an archive. */
const NVIDIA_URL = "https://www.nvidia.com"

type MainViewProps = {
  win: WindowApi
  mode: Mode
  setMode: (m: Mode) => void
  /** Reports size changes (the compact layout docks the equalizer under the window). */
  onSize: (size: { w: number; h: number }) => void
  /** Audio is unlocked and the intro frames are in: the intro may run. */
  introReady: boolean
  /** Intro frames loaded so far, in order (1..128). */
  framesLoaded: number
  windowManager: SkinProps["windowManager"]
  playSound: (name: SoundName) => void
  eq: { open: boolean; toggle: () => void }
  /** The album window (not in the original): open, and the now-playing text's toggle. */
  album: { open: boolean; toggle: () => void }
}

export function MainView({ win, mode, setMode, onSize, introReady, framesLoaded, windowManager, playSound, eq, album }: MainViewProps) {
  const player = usePlayer()
  const W = win.w
  const H = win.h

  // nvidia.js globals and the preferences its toggles branch on.
  const m = useRef({
    modePref: loadPref(ID, "mode", "--") as ModePref,
    fCount: 1,
    introStatus: false,
    introAnim: true,
    introEnded: false,
  })
  const [albumArt] = usePref(ID, "albumArt", "false")
  const [plVis] = usePref(ID, "plVis", "false")
  const [seekStatus, setSeekStatus] = usePref(ID, "seekStatus", "false")

  /** btnAudioAnim.down (btnPlAudioAnim mirrors it). Stays up until the intro ends. */
  const [animDown, setAnimDown] = useState(false)
  const [anims, alpha] = useAlphaBlends({
    playback: 0,
    pause: 0,
    plPlayback: 0,
    plPause: 0,
  })
  const [intro, setIntro] = useState({ frame: 1, fading: false, gone: false })
  const [timer, setTimer] = useState(500) // mainView timerInterval="500" onTimer="onViewTimer()"
  const [pendingSize, setPendingSize] = useState<{
    w: number
    h: number
    n: number
  } | null>(null)
  const [seekDrag, setSeekDrag] = useState<number | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const stage = useContext(StageContext)
  /** How far the content is pulled up / left so a grown window stays on the desk (see resizeTo). */
  const [shift, setShift] = useState({ x: 0, y: 0 })

  const playing = player.playState === "playing"
  const paused = player.playState === "paused"
  const stopAvailable = playing || paused || player.playState === "buffering"

  const pref = (key: string) => loadPref(ID, key, PREF_DEFAULTS[key] ?? "--")
  const saveMode = (v: ModePref) => {
    m.current.modePref = v
    savePref(ID, "mode", v)
  }

  // ---- window size (setModesMinWidth / autoSizeView) ------------------------------------------

  useEffect(() => onSize({ w: W, h: H }), [W, H, onSize])

  // WMP grows the window from its top-left corner. Playlist mode (700x480) would then hang off
  // the right of the centred desk, close button and all, so the content slides back on-desk
  // (the window's own box stays put, which keeps dragging and resizing unchanged).
  const resizeTo = (w: number, h: number) => {
    const box = rootRef.current?.parentElement?.parentElement
    if (box) {
      const fit = Math.min(1, stage.desk.w / w)
      const x = box.offsetLeft
      const y = box.offsetTop
      setShift({
        x: Math.max(0, Math.min(x, x + w * fit - stage.desk.w)) / fit,
        y: Math.max(0, Math.min(y, y + h * fit - (stage.desk.h - 70))) / fit,
      })
    }
    setPendingSize((p) => ({ w, h, n: (p?.n ?? 0) + 1 }))
  }
  const applySize = useEffectEvent((s: { w: number; h: number }) => win.setSize(s.w, s.h))
  useEffect(() => {
    if (pendingSize) applySize(pendingSize)
  }, [pendingSize])

  /** autoSizeView('mWidth','mHeight'): the last saved size, clamped to the mode's minimum. */
  const autoSizeView = (minW: number, minH: number) => {
    const w = pref("mWidth")
    const h = pref("mHeight")
    resizeTo(Math.max(minW, w !== "--" ? Number(w) : minW), Math.max(minH, h !== "--" ? Number(h) : minH))
  }

  /** setModesMinWidth(): audio snaps to 285x301; the others restore the shared saved size. */
  const setModesMinWidth = (which: "audio" | "vis" | "playlist") => {
    if (which === "audio") return resizeTo(285, 301)
    if (which === "vis") return autoSizeView(285, 301)
    autoSizeView(700, 480)
  }

  // ---- playback animations (showAudioPlaybackVis / showAudioPauseVis / hideAudioVis) ----------

  const showAudioPlaybackVis = () => {
    if (pref("audioVis") !== "true") return
    const mp = m.current.modePref
    if (mp === "audio") {
      if (alpha.get("pause") === 255) {
        alpha.to("pause", 0, 500)
        alpha.set("playback", 255)
      } else if (alpha.get("playback") === 0) {
        alpha.to("playback", 255, 500)
        alpha.set("pause", 0)
      }
    } else if (mp === "pl") {
      if (alpha.get("plPause") === 255) {
        alpha.to("plPause", 0, 500)
        alpha.set("plPlayback", 255)
      } else if (alpha.get("plPlayback") === 0) {
        alpha.to("plPlayback", 255, 500)
        alpha.set("plPause", 0)
      }
    }
  }

  const showAudioPauseVis = () => {
    if (pref("audioVis") !== "true") return
    const mp = m.current.modePref
    if (mp === "audio") {
      if (alpha.get("pause") === 0) alpha.to("pause", 255, 500)
    } else if (mp === "pl") {
      if (alpha.get("plPause") === 0) alpha.to("plPause", 255, 500)
    }
  }

  const hideAudioVis = () => {
    const speed = 200
    const mp = m.current.modePref
    if (mp === "audio") {
      alpha.set("plPause", 0)
      alpha.set("plPlayback", 0)
      if (alpha.get("pause") === 255) {
        alpha.to("pause", 0, speed)
        alpha.set("playback", 0)
      } else if (alpha.get("pause") === 0) {
        alpha.to("playback", 0, speed)
        alpha.set("pause", 0)
      } else {
        alpha.to("pause", 0, speed)
        alpha.set("playback", 0)
      }
    } else if (mp === "pl") {
      alpha.set("playback", 0)
      alpha.set("pause", 0)
      if (alpha.get("plPause") === 255) {
        alpha.to("plPause", 0, speed)
        alpha.set("plPlayback", 0)
      } else if (alpha.get("plPause") === 0) {
        alpha.to("plPlayback", 0, speed)
        alpha.set("plPause", 0)
      } else {
        alpha.to("plPause", 0, speed)
        alpha.set("plPlayback", 0)
      }
    }
  }

  const setAudioVis = () => {
    if (player.playState === "playing") showAudioPlaybackVis()
    else if (player.playState === "paused") showAudioPauseVis()
  }

  /** removeAudioVisuals(): vis mode parks every animation off-screen at alpha 0. */
  const removeAudioVisuals = () => {
    alpha.set("plPause", 0)
    alpha.set("plPlayback", 0)
    alpha.set("playback", 0)
    alpha.set("pause", 0)
  }

  // ---- modes ----------------------------------------------------------------------------------

  /** modeCleanUp(): album art hides with the playlist; leaving vis mode saves the effect (shared here). */
  const modeCleanUp = () => saveMode("--")

  const audioModeToggle = () => {
    // `if videoItem == "true": vidModeToggle()`: never, music plays as audio.
    modeCleanUp()
    saveMode("audio")
    setModesMinWidth("audio")
    setMode("audio")
    if (pref("audioVis") === "true") {
      setAudioVis()
      setAnimDown(true)
    }
  }

  const visModeToggle = () => {
    modeCleanUp()
    saveMode("vis")
    setModesMinWidth("vis")
    setMode("vis")
    removeAudioVisuals()
  }

  const plModeToggle = () => {
    modeCleanUp()
    saveMode("pl")
    setModesMinWidth("playlist")
    setMode("pl")
    if (pref("audioVis") === "true") {
      setAudioVis()
      setAnimDown(true)
    }
    // albumArt / plVis: the tile shows them straight from their preferences.
  }

  /** multiModeToglePl(): the rip sub-mode is cut here, so it always returns to audio mode. */
  const multiModeToglePl = () => audioModeToggle()

  /**
   * multiModeToggleVis(): written for the playlist's ✱ button but never wired up in the
   * shipped skin (btnVis called visModeToggle() directly). Wired up here, as designed: a click
   * toggles a mini visualization in the badge tile, Shift+click opens the full visualization.
   */
  const multiModeToggleVis = (shift: boolean) => {
    if (shift) return visModeToggle()
    if (pref("plVis") === "true") {
      savePref(ID, "plVis", "false")
      return
    }
    savePref(ID, "plVis", "true")
    if (pref("audioVis") === "true") {
      savePref(ID, "audioVis", "false")
      setAnimDown(false)
      hideAudioVis()
    } else if (pref("albumArt") === "true") {
      savePref(ID, "albumArt", "false")
    }
  }

  const toggleAlbumArt = () => {
    if (pref("albumArt") === "true") {
      savePref(ID, "albumArt", "false")
      return
    }
    savePref(ID, "albumArt", "true")
    if (pref("audioVis") === "true") {
      savePref(ID, "audioVis", "false")
      setAnimDown(false)
      hideAudioVis()
    }
    if (pref("plVis") === "true") savePref(ID, "plVis", "false")
  }

  const togglePlaybackAnim = () => {
    if (pref("audioVis") === "true") {
      savePref(ID, "audioVis", "false")
      setAnimDown(false)
      hideAudioVis()
      return
    }
    savePref(ID, "audioVis", "true")
    setAnimDown(true)
    setAudioVis()
    if (pref("albumArt") === "true") savePref(ID, "albumArt", "false")
    if (m.current.modePref === "audio") setModesMinWidth("audio")
    if (pref("plVis") === "true") savePref(ID, "plVis", "false")
  }

  /** openMediaFile('file'): the file dialog becomes the media library (playlist mode + search). */
  const openMediaFile = () => {
    if (mode !== "pl") plModeToggle()
    window.setTimeout(() => searchRef.current?.focus(), 0)
  }

  // ---- player events (onChangeMainPlayerState) ------------------------------------------------

  const onChangeMainPlayerState = useEffectEvent(() => {
    if (player.playState === "paused") showAudioPauseVis()
    if (player.playState === "playing") {
      // checkForVideoPlaying(): ImageSourceWidth is always 0 here.
      if (m.current.modePref === "vis") {
        alpha.set("pause", 0)
        alpha.set("playback", 0)
      }
      showAudioPlaybackVis()
    }
    if (!stopAvailable) hideAudioVis()
  })
  useEffect(() => {
    onChangeMainPlayerState()
  }, [player.playState])

  // ---- intro (onViewTimer) --------------------------------------------------------------------

  const endIntro = () => {
    const s = m.current
    if (s.introEnded) return
    s.introEnded = true
    setIntro((i) => ({ ...i, gone: true }))
    audioModeToggle() // introAnim onEndAlphaBlend="audioModeToggle();"
  }
  const endIntroLate = useEffectEvent(endIntro)
  // Fallback for when the fade's transitionend never arrives (hidden tab).
  useEffect(() => {
    if (!intro.fading) return
    const id = window.setTimeout(endIntroLate, 700)
    return () => window.clearTimeout(id)
  }, [intro.fading])

  const onViewTimer = () => {
    const s = m.current
    if (!s.introStatus && s.introAnim) {
      playSound("intro.wav")
      s.introStatus = true
    }
    if (!s.introAnim) {
      // Post-intro polling (btnEq.down / btnRemote.down from their prefs): derived when rendering.
      setTimer(0)
      return
    }
    s.fCount++
    let t = 50
    let fading = false
    if (s.fCount === 2) t = 500
    else if (s.fCount === 33 || s.fCount === 78 || s.fCount === 94)
      t = 500 // the designer's holds
    else if (s.fCount === 128) {
      fading = true // introAnim.alphaBlendTo(0,500)
      s.introAnim = false
      t = 100
    }
    setIntro((i) => ({ ...i, frame: s.fCount, fading: i.fading || fading }))
    setTimer(t)
  }
  // The intro plays on every load, once the first click has unlocked its sound.
  useViewTimer(introReady ? timer : 0, onViewTimer)

  // ---- hotkeys (onHotKeyPress, all three views) ------------------------------------------------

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
        openMediaFile()
        break
    }
  })

  // ---- metadata (updateMetadata) --------------------------------------------------------------

  // 'playlist' events show "author - name / playlist" without scrolling; 'status' events prefix
  // the status and scroll when too wide. The last event wins, like the script.
  const playlistKey = player.playlist ? `${player.playlist.artist.name}/${player.playlist.album.name}` : ""
  const statusKey = `${player.status}|${player.current?.song.id ?? ""}`
  const [metaEvent, setMetaEvent] = useState({
    p: playlistKey,
    s: statusKey,
    type: "status" as "status" | "playlist",
  })
  if (metaEvent.p !== playlistKey || metaEvent.s !== statusKey) {
    setMetaEvent({
      p: playlistKey,
      s: statusKey,
      type: metaEvent.p !== playlistKey ? "playlist" : "status",
    })
  }
  const cur = player.current
  let metadata = "Waiting for media..."
  let metaScroll = false
  if (cur) {
    const base = `${cur.artist.name} - ${cur.song.title} / ${cur.album.name}`
    if (metaEvent.type === "status" && player.mediaOpen && player.status) {
      metadata = `${player.status} - ${base}`
      metaScroll = true
    } else metadata = base
  }

  // ---- time digits (drawSeekDigits) -----------------------------------------------------------

  const remaining = seekStatus === "true"
  let seconds = seekDrag ?? (stopAvailable ? player.position : 0)
  if (remaining) seconds = Math.max(0, player.duration - seconds)
  seconds = Math.floor(seconds)
  const digits = seekDigits(seconds)
  const timeTip = remaining ? "Click to show elapsed time" : "Click to show remaining time"
  const seekEnabled = player.mediaOpen && player.duration > 0
  const SetTimeShowState = () => setSeekStatus(remaining ? "false" : "true")

  const seekTip = (v: number) => {
    if (!player.mediaOpen || !player.duration) return "Seek"
    return `${formatTime(v)} / ${formatTime(player.duration)}`
  }

  // ---- layout ---------------------------------------------------------------------------------

  const railH = H - 196 // mainModeGlobalLeft / Right height
  const plMode = mode === "pl"
  const metaLeft = plMode ? 220 : 55
  const metaW = plMode ? W - 266 : W - 101
  const eqTip = eq.open ? "Hide Equalizer" : "Show Equalizer"
  const introImg = I[`frames/intro_f${Math.max(1, Math.min(intro.frame, framesLoaded))}.jpg` as ImageName]

  const eqElement: GroupElement = {
    color: "0099ff",
    down: eq.open,
    tooltip: eqTip,
    onClick: () => {
      playSound("win.wav")
      eq.toggle()
    },
  }
  const openElement: GroupElement = {
    color: "0000ff",
    tooltip: "Open Media File",
    onClick: () => {
      playSound("button.wav")
      openMediaFile()
    },
  }

  return (
    <div ref={rootRef} style={{ position: "relative", left: -shift.x, top: -shift.y, width: W, height: H }}>
      {/* Chassis: eight slices around a black "background filter". */}
      <Layer z={5} img={I["m_top_left.png"]} shaped />
      <Layer y={139} z={4} w={176} h={Math.max(0, H - 277)} img={I["m_left_tile.png"]} tiled />
      <Layer y={H - 138} z={5} img={I["m_bot_left.png"]} shaped />
      <Layer x={149} y={H - 138} z={4} w={Math.max(0, W - 258)} h={138} img={I["m_bot_tile.png"]} tiled />
      <Layer x={W - 109} y={H - 138} z={5} img={I["m_bot_right.png"]} shaped />
      <Layer x={W - 109} y={139} z={4} w={109} h={Math.max(0, H - 277)} img={I["m_right_tile.png"]} tiled />
      <Layer x={W - 114} z={5} img={I["m_top_right.png"]} shaped />
      <Layer x={114} z={4} w={Math.max(0, W - 228)} h={139} img={I["m_top_tile.png"]} tiled />
      <Layer x={44} y={84} z={3} w={W - 88} h={H - 170} style={{ background: "#000", pointerEvents: "auto" }} />

      {/* mainModeGlobalTop */}
      <Layer z={22} w={W} h={35}>
        <ImageButton
          x={28}
          y={3}
          img={I["m_logo_no.png"]}
          hover={I["m_logo_hov.gif"]}
          down={I["m_logo_do.png"]}
          tooltip="Visit the NVDIA homepage"
          onClick={() => openExternal(NVIDIA_URL)}
        />
        <Layer x={77} y={11} z={2} img={I["m_nvidia_text.png"]} />
        <ButtonGroup
          x={W - 107}
          img={I["m_top_no.png"]}
          hover={I["m_top_hov.gif"]}
          down={I["m_top_do.png"]}
          map={M["m_top_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Return To Full Mode",
              onClick: windowManager.openSkinChooser,
            },
            {
              color: "0033ff",
              tooltip: "Minimize",
              onClick: windowManager.minimize,
            },
            { color: "0066ff", tooltip: "Close", onClick: windowManager.close },
          ]}
        />
      </Layer>

      {/* mainModeGlobalLeft: rewind, vertical seek, fast forward */}
      <Layer x={25} y={98} z={20} w={18} h={railH}>
        <ImageButton
          img={I["m_frev_no.png"]}
          hover={I["m_frev_hov.gif"]}
          down={I["m_frev_do.png"]}
          tooltip="Rewind"
          onClick={() => {
            playSound("button.wav")
            player.seek(player.position > 10 ? player.position - 10 : 0) // onRewind()
          }}
        />
        <WmpSlider
          {...THUMB_SLIDER}
          y={15}
          w={18}
          h={railH - 29}
          direction="vertical"
          thumb={I["m_thumb_no.png"]}
          thumbHover={I["m_thumb_hov.png"]}
          thumbDown={I["m_thumb_do.png"]}
          thumbDisabled={I["m_thumb_dis.png"]}
          borderSize={11}
          min={0}
          max={player.duration || 1}
          value={stopAvailable ? player.position : 0}
          enabled={seekEnabled}
          tooltip={seekTip}
          onChange={setSeekDrag}
          onCommit={(v) => {
            setSeekDrag(null)
            player.seek(v)
          }}
          onKeyDown={
            seekEnabled
              ? (e) => {
                  // onSeekKeyPress(): Left/Down -10 s, Right/Up +10 s.
                  if (!player.mediaOpen) return
                  if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(player.position > 10 ? player.position - 10 : 0)
                  if (e.key === "ArrowRight" || e.key === "ArrowUp")
                    player.seek(player.position < player.duration ? player.position + 10 : player.duration)
                }
              : undefined
          }
        />
        <ImageButton
          y={railH - 14}
          img={I["m_ffwd_no.png"]}
          hover={I["m_ffwd_hov.gif"]}
          down={I["m_ffwd_do.png"]}
          tooltip="Fast Forward"
          onClick={() => {
            playSound("button.wav")
            if (player.position < player.duration) player.seek(Math.min(player.duration, player.position + 10)) // onFastFwd()
          }}
        />
      </Layer>

      {/* ######## audio mode */}
      <Layer z={20} w={W} h={H} visible={mode === "audio"}>
        <ButtonGroup
          x={49}
          y={84}
          img={I["m_set_no.png"]}
          hover={I["m_set_hov.gif"]}
          down={I["m_set_do.png"]}
          hoverDown={I["m_set_hov.gif"]}
          map={M["m_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              down: animDown,
              tooltip: animDown ? "Hide Playback Animation" : "Show Playback Animation",
              onClick: () => {
                playSound("button.wav")
                togglePlaybackAnim()
              },
            },
          ]}
        />
        <ShuffleRepeat x={76} y={84} playSound={playSound} />
        <ModeStrip
          x={W - 114}
          y={84}
          elements={[
            openElement,
            {
              color: "0033ff",
              tooltip: "Show Visualizations",
              onClick: () => {
                playSound("win.wav")
                visModeToggle()
              },
            },
            {
              color: "0066ff",
              tooltip: "Show Playlist",
              onClick: () => {
                playSound("win.wav")
                plModeToggle()
              },
            },
            eqElement,
          ]}
        />

        {/* The green glass screen, nine slices. */}
        <Layer x={163} y={145} z={21} w={W - 227} h={H - 274} img={I["s_mid_tile.png"]} tiled />
        <Layer x={44} y={106} z={22} img={I["s_top_left.png"]} />
        <Layer x={44} y={157} z={21} w={149} h={H - 300} img={I["s_left_tile.png"]} tiled />
        <Layer x={44} y={H - 143} z={22} img={I["s_bot_left.png"]} />
        <Layer x={193} y={H - 143} z={21} w={W - 281} h={57} img={I["s_bot_tile.png"]} tiled />
        <Layer x={W - 88} y={H - 143} z={22} img={I["s_bot_right.png"]} />
        <Layer x={W - 88} y={157} z={21} w={44} h={H - 300} img={I["s_right_tile.png"]} tiled />
        <Layer x={W - 88} y={106} z={22} img={I["s_top_right.png"]} />
        <Layer x={193} y={106} z={21} w={W - 281} h={51} img={I["s_top_tile.png"]} tiled />

        {/* playbackAnim (lightning) and pauseAnim (sine wave) */}
        <Layer x={44} y={106} z={44} w={197} h={87} opacity={anims.playback.a / 255} fadeMs={anims.playback.ms}>
          <Picture
            img={I["m_playback_anim.gif"]}
            playing={mode === "audio" && (anims.playback.a > 0 || anims.playback.ms > 0)}
          />
        </Layer>
        <Layer x={44} y={106} z={45} w={197} h={87} opacity={anims.pause.a / 255} fadeMs={anims.pause.ms}>
          <Picture img={I["m_pause_anim.gif"]} playing={mode === "audio" && (anims.pause.a > 0 || anims.pause.ms > 0)} />
        </Layer>
      </Layer>

      {/* ######## playlist mode */}
      <PlaylistMode
        W={W}
        H={H}
        visible={mode === "pl"}
        playSound={playSound}
        searchRef={searchRef}
        animDown={animDown}
        albumArt={albumArt === "true"}
        plVis={plVis === "true"}
        anims={{ playback: anims.plPlayback, pause: anims.plPause }}
        eqElement={eqElement}
        openElement={openElement}
        actions={{
          togglePlaybackAnim,
          toggleAlbumArt,
          audioModeToggle,
          multiModeToglePl,
          multiModeToggleVis,
        }}
      />

      {/* ######## visualization mode */}
      <VisMode
        W={W}
        H={H}
        visible={mode === "vis"}
        playSound={playSound}
        modeElements={[
          openElement,
          {
            color: "0033ff",
            down: true,
            tooltip: "Hide Visualizations",
            onClick: () => {
              playSound("win.wav")
              audioModeToggle()
            },
          },
          {
            color: "0066ff",
            tooltip: "Show Playlist",
            onClick: () => {
              playSound("win.wav")
              plModeToggle()
            },
          },
          eqElement,
        ]}
        audioModeToggle={audioModeToggle}
      />

      {/* mainModeGlobalRight: the "max volume" readout, vertical volume, mute */}
      <Layer x={W - 43} y={98} z={20} w={18} h={railH}>
        {/*
          volume2: a customSlider whose position map (volume_map.png) is solid white, so any
          click or drag on the tiny readout sends the volume straight to 100 and unmutes. Its
          strip runs "99" (top) to "00" (bottom) while WMP maps the first frame to the minimum,
          so the readout shows 99 - volume. Both kept as shipped.
        */}
        <CustomSlider
          layout="vertical"
          frameFollows="value"
          cursor="default"
          tabStop={false}
          img={I["volume.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          tooltip="Volume"
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
        />
        <WmpSlider
          {...THUMB_SLIDER}
          y={15}
          w={18}
          h={railH - 29}
          direction="vertical"
          thumb={I["m_thumb_no.png"]}
          thumbHover={I["m_thumb_hov.png"]}
          thumbDown={I["m_thumb_do.png"]}
          thumbDisabled={I["m_thumb_dis.png"]}
          borderSize={11}
          min={0}
          max={100}
          value={player.volume}
          tooltip="Volume"
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
          onKeyDown={(e) => {
            // onVolKeyPress(): Right/Up +5, Left/Down -5, and any key unmutes.
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(player.volume < 95 ? player.volume + 5 : 100)
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(player.volume > 5 ? player.volume - 5 : 0)
            player.setMute(false)
          }}
        />
        <ImageButton
          y={railH - 14}
          img={I["m_mute_no.png"]}
          hover={I["m_mute_hov.gif"]}
          down={I["m_mute_do.png"]}
          isDown={player.mute}
          tooltip="Mute"
          downTooltip="Sound"
          onClick={() => player.setMute(!player.mute)}
        />
      </Layer>

      {/* mainModeMetadata: scrolling now-playing text and the LCD time */}
      <Layer x={metaLeft} y={H - 106} z={20} w={metaW} h={25}>
        <SkinText
          y={3}
          w={Math.max(0, metaW - 85)}
          h={30}
          value={metadata}
          font="Tahoma"
          sizePt={7}
          bold
          color="#9DE24F"
          scrolling={metaScroll}
          scrollDelay={80}
          scrollAmount={2}
          tooltip={album.open ? "Hide Album Info" : "Show Album Info"}
          onClick={album.toggle}
        />
        <Layer x={metaW - 80} y={3} z={30} w={71} h={11}>
          <Layer x={33} w={6} h={11} img={I["time_sign.png"]} style={{ cursor: "default" }} />
          <div
            onClick={SetTimeShowState}
            style={{
              position: "absolute",
              left: 33,
              width: 6,
              height: 11,
              pointerEvents: "auto",
            }}
          />
          {digits.map((d, i) => (
            <DigitCell
              key={i}
              x={[0, 17, 39, 56][i]}
              w={15}
              h={11}
              img={I[`time_${i + 1}.png` as ImageName]}
              digit={d}
              tooltip={timeTip}
              onClick={SetTimeShowState}
            />
          ))}
        </Layer>
      </Layer>

      {/* mainModeGlobalBottom: transport */}
      <Layer x={21} y={H - 36} z={20} w={130} h={36}>
        <ButtonGroup
          img={I["m_prev_no.png"]}
          hover={I["m_prev_hov.gif"]}
          down={I["m_prev_do.png"]}
          disabledImg={I["m_prev_dis.png"]}
          map={M["m_prev_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Previous",
              enabled: !!player.playlist,
              onClick: () => {
                playSound("button.wav")
                player.previous()
              },
            },
            {
              color: "0033ff",
              tooltip: "Stop",
              enabled: stopAvailable,
              onClick: () => {
                playSound("button.wav")
                player.stop()
              },
            },
          ]}
        />
        <ButtonGroup
          x={63}
          img={I["m_next_no.png"]}
          hover={I["m_next_hov.gif"]}
          down={I["m_next_do.png"]}
          disabledImg={I["m_next_dis.png"]}
          map={M["m_next_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Play",
              enabled: !playing,
              onClick: () => {
                playSound("button.wav")
                player.play()
              },
            },
            {
              color: "0033ff",
              tooltip: "Next",
              enabled: !!player.playlist,
              onClick: () => {
                playSound("button.wav")
                player.next()
              },
            },
          ]}
        />
        <ImageButton
          x={63}
          z={2}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.gif"]}
          down={I["m_pause_do.png"]}
          visible={playing}
          tooltip="Pause"
          onClick={() => {
            playSound("button.wav")
            player.pause()
          }}
        />
      </Layer>

      {/* mainResize: only outside audio mode. Mouse-down drags, then saves mWidth / mHeight. */}
      <Layer x={W - 59} y={H - 36} z={25} visible={mode !== "audio"}>
        <ResizeGrip win={win} />
      </Layer>

      {/* introAnim: 128 JPG frames over everything, passThrough, so the controls work beneath it. */}
      <Layer
        x={17}
        y={2}
        z={50}
        img={introImg}
        passThrough
        visible={!intro.gone}
        opacity={intro.fading ? 0 : 1}
        fadeMs={500}
        onEndFade={endIntro}
      />
    </div>
  )
}

/** The m_resize.png grip: view.size('bottomright'), then saveViewSize('mWidth','mHeight'). */
function ResizeGrip({ win }: { win: WindowApi }) {
  const size = useRef({ w: win.w, h: win.h })
  useEffect(() => {
    size.current = { w: win.w, h: win.h }
  })
  return (
    <div
      role="button"
      title="Resize"
      tabIndex={0}
      className="wmp-focus"
      onPointerDown={(e) => {
        win.startResize(e)
        window.addEventListener(
          "pointerup",
          () =>
            window.setTimeout(() => {
              savePref(ID, "mWidth", String(size.current.w))
              savePref(ID, "mHeight", String(size.current.h))
            }, 50),
          { once: true },
        )
      }}
      onKeyDown={(e) => {
        // onViewResize(): arrow keys resize by 20 px (not saved, as in the original).
        if (e.key === "ArrowLeft") win.resizeBy(-20, 0)
        if (e.key === "ArrowUp") win.resizeBy(0, -20)
        if (e.key === "ArrowRight") win.resizeBy(20, 0)
        if (e.key === "ArrowDown") win.resizeBy(0, 20)
      }}
      style={{
        position: "absolute",
        width: I["m_resize.png"].w,
        height: I["m_resize.png"].h,
        cursor: "nwse-resize",
        pointerEvents: "auto",
        touchAction: "none",
      }}
    >
      <Picture img={I["m_resize.png"]} shaped />
    </div>
  )
}
