"use client"

// NASCARPC main window (nascar.wms <view id="mainView">, 354x302, resizable): a race-car
// dashboard whose screen switches between the audio display, a visualizer and a media-library
// console, with a 45-frame race-day intro and a steel shutter.

import { useEffect, useRef, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { DigitCell, seekDigits } from "@/components/wmp/digits"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { blend, fadeStyle, type Blend } from "@/components/wmp/motion"
import { Picture, useImagesReady } from "@/components/wmp/picture"
import { loadPref, savePref, usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider, Slider } from "@/components/wmp/sliders"
import { useHotkeys, useViewTimer } from "@/components/wmp/timers"
import type { SkinImage, StaticImage } from "@/components/wmp/types"
import { useVisPreset } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { PlScreen, VisScreen } from "./screens"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const P = assets.positions
const ID = assets.id

type SoundName = keyof typeof assets.sounds
type ImageName = keyof typeof I
export type Mode = "audio" | "vis" | "pl"

/** setModesMinWidth(): the window's minimum per mode (audio is also forced to it). */
export const MODE_MIN: Record<Mode, { w: number; h: number }> = {
  audio: { w: 354, h: 302 },
  vis: { w: 354, h: 302 },
  pl: { w: 664, h: 492 },
}

/** The intro and shutter frames, preloaded while the page waits for its first click. */
const SEQUENCE: Record<string, SkinImage> = Object.fromEntries(
  Object.entries(I).filter(([name]) => name.startsWith("frames/") || name.startsWith("shutter/")),
)

/** Dead 2005 link, sent to the Internet Archive. */
const NASCARPC = "https://web.archive.org/web/2005/http://www.cisnetpc.com/nascarpc.html"

type Visual = {
  /** animBack: frames/N, or null once cleared. */
  anim: number | null
  animAlpha: Blend
  /** shutterBack: shutter/N, or null. */
  shutter: number | null
  /** mainBackGroup1 / mainBackGroup2 (and the logo, bound to them). */
  groups: boolean
  /** seekSub */
  seek: boolean
  /** shutterSub: the "Open Shutter" tab. */
  tab: boolean
  tabAlpha: Blend
}

const INITIAL: Visual = {
  anim: 1,
  animAlpha: blend(255),
  shutter: null,
  groups: false,
  seek: false,
  tab: false,
  tabAlpha: blend(0),
}

type MainViewProps = {
  win: WindowApi
  mode: Mode
  setMode: (mode: Mode) => void
  windowManager: SkinProps["windowManager"]
  powered: boolean
  /** checkSoundPref(): plays only while the skin's soundFX preference is on. */
  playSound: (name: SoundName) => void
  soundFx: boolean
  eqOpen: boolean
  toggleEq: () => void
  /** The album window (not in the original): open, and the metadata line's toggle. */
  albumOpen: boolean
  toggleAlbum: () => void
}

export function MainView({ win, mode, setMode, windowManager, powered, playSound, soundFx, eqOpen, toggleEq, albumOpen, toggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  const { w: W, h: H } = win
  const framesReady = useImagesReady(SEQUENCE)

  // ----- intro + shutter (nascar.js toggleShutter, js:10-114) ----------------------------------
  const [visual, setVisual] = useState<Visual>(INITIAL)
  const [timer, setTimer] = useState(200) // mainView timerInterval="200" onTimer="toggleShutter()"
  const machine = useRef({ frameCount: 0, introStatus: false, shutterStatus: false, timer: 200, visual: INITIAL })
  const live = useRef({ playing: false, opening: false })
  useEffect(() => {
    live.current = { playing: player.playState === "playing", opening: player.playState === "buffering" }
  })

  const commit = (v: Visual, interval: number) => {
    machine.current.visual = v
    machine.current.timer = interval
    setVisual(v)
    setTimer(interval)
  }

  const toggleShutter = () => {
    const m = machine.current
    const v = { ...m.visual }
    const soundsOff = loadPref(ID, "soundFX", "true") === "false"
    // playState 3 (playing) or openState 12 (media opening)
    const busy = live.current.playing || live.current.opening
    let t = m.timer
    if (!m.introStatus) {
      if (m.frameCount === 0 && soundsOff) {
        // Skin sounds off: no intro at all (the EQ button says "...and Intro Animation").
        m.frameCount = 45
        v.anim = null
        return commit(v, t)
      } else if (m.frameCount === 45 || busy) {
        // Playback starting during the intro skips the rest of it, without the fade.
        if (busy || soundsOff) v.anim = null
        else v.animAlpha = blend(0, 800)
        t = 0
        m.introStatus = !m.introStatus
        v.groups = true
        v.seek = true
        m.frameCount = 14
        return commit(v, t)
      }

      m.frameCount++
      v.anim = m.frameCount
      t = 100
      if (m.frameCount === 1) {
        t = 1500
        playSound("intro_in.wav")
      } else if (m.frameCount === 13) {
        t = 3000
      } else if (m.frameCount === 14) {
        playSound("shutter.wav")
      } else if (m.frameCount === 26) {
        t = 1000
        playSound("intro_out.wav")
      }
      return commit(v, t)
    }

    v.groups = false
    v.seek = false
    v.tab = false
    if (!m.shutterStatus) {
      m.frameCount--
      v.shutter = m.frameCount
      t = 50
      if (m.frameCount === 1) {
        t = 0
        m.shutterStatus = !m.shutterStatus
        v.tab = true
        v.tabAlpha = blend(255, 500)
      }
    } else {
      m.frameCount++
      v.shutter = m.frameCount
      t = 50
      if (m.frameCount === 14) {
        // (after naming shutter/14.png, which doesn't exist)
        v.shutter = null
        t = 0
        m.shutterStatus = !m.shutterStatus
        v.groups = true
        v.seek = true
        v.tabAlpha = blend(0)
      }
    }
    commit(v, t)
  }

  // The intro waits for the first click (its sounds would be blocked) and for its frames.
  // With skin sounds off there is nothing to wait for: the intro is skipped anyway.
  useViewTimer(!soundFx || (powered && framesReady) ? timer : 0, toggleShutter)

  // ----- modes (setMusicMode / setVisMode / setPlMode / setModesMinWidth, js:239-378) ---------
  const [ripMode, setRipMode] = useState(false)
  const [albumArtPref, setAlbumArtPref] = usePref(ID, "albumArt", "false")
  const albumArt = albumArtPref === "true"
  const [visName, setVisName] = useState<Blend>(blend(0))

  const setMusicMode = () => {
    if (mode === "audio") return
    if (ripMode) setRipMode(false) // loadCopyPlaylist() back to the library
    setMode("audio")
  }
  const setVisMode = () => (mode !== "vis" ? setMode("vis") : setMusicMode())
  const setPlMode = () => (mode !== "pl" ? setMode("pl") : setMusicMode())

  // Resize on mode change: audio snaps to 354x302; vis and playlist use the shared saved size
  // (mWidth/mHeight, "player size will be global"), never below their minimum.
  const winRef = useRef(win)
  useEffect(() => {
    winRef.current = win
  })
  useEffect(() => {
    const min = MODE_MIN[mode]
    if (mode === "audio") return winRef.current.setSize(min.w, min.h)
    const w = Number(loadPref(ID, "mWidth", "0")) || 0
    const h = Number(loadPref(ID, "mHeight", "0")) || 0
    winRef.current.setSize(Math.max(min.w, w), Math.max(min.h, h))
  }, [mode])

  /** saveViewSize('mWidth','mHeight'), once the grip lets go. */
  const saveSizeSoon = () =>
    window.setTimeout(() => {
      savePref(ID, "mWidth", String(winRef.current.w))
      savePref(ID, "mHeight", String(winRef.current.h))
    }, 0)

  // ----- clocks (drawSeekDigits / drawSeekDigits2 / SetTimeShowState, js:556-635) -------------
  const [seekStatus, setSeekStatus] = usePref(ID, "seekStatus", "false")
  const remaining = seekStatus === "true"
  const toggleTime = () => setSeekStatus(remaining ? "false" : "true")
  const timeTip = remaining ? "Click to show elapsed time" : "Click to show remaining time"
  const [seekDrag, setSeekDrag] = useState<number | null>(null)
  const [seekTip, setSeekTip] = useState("Seek")
  const [volTip, setVolTip] = useState("Volume")
  const seekValue = seekDrag ?? player.position
  const [d1, d2, d3, d4] = seekDigits(Math.max(0, Math.floor(remaining ? player.duration - seekValue : seekValue)))

  // onHotKeyPress() (js:953-982): Winamp keys. L calls openMediaFile() without 'file', so it
  // does nothing in the original either.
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
    }
  })

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const artist = player.current?.artist.name ?? ""
  const listName = player.playlist?.album.name ?? ""
  // updateMetadata(): "<status> - <author> - <name> / <playlist>" once open, else without status.
  const metadata = player.current
    ? player.mediaOpen
      ? `${player.status}${artist ? ` - ${artist}` : ""} - ${player.current.song.title} / ${listName}`
      : `${artist ? `${artist} - ` : ""}${player.current.song.title} / ${listName}`
    : ""
  const click = (fn: () => void, sound: SoundName = "button.wav") => () => {
    playSound(sound)
    fn()
  }
  const icon = (name: string, hoverGif = `${name}_hov.gif`) => ({
    img: I[`${name}_no.png` as ImageName],
    hover: I[hoverGif as ImageName],
    down: I[`${name}_do.png` as ImageName],
  })

  const audio = mode === "audio"
  const metaW = W - 59

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {/* The dashboard: corners, stretching rails and the screen's glass edges */}
      <Layer x={28} y={77} z={2} w={W - 56} h={H - 180} style={{ background: "#000" }} />
      <Layer y={54} z={3} w={20} h={H - 110} img={I["m_left_tile2.png"]} tiled />
      <Layer x={W - 20} y={54} z={3} w={20} h={H - 110} img={I["m_right_tile2.png"]} tiled />
      <Layer y={147} z={4} w={174} h={H - 277} img={I["m_left_tile.png"]} tiled />
      <Layer x={174} y={H - 130} z={4} w={W - 348} h={128} img={I["m_bot_tile.png"]} tiled />
      <Layer x={W - 174} y={147} z={4} w={174} h={H - 277} img={I["m_right_tile.png"]} tiled />
      <Layer x={174} z={4} w={W - 348} h={172} img={I["m_top_tile.png"]} tiled />
      <Layer z={5} img={I["m_top_left.png"]} shaped />
      <Layer y={H - 130} z={5} img={I["m_bot_left.png"]} shaped />
      <Layer x={W - 174} y={H - 130} z={5} img={I["m_bot_right.png"]} shaped />
      <Layer x={W - 174} z={5} img={I["m_top_right.png"]} shaped />
      <Layer x={28} y={59} z={20} img={I["g_top_left.png"]} passThrough />
      <Layer x={28} y={143} z={20} w={22} h={Math.max(0, H - 298)} img={I["g_left_tile.png"]} tiled passThrough />
      <Layer x={28} y={H - 155} z={20} img={I["g_bot_left.png"]} passThrough />
      <Layer x={W - 50} y={59} z={20} img={I["g_top_right.png"]} passThrough />
      <Layer x={W - 50} y={143} z={20} w={23} h={Math.max(0, H - 298)} img={I["g_right_tile.png"]} tiled passThrough />
      <Layer x={W - 50} y={H - 155} z={20} img={I["g_bot_right.png"]} passThrough />

      {/* Top buttons: always visible */}
      <Layer x={(W - 168) / 2} z={10} img={I["m_top_center.png"]}>
        <ImageButton x={30} y={1} {...icon("m_min", "m_min_hov.png")} tooltip="Minimize" onClick={windowManager.minimize} />
        <ImageButton x={62} y={1} {...icon("m_full", "m_full_hov.png")} tooltip="Return To Full Mode" onClick={windowManager.openSkinChooser} />
        <ImageButton x={110} y={1} {...icon("m_close", "m_close_hov.png")} tooltip="Close" onClick={windowManager.close} />
      </Layer>

      {/* mainBackGroup1: shuffle, repeat, info, then the current mode's two slots */}
      <Layer x={59} y={61} z={10} w={150} h={16} visible={visual.groups}>
        <ImageButton
          {...icon("m_shuff")}
          isDown={player.shuffle}
          tooltip="Turn Shuffle On"
          downTooltip="Turn Shuffle Off"
          onClick={click(() => player.setShuffle(!player.shuffle))}
        />
        <ImageButton
          x={21}
          {...icon("m_rep")}
          isDown={player.repeat}
          tooltip="Turn Repeat On"
          downTooltip="Turn Repeat Off"
          onClick={click(() => player.setRepeat(!player.repeat))}
        />
        <ImageButton
          x={42}
          {...icon("m_info")}
          tooltip="Learn More About NASCARPC"
          onClick={click(() => openExternal(NASCARPC))}
        />
        {audio && (
          <ImageButton
            x={62}
            {...icon("m_shutter")}
            tooltip="Close Shutter"
            onClick={() => {
              playSound("shutter.wav")
              toggleShutter()
            }}
          />
        )}
        {mode === "vis" &&
          (["vis_prev", "vis_next"] as const).map((name, i) => (
            <ImageButton
              key={name}
              x={62 + i * 22}
              {...icon(name)}
              tooltip={i ? "Next Visualization" : "Previous Visualization"}
              onHover={() => setVisName(blend(255, 200))}
              onLeave={() => setVisName(blend(0, 500))}
              onClick={click(() => {
                if (i) vis.next()
                else vis.previous()
                setVisName(blend(255, 200))
              })}
            />
          ))}
        {mode === "pl" && (
          <>
            <ImageButton
              x={62}
              img={I["m_album_no.png"]}
              hover={I["pl_album_hov.gif"]}
              down={I["m_album_do.png"]}
              isDown={albumArt}
              tooltip="Show Album Art"
              downTooltip="Hide Album Art"
              onClick={click(() => setAlbumArtPref(albumArt ? "false" : "true"))}
            />
            <ImageButton
              x={84}
              {...icon("pl_rip")}
              isDown={ripMode}
              tooltip="Rip Audio CD"
              downTooltip="Show Playlist"
              onClick={click(() => setRipMode(!ripMode))}
            />
          </>
        )}
      </Layer>

      {/* mainBackGroup2: audio mode, open, vis, playlist, EQ */}
      <Layer x={W - 163} y={61} z={10} w={105} h={16} visible={visual.groups}>
        <ImageButton {...icon("m_music")} visible={!audio} tooltip="Show Audio Mode" onClick={click(setMusicMode, "window.wav")} />
        {/* Open: there is no file dialog, so it opens the library (playlist mode). */}
        <ImageButton
          x={23}
          {...icon("m_open")}
          tooltip="Open Media File"
          onClick={click(() => mode !== "pl" && setMode("pl"))}
        />
        <ImageButton
          x={45}
          {...icon("m_vis")}
          isDown={mode === "vis"}
          tooltip="Show Visualizations"
          downTooltip="Hide Visualizations"
          onClick={click(setVisMode, "window.wav")}
        />
        <ImageButton
          x={68}
          {...icon("m_pl")}
          isDown={mode === "pl"}
          tooltip="Show Playlist"
          downTooltip="Hide Playlist"
          onClick={click(setPlMode, "window.wav")}
        />
        <ImageButton
          x={89}
          {...icon("m_eq")}
          tooltip={eqOpen ? "Hide Equalizer" : "Show Equalizer"}
          onClick={click(toggleEq, "window.wav")}
        />
      </Layer>

      {/* mainSub: the audio screen with the logo and the big clock */}
      {audio && (
        <Layer x={28} y={77} z={10} img={I["m_back_static.png"]}>
          <ImageButton
            x={44}
            y={4}
            img={I["m_logo_no.png"]}
            hover={I["m_logo_hov.png"]}
            down={I["m_logo_no.png"]}
            visible={visual.groups}
            tooltip="Learn More About NASCARPC"
            onClick={click(() => openExternal(NASCARPC))}
          />
          <Digits
            x={76}
            y={71}
            z={22}
            onToggle={toggleTime}
            cells={[
              { left: 69, w: 19, h: 30, img: I["time_colon_1.png"] },
              ...(remaining ? [{ left: 0, top: 11, w: 16, h: 11, img: I["time_dash_1.png"] }] : []),
              { left: 18, w: 33, h: 30, img: I["time_1.png"], digit: d1, tooltip: timeTip },
              { left: 44, w: 33, h: 30, img: I["time_1.png"], digit: d2, tooltip: timeTip },
              { left: 82, w: 33, h: 30, img: I["time_1.png"], digit: d3, tooltip: timeTip },
              { left: 108, w: 33, h: 30, img: I["time_1.png"], digit: d4, tooltip: timeTip },
            ]}
          />
        </Layer>
      )}

      {mode === "vis" && (
        <Layer x={28} y={77} z={10} w={W - 56} h={H - 180}>
          <VisScreen w={W - 56} h={H - 180} name={visName} />
        </Layer>
      )}
      {mode === "pl" && (
        <Layer x={27} y={77} z={30} w={W - 54} h={H - 180}>
          <PlScreen w={W - 54} h={H - 180} viewW={W} ripMode={ripMode} albumArt={albumArt} playSound={playSound} />
        </Layer>
      )}

      {/* metaSub: scrolling metadata, plus the small clock outside audio mode */}
      <Layer x={30} y={H - 103} z={10} w={metaW} h={18}>
        <SkinText
          x={10}
          y={3}
          w={audio ? metaW - 20 : metaW - 110}
          value={metadata}
          font="Tahoma"
          sizePt={7}
          bold
          color="#ffffff"
          scrolling={player.mediaOpen}
          scrollDelay={80}
          scrollAmount={2}
          tooltip={albumOpen ? "Hide Album Info" : "Show Album Info"}
          onClick={toggleAlbum}
        />
        {!audio && (
          <Layer x={metaW - 95} z={22} img={I["m_time_base.png"]}>
            <Digits
              x={0}
              y={1}
              onToggle={toggleTime}
              cells={[
                { left: 49, w: 10, h: 16, img: I["time_colon_2.png"] },
                ...(remaining ? [{ left: 10, w: 10, h: 16, img: I["time_dash_2.png"] }] : []),
                { left: 21, w: 17, h: 16, img: I["time_2.png"], digit: d1, tooltip: timeTip },
                { left: 35, w: 17, h: 16, img: I["time_2.png"], digit: d2, tooltip: timeTip },
                { left: 55, w: 17, h: 16, img: I["time_2.png"], digit: d3, tooltip: timeTip },
                { left: 69, w: 17, h: 16, img: I["time_2.png"], digit: d4, tooltip: timeTip },
              ]}
            />
          </Layer>
        )}
      </Layer>

      {/* seekSub */}
      <Layer x={74} y={H - 79} z={20} w={W - 147} h={21} visible={visual.seek}>
        <Slider
          w={W - 147}
          h={21}
          thumb={I["seek_thumb.png"]}
          thumbHover={I["seek_thumb_hov.png"]}
          borderSize={19}
          min={0}
          max={player.duration || 1}
          value={player.position}
          enabled={player.mediaOpen && player.duration > 0}
          tooltip={seekTip}
          onChange={(v) => {
            setSeekDrag(v)
            setSeekTip(`${seekString(v)} / ${seekString(player.duration)}`)
          }}
          onCommit={(v) => {
            player.seek(v)
            setSeekDrag(null)
            setSeekTip("Seek")
          }}
          onKeyDown={(e) => {
            // onSeekKeyPress(): ±10 s while media is open.
            if (!player.mediaOpen || !player.duration) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(Math.max(0, player.position - 10))
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.seek(Math.min(player.duration, player.position + 10))
          }}
        />
      </Layer>

      {/* Transport hub with the VOL gauge: always visible */}
      <Layer x={(W - 204) / 2} y={H - 58} z={10} img={I["m_bot_center.png"]} shaped>
        <ImageButton x={5} y={8} {...icon("m_prev", "m_prev_hov.png")} disabledImg={I["m_prev_dis.png"]} enabled={!!player.playlist} tooltip="Previous" onClick={click(player.previous)} />
        <ImageButton x={33} y={8} {...icon("m_play", "m_play_hov.png")} disabledImg={I["m_play_dis.png"]} enabled={!playing} tooltip="Play" onClick={click(player.play)} />
        <ImageButton x={33} y={8} {...icon("m_pause", "m_pause_hov.png")} visible={playing} tooltip="Pause" onClick={click(player.pause)} />
        <ImageButton x={151} y={8} {...icon("m_stop", "m_stop_hov.png")} disabledImg={I["m_stop_dis.png"]} enabled={stopAvailable} tooltip="Stop" onClick={click(player.stop)} />
        <ImageButton x={179} y={8} {...icon("m_next", "m_next_hov.png")} disabledImg={I["m_next_dis.png"]} enabled={!!player.playlist} tooltip="Next" onClick={click(player.next)} />
        <CustomSlider
          x={62}
          y={7}
          z={2}
          img={I["volume.png"]}
          hoverImg={I["volume_hov.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          tooltip={volTip}
          onChange={(v) => {
            player.setVolume(v)
            setVolTip(String(Math.round(v)))
            player.setMute(false)
          }}
          onCommit={() => setVolTip("Volume")}
          onKeyDown={(e) => {
            // onVolKeyPress(): Right/Up +5, Left/Down -5, always unmute.
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(Math.min(100, player.volume + 5))
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(Math.max(0, player.volume - 5))
            if (e.key.startsWith("Arrow")) player.setMute(false)
          }}
        />
        <ImageButton
          x={147}
          y={41}
          {...icon("m_mute", "m_mute_hov.png")}
          isDown={player.mute}
          tooltip="Mute"
          downTooltip="Sound"
          onClick={() => player.setMute(!player.mute)}
        />
      </Layer>

      {/* mainResize: vis and playlist modes only */}
      {!audio && (
        <>
          <Layer x={W - 42} y={H - 41} z={25} img={I["m_resize.png"]} shaped passThrough />
          <div
            title="Resize"
            tabIndex={0}
            className="wmp-focus"
            onPointerDown={(e) => {
              win.startResize(e)
              window.addEventListener("pointerup", saveSizeSoon, { once: true })
            }}
            onKeyDown={(e) => {
              // onViewResize(): arrow keys resize by 20 px.
              if (e.key === "ArrowLeft") win.resizeBy(-20, 0)
              if (e.key === "ArrowRight") win.resizeBy(20, 0)
              if (e.key === "ArrowUp") win.resizeBy(0, -20)
              if (e.key === "ArrowDown") win.resizeBy(0, 20)
              if (e.key.startsWith("Arrow")) saveSizeSoon()
            }}
            style={{
              position: "absolute",
              left: W - 30,
              top: H - 30,
              width: 26,
              height: 26,
              zIndex: 26,
              cursor: "nwse-resize",
              pointerEvents: "auto",
              touchAction: "none",
            }}
          />
        </>
      )}

      {/* animBack (intro frames) and shutterBack (shutter frames) over the screen */}
      <Layer x={24} y={57} z={50} w={306} h={186} style={fadeStyle(visual.animAlpha)}>
        {visual.anim !== null && (
          <Picture img={I[`frames/${visual.anim}.png` as ImageName]} style={{ position: "absolute", pointerEvents: "none" }} />
        )}
      </Layer>
      {visual.shutter !== null && <Layer x={24} y={57} z={52} img={I[`shutter/${visual.shutter}.png` as ImageName]} passThrough />}

      {/* shutterSub: the "Open Shutter" tab, faded in once the shutter is shut */}
      <Layer x={157} y={225} z={60} w={40} h={19} visible={visual.tab} style={fadeStyle(visual.tabAlpha)}>
        <ImageButton
          {...icon("m_shutter2", "m_shutter2_hov.png")}
          tooltip="Open Shutter"
          onClick={() => {
            playSound("shutter.wav")
            toggleShutter()
          }}
        />
      </Layer>
    </div>
  )
}

type Cell = { left: number; top?: number; w: number; h: number; img: StaticImage; digit?: number; tooltip?: string }

/**
 * A clock made of hidden buttons (time digits, colon, minus): each shows `img` through a
 * w x h window, shifted left by digit x w (the kit's DigitCell). Any of them toggles elapsed /
 * remaining. No hand cursor, like the original (a secret toggle).
 */
function Digits({ x, y, z, cells, onToggle }: { x: number; y: number; z?: number; cells: Cell[]; onToggle: () => void }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: z, pointerEvents: "none" }}>
      {cells.map((c, i) => (
        <DigitCell
          key={i}
          x={c.left}
          y={c.top ?? 0}
          w={c.w}
          h={c.h}
          img={c.img}
          digit={c.digit}
          tooltip={c.tooltip}
          role="button"
          label={c.tooltip ?? "Toggle elapsed / remaining time"}
          onClick={onToggle}
        />
      ))}
    </div>
  )
}

/** updateSeekToolTip(): "mm:ss", with "hh:" only past an hour. */
function seekString(value: number) {
  const pad = (n: number) => String(n).padStart(2, "0")
  const s = Math.max(0, Math.floor(value))
  const h = Math.floor(s / 3600)
  return `${h ? `${pad(h)}:` : ""}${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
}
