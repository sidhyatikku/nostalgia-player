"use client"

// S.T.A.L.K.E.R. main window (stalker_pl.wms <view id="mainView">, 339x288): the DGU-R1
// "TSF Geiger Unit" with its radiation shutter, needle meter and LED arcs.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { useHotkeys, useViewTimer } from "@/components/wmp/timers"
import { remoteCall } from "@/components/wmp/tsf"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { DialBars, StripSlider } from "./extras"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

export type SideView = "pl" | "eq" | "vis" | "album"
type SoundName = keyof typeof assets.sounds
type ShutterImage = "m_shutter_static.png" | "m_shutter_open.gif" | "m_shutter_close.gif" | "m_shutter_open_2.gif"

/** The dial's "i" button: stalker-videogame.com, which only has archive snapshots left (a 2007 one, pinned by its full timestamp). */
const openStalkerSite = () => openArchived(20070206220524, "http://www.stalker-videogame.com/")

type Visual = {
  /** shutterSub.backgroundImage (GIFs restart on every assignment, hence the key). */
  sub: ShutterImage
  subKey: number
  /** shutterStatic.visible / backgroundImage */
  staticVisible: boolean
  staticImg: "m_shutter_static.png" | "m_shutter_static_2.png"
  /** mainBackGroup1.visible: display, arcs, dial ring and spectrum. */
  group1: boolean
  /** mainPlaybackAnim2.visible: the needle drawn over the shutter until the intro opens it. */
  needle2: boolean
  tip: string
}

const INITIAL: Visual = {
  sub: "m_shutter_static.png",
  subKey: 0,
  staticVisible: false,
  staticImg: "m_shutter_static.png",
  group1: true,
  needle2: true,
  tip: "Close Shutter",
}

const pad = (n: number) => (n < 10 ? `0${n}` : String(n))

/** updateSeekToolTip()'s "mm:ss" (with "hh:" past an hour). */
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
  /** checkSoundPref(file): plays only while the soundFX preference is "true". */
  playSound: (name: SoundName) => void
  views: Record<SideView, boolean>
}) {
  const player = usePlayer()
  const [visual, setVisual] = useState<Visual>(INITIAL)
  // mainView timerInterval="800" onTimer="introStart()"
  const [timer, setTimer] = useState(800)
  const [started, setStarted] = useState(false)
  // var introStatus = false; var shutterStatus = false;
  const machine = useRef({ introStatus: 0, shutterStatus: false, visual: INITIAL })

  const commit = (v: Visual) => {
    machine.current.visual = v
    setVisual(v)
  }

  // onLoadMain(): checkSoundPref('intro.wav'), and the 800 ms view timer starts. Browsers block
  // audio until the first click, so the whole sequence waits for `powered` (plus 150 ms for the
  // audio context to resume); until then the grey shutter covers the dial, the needle twitching
  // above it.
  const introPlayed = useRef(false)
  useEffect(() => {
    if (!powered || introPlayed.current) return
    const id = window.setTimeout(() => {
      introPlayed.current = true
      playSound("intro.wav")
      setStarted(true)
    }, 150)
    return () => window.clearTimeout(id)
  }, [powered, playSound])

  /** introStart() (js:14-32): opens the shutter once, then stops the view timer. */
  const introStart = () => {
    const m = machine.current
    if (m.introStatus !== 0) return
    const v = { ...m.visual }
    v.sub = "m_shutter_open.gif"
    v.subKey++
    v.staticVisible = false
    v.group1 = true
    m.shutterStatus = !m.shutterStatus
    v.tip = "Close Shutter"
    m.introStatus = 1
    setTimer(0) // view.timerInterval = 0
    v.needle2 = false
    commit(v)
  }
  useViewTimer(started ? timer : 0, introStart)

  /**
   * toggleShutter() (js:35-84), statement for statement. Clicking the knob before introStart()
   * has run desyncs shutterStatus exactly as in the original: the intro then flips it again, so
   * the next click replays the opening instead of closing.
   */
  const toggleShutter = () => {
    const m = machine.current
    const v = { ...m.visual }
    if (m.shutterStatus) {
      v.staticVisible = true
      v.group1 = false
      v.sub = "m_shutter_close.gif"
      v.subKey++
      m.shutterStatus = !m.shutterStatus
      v.tip = "Open Shutter"
      v.staticImg = "m_shutter_static_2.png"
      playSound("shutter2.wav")
    } else {
      v.sub = "m_shutter_open_2.gif"
      v.subKey++
      v.staticVisible = false
      v.group1 = true
      m.shutterStatus = !m.shutterStatus
      v.tip = "Close Shutter"
      playSound("shutter2.wav")
    }
    commit(v)
  }

  // onHotKeyPress() (js:666-695): Winamp keys. L called openMediaFile() without its 'file'
  // argument, which does nothing.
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

  // onChangeMainPlayerState(): the needle swings while playing (m_play_anim.gif, 27 frames,
  // looping), rests when paused or stopped, and keeps its state while buffering.
  const [needle, setNeedle] = useState<"m_play_idle.png" | "m_play_anim.gif">(() =>
    player.playState === "playing" ? "m_play_anim.gif" : "m_play_idle.png",
  )
  const [needleState, setNeedleState] = useState(player.playState)
  if (needleState !== player.playState) {
    setNeedleState(player.playState)
    if (player.playState === "playing") setNeedle("m_play_anim.gif")
    else if (player.playState === "paused" || !stopAvailable) setNeedle("m_play_idle.png")
  }

  // updateMetadata('status' | 'playlist'): as in the WoW port (same template script).
  const count = player.playlist?.album.songs.length ?? 0
  const playlistName = player.playlist?.album.name ?? ""
  const author = player.current?.artist.name ?? ""
  const name = player.current?.song.title ?? ""
  let metadata = "Waiting..."
  if (!player.mediaOpen) {
    if (count !== 0) metadata = (author !== "" ? `${author} - ` : "") + `${name} / ${playlistName}`
  } else if (count !== 0) {
    metadata = player.status + (author !== "" ? ` - ${author}` : "") + ` - ${name} / ${playlistName}`
  }
  const durationString = player.duration ? formatTime(player.duration) : (player.current?.song.duration ?? "")

  // updateSeekToolTip() also writes the seek position into the clock, so dragging the seek
  // arc previews the target time in the dial.
  const [scrub, setScrub] = useState<number | null>(null)
  const [volTip, setVolTip] = useState("Volume")
  const time =
    scrub !== null && player.mediaOpen ? seekString(scrub) : stopAvailable ? formatTime(player.position) : "00:00"

  const tip = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`
  const openLibrary = () => views.pl || remoteCall(ID, "remoteCallPl")

  return (
    <div style={{ position: "relative", width: 339, height: 288 }}>
      <Layer img={I["main_back.png"]} shaped />
      <Layer x={79} y={79} z={30} img={I["m_glare.png"]} passThrough />
      <Layer x={253} y={109} z={31} img={I[needle]} passThrough />

      {/* mainBackGroup2: window buttons and transport, which keep working under a closed shutter */}
      <Layer z={25} w={339} h={288}>
        <ButtonGroup
          x={59}
          y={53}
          z={4}
          img={I["m_min_no.png"]}
          hover={I["m_min_hov.png"]}
          down={I["m_min_do.png"]}
          map={M["m_min_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Minimize", onClick: () => remoteCall(ID, "minimizeView") },
            { color: "0033ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "0066ff", tooltip: "Close", onClick: () => remoteCall(ID, "exitView") },
          ]}
        />
        <ButtonGroup
          x={50}
          y={187}
          z={4}
          img={I["m_prev_no.png"]}
          hover={I["m_prev_hov.png"]}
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
              tooltip: "Play",
              enabled: !playing,
              onClick: () => {
                playSound("button.wav")
                player.play()
              },
            },
          ]}
        />
        <ButtonGroup
          x={75}
          y={210}
          z={8}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.png"]}
          down={I["m_pause_do.png"]}
          map={M["m_pause_map.png"]}
          visible={playing}
          elements={[
            {
              color: "0000ff",
              tooltip: "Pause",
              onClick: () => {
                playSound("button.wav")
                player.pause()
              },
            },
          ]}
        />
        <ButtonGroup
          x={111}
          y={227}
          z={4}
          img={I["m_next_no.png"]}
          hover={I["m_next_hov.png"]}
          down={I["m_next_do.png"]}
          disabledImg={I["m_next_dis.png"]}
          map={M["m_next_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Stop",
              enabled: stopAvailable,
              onClick: () => {
                playSound("button.wav")
                player.stop()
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
      </Layer>

      {/* mainBackGroup1: the dial. The ring buttongroup has zIndex 5, which would bury the title,
          clock and spectrum (all zIndex 0) under its opaque display art; the skin's own preview
          shows them on top, so they are drawn above it here. */}
      <Layer z={20} w={339} h={288} visible={visual.group1}>
        {/* Clicking the title toggles the album window (an addition, through its own mailbox). Its
            box is trimmed from 30 to 16 px tall (the line is 12 px) so it stays clear of the
            ring's buttons (it sits above them) and the mini spectrum below it. */}
        <SkinText
          x={112}
          y={159}
          z={6}
          w={80}
          h={16}
          value={metadata}
          font="Tahoma"
          sizePt={8}
          color="#C7DAA2"
          align="center"
          scrolling={player.mediaOpen}
          scrollDelay={40}
          scrollAmount={1}
          tooltip={tip(views.album, "Album Info")}
          onClick={() => remoteCall(ID, "remoteCallAlbum")}
        />
        <SkinText x={125} y={193} z={6} w={57} value={time} font="Tahoma" sizePt={10} color="#C7DAA2" align="center" passThrough />

        <StripSlider
          x={77}
          y={82}
          img={I["volume.png"]}
          hover={I["volume_hov.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            setVolTip(String(Math.round(v)))
            player.setMute(false)
          }}
          onCommit={() => setVolTip("Volume")}
          tooltip={volTip}
          onKeyDown={(e) => {
            // onVolKeyPress(event): Right/Up louder, Left/Down quieter; any key unmutes.
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(player.volume < 95 ? player.volume + 5 : 100)
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(player.volume > 5 ? player.volume - 5 : 0)
            player.setMute(false)
          }}
        />

        <ButtonGroup
          x={90}
          y={92}
          z={5}
          img={I["m_set_no.png"]}
          hover={I["m_set_hov.png"]}
          down={I["m_set_do.png"]}
          map={M["m_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              down: player.mute,
              tooltip: player.mute ? "Sound" : "Mute",
              onClick: () => player.setMute(!player.mute),
            },
            {
              color: "0033ff",
              tooltip: "S.T.A.L.K.E.R.: Shadow of Chernobyl",
              onClick: () => {
                playSound("window.wav")
                openStalkerSite()
              },
            },
            {
              color: "0066ff",
              tooltip: tip(views.eq, "Equalizer"),
              onClick: () => {
                playSound("window.wav")
                remoteCall(ID, "remoteCallEq")
              },
            },
            {
              // openMediaFile('file'): the file dialog becomes the music library.
              color: "0099ff",
              tooltip: "Open Media File",
              onClick: () => {
                playSound("button.wav")
                openLibrary()
              },
            },
            {
              color: "00ffff",
              tooltip: tip(views.pl, "Playlist"),
              onClick: () => {
                playSound("window.wav")
                remoteCall(ID, "remoteCallPl")
              },
            },
            {
              color: "00ffcc",
              tooltip: tip(views.vis, "Visualizations"),
              onClick: () => {
                playSound("window.wav")
                remoteCall(ID, "remoteCallVis")
              },
            },
          ]}
        />

        <StripSlider
          x={174}
          y={82}
          img={I["seek.png"]}
          hover={I["seek_hov.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={player.position}
          onChange={setScrub}
          onCommit={(v) => {
            player.seek(v)
            setScrub(null)
          }}
          enabled={player.mediaOpen && player.duration > 0}
          tooltip={(v) => (player.mediaOpen && player.duration ? `${seekString(v)} / ${durationString}` : "Seek")}
          onKeyDown={(e) => {
            // onSeekKeyPress(event): Left/Down back 10 s, Right/Up forward 10 s.
            if (!player.mediaOpen) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(player.position > 10 ? player.position - 10 : 0)
            if (e.key === "ArrowRight" || e.key === "ArrowUp")
              player.seek(player.position < player.duration ? Math.min(player.duration, player.position + 10) : player.duration)
          }}
        />

        {/* visEffectBars + visCover: the mini LED spectrum under the title */}
        <DialBars x={126} y={176} z={6} w={54} h={12} playing={playing} />
        <Layer x={126} y={176} z={6} img={I["vis_cover.png"]} passThrough />
      </Layer>

      {/* mainButtonGroup3 */}
      <ImageButton
        x={286}
        y={70}
        z={20}
        img={I["m_shutter_no.png"]}
        hover={I["m_shutter_hov.png"]}
        down={I["m_shutter_do.png"]}
        tooltip={visual.tip}
        onClick={toggleShutter}
      />

      {/* shutterSub (passThrough) with shutterStatic under the animation: the close/open GIFs end
          on a transparent frame, revealing the static trefoil (or the dial) beneath. */}
      <Layer x={75} y={68} z={40} w={226} h={165}>
        {visual.staticVisible && (
          <Picture img={I[visual.staticImg]} style={{ position: "absolute", pointerEvents: "none" }} />
        )}
        <Picture key={visual.subKey} img={I[visual.sub]} style={{ position: "absolute", pointerEvents: "none" }} />
      </Layer>
      <Layer x={253} y={109} z={42} img={I["m_play_anim.gif"]} visible={visual.needle2} passThrough />
    </div>
  )
}
