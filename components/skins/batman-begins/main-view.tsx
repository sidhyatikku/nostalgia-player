"use client"

// Batman Begins main window (batman.wms <view id="mainView">, 339x374): the bronze bat-gadget
// with its glass dome. One 50 ms view timer (batman.js onViewTimer) plays the 154-frame intro,
// the 75-frame shutter, the radar sweep on the dome and every dome icon's hover glow.

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { useProgressiveImages } from "@/components/wmp/frames"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys, useViewTimer } from "@/components/wmp/timers"
import type { SkinImage } from "@/components/wmp/types"
import type { SkinProps } from "../types"
import { assets, type ImageName } from "./assets.gen"

const I = assets.images
const P = assets.positions

type SoundName = keyof typeof assets.sounds
/** Dome icons that glow through the `button` preference (hover/<name>_f01..f09.png). */
type Glow = "shutter" | "full" | "min" | "close" | "radar" | "logo" | "mute" | "info" | "eq" | "pl" | "open" | "vis"
type SideView = "pl" | "eq" | "vis" | "info" | "album"

const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
const introFrame = (n: number) => `png8/intro_f${n}.png` as ImageName
const shutterFrame = (n: number) => `shutter/shutter_f${n}.png` as ImageName
const loopFrame = (n: number) => `runtime/loop_f${n}.png` as ImageName
const startFrame = (n: number) => `runtime/start_f${n}.png` as ImageName
const glowFrame = (name: Glow, n: number) => `hover/${name}_f0${n}.png` as ImageName
const GLOWS: Glow[] = ["shutter", "full", "min", "close", "radar", "logo", "mute", "info", "eq", "pl", "open", "vis"]

/** The frame sequences, fetched in the background in the order they're needed. */
const SEQUENCES = [
  ...range(154).map(introFrame),
  ...GLOWS.flatMap((g) => range(9).map((n) => glowFrame(g, n))),
  ...range(15).map(startFrame),
  ...range(45).map(loopFrame),
  ...range(75).map(shutterFrame),
].map((n) => I[n].src)
/** The intro starts once its first 2.5 s of frames are in; later frames hold until they arrive. */
const INTRO_BUFFER = range(50).map((n) => I[introFrame(n)].src)

type Visual = {
  /** mainBack.backgroundImage */
  back: ImageName
  /** mainRuntime: the radar sweep over the dome. */
  runtimeVisible: boolean
  runtimeFrame: ImageName | null
  runtimeAlpha: number
  /** mainBackGroup1 (dome controls), mainBackGroup2 (transport), mainBackGroup3 (open-shutter button). */
  g1: boolean
  g2: boolean
  g3: boolean
  radarEnabled: boolean
  radarDown: boolean
  radarDownImg: "m_radar_do.png" | "m_radar_on.png"
  /** Dome icons whose `image` is currently a hover frame. */
  glow: Partial<Record<Glow, number>>
}

const INITIAL: Visual = {
  // WMP shows nothing for the first 500 ms, then frame 1; frame 1 is the gadget at rest, so it
  // also stands in until the first click powers the skin on.
  back: introFrame(1),
  runtimeVisible: false,
  runtimeFrame: null,
  runtimeAlpha: 1,
  g1: false,
  g2: false,
  g3: false,
  radarEnabled: true,
  radarDown: false,
  radarDownImg: "m_radar_do.png",
  glow: {},
}

type Machine = {
  frameCount: number
  introStatus: boolean
  soundStatus: boolean
  playStatus: boolean
  frameLoop: number
  shutterCount: number
  buttonCount: number
  /** theme prefs the script uses as state; onLoadMain() resets them on every load. */
  runtime: "loop" | "start" | "idle"
  runtimeEnd: "end" | "idle"
  shutter: "true" | "false" | "idle"
  button: Glow | "idle"
  /** Last play state seen, to run PlayState_onchange from the timer. */
  lastPlayState: string | null
  visual: Visual
}

/** drawSeekDigits(): the offsets of the six digit strips (time5, tens of hours, is never set). */
function clockDigits(seconds: number) {
  let s = Math.max(0, Math.floor(seconds))
  const time4 = s % 10
  s -= s % 10
  const time3 = (s % 60) / 10
  s -= s % 60
  s /= 60
  const time2 = s % 10
  s -= s % 10
  const time1 = (s % 60) / 10
  s -= s % 60
  s /= 60
  const time6 = s % 10
  return { time5: 0, time6, time1, time2, time3, time4 }
}

/** updateSeekToolTip(): "mm:ss", or "hh:mm:ss" past an hour. */
function seekTip(v: number) {
  const pad = (n: number) => (n < 10 ? `0${n}` : String(n))
  const h = Math.floor(v / 3600)
  const m = Math.floor((v - h * 3600) / 60)
  const s = Math.floor(v - m * 60 - h * 3600)
  return `${h ? `${pad(h)}:` : ""}${pad(m)}:${pad(s)}`
}

type DomeButtonProps = {
  name: Glow
  x: number
  y: number
  z?: number
  tooltip: string
  downTooltip?: string
  onClick: () => void
  isDown?: boolean
  down?: ImageName
  enabled?: boolean
  glow: Partial<Record<Glow, number>>
  isLoaded: (src: string) => boolean
  onHover: (name: Glow) => void
  onLeave: (name: Glow) => void
}

/**
 * A dome icon. The 50 ms timer swaps its `image` through hover/<name>_f01..f09.png while it's
 * the `button` preference (a frame still downloading shows the plain icon).
 */
function DomeButton({ name, down, glow, isLoaded, onHover, onLeave, ...rest }: DomeButtonProps) {
  const f = glow[name]
  const frame = f ? I[glowFrame(name, f)] : null
  const img: SkinImage = frame && isLoaded(frame.src) ? frame : I[`m_${name}_no.png` as ImageName]
  return (
    <ImageButton
      {...rest}
      img={img}
      down={I[down ?? (`m_${name}_do.png` as ImageName)]}
      onHover={() => onHover(name)}
      onLeave={() => onLeave(name)}
    />
  )
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  powered: boolean
  playSound: (name: SoundName) => void
  views: Record<SideView, boolean> & { toggle: (view: SideView) => void; openLibrary: () => void }
  remaining: boolean
  setRemaining: (on: boolean) => void
}

export function MainView({ windowManager, powered, playSound, views, remaining, setRemaining }: MainViewProps) {
  const player = usePlayer()
  const isLoaded = useProgressiveImages(SEQUENCES)
  const [visual, setVisual] = useState<Visual>(INITIAL)
  const [timer, setTimer] = useState(500) // mainView timerInterval="500" onTimer="onViewTimer()"
  const [muteDownImg, setMuteDownImg] = useState<"m_mute_do.png" | "m_mute_on.png">("m_mute_do.png")
  const [seekDrag, setSeekDrag] = useState<number | null>(null)
  const [volDrag, setVolDrag] = useState(false)
  const machine = useRef<Machine>({
    frameCount: 0,
    introStatus: false,
    soundStatus: false,
    playStatus: false,
    frameLoop: 0,
    shutterCount: 0,
    buttonCount: 0,
    runtime: "loop",
    runtimeEnd: "idle",
    shutter: "idle",
    button: "idle",
    lastPlayState: null,
    visual: INITIAL,
  })

  const playing = player.playState === "playing"
  const buffering = player.playState === "buffering"
  const paused = player.playState === "paused"
  const stopAvailable = playing || paused || buffering

  const commit = (v: Visual, interval?: number) => {
    machine.current.visual = v
    setVisual(v)
    if (interval !== undefined) setTimer(interval)
  }
  const edit = () => {
    const v = machine.current.visual
    return { ...v, glow: { ...v.glow } }
  }

  // onChangeMainPlayerState(): the radar fades in while playing and out otherwise (only while
  // the dome is open). Rewind / fast-forward follow Stop's availability (see below).
  const onChangeMainPlayerState = (v: Visual) => {
    if (paused && v.g1) v.runtimeAlpha = 0
    if (playing) v.runtimeAlpha = 1
    if (!stopAvailable && v.g1) v.runtimeAlpha = 0
  }

  // batman.js onViewTimer(), statement for statement.
  const onViewTimer = () => {
    const m = machine.current
    const v = edit()
    let t = timer

    // <player PlayState_onchange="onChangeMainPlayerState()">, polled here.
    if (m.lastPlayState !== player.playState) {
      m.lastPlayState = player.playState
      onChangeMainPlayerState(v)
    }

    if (!m.introStatus) {
      // Hidden: playback starting (or media opening) at any point skips the rest of the intro.
      if (m.frameCount === 154 || playing || buffering) {
        v.back = "main_back.png"
        v.runtimeVisible = true
        t = 50
        m.introStatus = true
        v.g1 = v.g2 = true
        m.frameCount = 154
        return commit(v, t)
      }
      // Web port: hold on the current frame until the next one has downloaded.
      if (!isLoaded(I[introFrame(m.frameCount + 1)].src)) return commit(v)

      if (!m.soundStatus) {
        m.soundStatus = true
        playSound("wings.wav")
      }
      m.frameCount++
      v.back = introFrame(m.frameCount)
      t = 50
      if (m.frameCount === 42) playSound("whoosh.wav")
      else if (m.frameCount === 61) t = 100
      else if (m.frameCount === 79) playSound("whoosh.wav")
      else if (m.frameCount === 69) t = 100
      else if (m.frameCount === 105) playSound("intro2.wav")
      else if (m.frameCount === 127) playSound("boom.wav")
      return commit(v, t)
    }

    if (!m.playStatus) {
      onChangeMainPlayerState(v)
      m.playStatus = true
    }

    // Radar sweep: frames 1..30 loop; "Turn Off Radar" finishes the turn, then plays 31..45.
    if (m.runtime === "loop") {
      if (m.runtimeEnd === "end" && m.frameLoop >= 30) {
        m.frameLoop++
        v.runtimeFrame = loopFrame(m.frameLoop)
        if (m.frameLoop === 45) {
          v.runtimeFrame = loopFrame(45)
          m.frameLoop = 0
          m.runtime = "idle"
          m.runtimeEnd = "idle"
          v.radarEnabled = true
        }
        // Quirk: this early return also freezes the shutter and the hover glows for the
        // 0.75 s the radar takes to wind down.
        return commit(v, t)
      } else if (m.frameLoop === 30) {
        m.frameLoop = 0
      }
      m.frameLoop++
      v.runtimeFrame = loopFrame(m.frameLoop)
    } else if (m.runtime === "start") {
      m.frameLoop++
      v.runtimeFrame = startFrame(m.frameLoop)
      if (m.frameLoop === 15) {
        m.frameLoop = 0
        m.runtime = "loop"
        v.radarEnabled = true
      }
    }

    // Shutter calls (web port: a frame that hasn't downloaded yet is held, not skipped).
    if (m.shutter === "true" && isLoaded(I[shutterFrame(Math.min(75, m.shutterCount + 1))].src)) {
      t = 50
      m.shutterCount++
      v.back = shutterFrame(m.shutterCount)
      if (m.shutterCount === 10) {
        playSound("boom.wav")
      } else if (m.shutterCount === 30) {
        playSound("intro2.wav")
      } else if (m.shutterCount === 75) {
        m.shutter = "idle"
        v.g3 = true
        v.g2 = true
      }
    } else if (m.shutter === "false") {
      m.shutterCount--
      v.back = shutterFrame(m.shutterCount)
      if (m.shutterCount === 55) {
        playSound("intro2.wav")
      } else if (m.shutterCount === 30) {
        playSound("boom.wav")
      } else if (m.shutterCount === 1) {
        v.back = "main_back.png"
        v.g1 = true
        v.g2 = true
        v.runtimeVisible = true
        m.shutter = "idle"
        onChangeMainPlayerState(v)
      }
    }

    // Hover glow: the hovered dome icon steps through its nine frames.
    m.buttonCount++
    if (m.buttonCount === 10) m.buttonCount = 1
    if (m.button !== "idle") v.glow[m.button] = m.buttonCount

    commit(v, t)
  }

  // The intro has sound, so it waits for the first click; it also waits for a buffer of frames
  // (unless music is already playing, which skips it anyway).
  const introBuffered = INTRO_BUFFER.every(isLoaded)
  useViewTimer(powered && (introBuffered || playing || buffering) ? timer : 0, onViewTimer)

  // onButtonHover() / onButtonOut()
  const onButtonHover = (name: Glow) => {
    machine.current.button = name
  }
  const onButtonOut = (name: Glow) => {
    machine.current.button = "idle"
    const v = edit()
    delete v.glow[name]
    commit(v)
  }
  /** Transport buttons: onMouseOver="theme.savePreference('button','idle')". */
  const stopGlow = () => {
    machine.current.button = "idle"
  }

  // toggleRadar()
  const toggleRadar = () => {
    const m = machine.current
    const v = edit()
    v.radarEnabled = false
    if (m.runtime === "idle") {
      m.runtime = "start"
      v.radarDown = false
      v.radarDownImg = "m_radar_do.png"
      m.button = "idle"
      delete v.glow.radar
    } else {
      m.runtime = "loop"
      m.runtimeEnd = "end"
      v.radarDown = true
      v.radarDownImg = "m_radar_on.png"
      m.button = "idle"
    }
    commit(v)
  }

  const closeShutter = () => {
    machine.current.shutter = "true"
    commit({ ...edit(), g1: false, g2: false, runtimeVisible: false })
  }
  const openShutter = () => {
    machine.current.shutter = "false"
    commit({ ...edit(), g3: false, g2: false })
  }

  // mute(): the lit m_mute_on.png only shows once muted from this button.
  const mute = () => {
    setMuteDownImg(player.mute ? "m_mute_do.png" : "m_mute_on.png")
    player.setMute(!player.mute)
  }

  const onRewind = () => player.seek(player.position > 10 ? player.position - 10 : 0)
  const onFastFwd = () => {
    if (!player.mediaOpen) return
    player.seek(player.position < player.duration ? Math.min(player.duration, player.position + 10) : player.duration)
  }

  // onHotKeyPress(): Winamp keys. L calls openMediaFile() without the 'file' argument, so in the
  // original it does nothing; that's kept.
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

  // updateMetadata(): "<status> - <author> - <title> / <playlist>" once media is open,
  // "<author> - <title> / <playlist>" (not scrolling) before.
  const open = stopAvailable || player.playState === "stopped"
  const author = player.current?.artist.name ?? ""
  const title = player.current?.song.title ?? ""
  const listName = player.playlist?.album.name ?? ""
  const metadata = !player.current
    ? ""
    : open
      ? `${player.status}${author ? ` - ${author}` : ""} - ${title} / ${listName}`
      : `${author ? `${author} - ` : ""}${title} / ${listName}`

  // The LCD clock follows seek.value (drags included); remaining mode counts down.
  const seekValue = seekDrag ?? player.position
  const digits = clockDigits(remaining ? player.duration - seekValue : seekValue)
  const clockTip = remaining ? "Click to show elapsed time" : "Click to show remaining time"

  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`
  const toggleView = (v: SideView) => {
    playSound("window.wav")
    views.toggle(v)
  }

  /** Shared by every dome icon: the glow state and the onButtonHover / onButtonOut handlers. */
  const dome = { glow: visual.glow, isLoaded, onHover: onButtonHover, onLeave: onButtonOut }

  const digit = (key: keyof typeof digits, x: number) => (
    <div
      key={key}
      role="button"
      title={clockTip}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={() => setRemaining(!remaining)}
      style={{
        position: "absolute",
        left: x,
        top: 0,
        width: 15,
        height: 24,
        overflow: "hidden",
        cursor: "pointer",
        pointerEvents: "auto",
      }}
    >
      <Picture img={I[`time_${key.slice(4)}.png` as ImageName]} style={{ position: "absolute", left: -digits[key] * 15, top: 0 }} />
    </div>
  )

  return (
    <div style={{ position: "relative", width: 339, height: 374 }}>
      {/* Window shape (main_back's opaque pixels), then the timer-driven mainBack picture. */}
      <Layer z={0} img={I["main_back.png"]} shaped style={{ opacity: 0 }} />
      <Layer z={0} img={I[visual.back]} passThrough />
      <Layer
        x={103}
        y={108}
        z={0}
        w={134}
        h={125}
        img={visual.runtimeFrame ? I[visual.runtimeFrame] : null}
        visible={visual.runtimeVisible}
        opacity={visual.runtimeAlpha}
        fadeMs={500}
        passThrough
      />

      {/* mainBackGroup1: the dome */}
      <Layer z={5} w={339} h={374} visible={visual.g1}>
        {/* Port addition: clicking the metadata toggles the album window. */}
        <SkinText
          x={127}
          y={200}
          w={87}
          h={30}
          value={metadata}
          font="Arial"
          sizePt={8}
          color="#FFBA05"
          align="center"
          scrolling={open}
          scrollDelay={40}
          scrollAmount={1}
          tooltip={views.album ? "Hide Album Info" : "Show Album Info"}
          onClick={() => views.toggle("album")}
        />

        <DomeButton
          {...dome}
          name="shutter"
          x={137}
          y={116}
          tooltip="Close Shutter"
          onClick={() => {
            playSound("button.wav")
            closeShutter()
          }}
        />
        <DomeButton {...dome} name="full" x={154} y={112} tooltip="Return To Full Mode" onClick={windowManager.openSkinChooser} />
        <DomeButton {...dome} name="min" x={170} y={112} tooltip="Minimize" onClick={windowManager.minimize} />
        <DomeButton {...dome} name="close" x={186} y={116} tooltip="Close" onClick={windowManager.close} />

        <CustomSlider
          x={103}
          y={128}
          z={2}
          img={I["seek.png"]}
          hoverImg={I["seek_hov.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={player.position}
          onChange={setSeekDrag}
          onCommit={(v) => {
            player.seek(v)
            setSeekDrag(null)
          }}
          enabled={player.mediaOpen && player.duration > 0}
          tooltip={(v) => (seekDrag !== null && open ? `${seekTip(v)} / ${formatTime(player.duration)}` : "Seek")}
          onKeyDown={(e) => {
            // onSeekKeyPress(): left/down back 10 s, right/up forward 10 s.
            if (!player.mediaOpen || !player.duration) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(player.position > 10 ? player.position - 10 : 0)
            if (e.key === "ArrowRight" || e.key === "ArrowUp")
              player.seek(player.position < player.duration ? Math.min(player.duration, player.position + 10) : player.duration)
          }}
        />

        <DomeButton
          {...dome}
          name="radar"
          x={113}
          y={174}
          z={5}
          tooltip="Turn Off Radar"
          downTooltip="Turn On Radar"
          isDown={visual.radarDown}
          down={visual.radarDownImg}
          enabled={visual.radarEnabled}
          onClick={() => {
            playSound("button.wav")
            toggleRadar()
          }}
        />

        {/* Hidden: the bat on the dome is a transparent button that glows on hover. */}
        <DomeButton
          {...dome}
          name="logo"
          x={116}
          y={163}
          tooltip="Visit the Batman Begins Website"
          onClick={() => {
            playSound("button.wav")
            openArchived(2005, "http://batmanbegins.warnerbros.com/")
          }}
        />

        <DomeButton
          {...dome}
          name="mute"
          x={207}
          y={172}
          z={5}
          tooltip="Mute"
          downTooltip="Sound"
          isDown={player.mute}
          down={muteDownImg}
          onClick={mute}
        />

        <CustomSlider
          x={210}
          y={128}
          z={2}
          img={I["volume.png"]}
          hoverImg={I["volume_hov.png"]}
          downImg={I["volume_hov.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          onChange={(v) => {
            setVolDrag(true)
            player.setVolume(v)
            player.setMute(false)
            setMuteDownImg("m_mute_do.png")
          }}
          onCommit={() => setVolDrag(false)}
          tooltip={(v) => (volDrag ? String(Math.round(v)) : "Volume")}
          onKeyDown={(e) => {
            // onVolKeyPress(): right/up +5, left/down -5, and always unmute.
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(Math.min(100, player.volume + 5))
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(Math.max(0, player.volume - 5))
            if (e.key.startsWith("Arrow")) player.setMute(false)
          }}
        />

        <DomeButton
          {...dome}
          name="info"
          x={129}
          y={210}
          tooltip={showHide(views.info, "Batman Begins Information")}
          onClick={() => toggleView("info")}
        />
        <DomeButton
          {...dome}
          name="eq"
          x={146}
          y={212}
          tooltip={showHide(views.eq, "Equalizer")}
          onClick={() => toggleView("eq")}
        />
        <DomeButton
          {...dome}
          name="pl"
          x={162}
          y={214}
          tooltip={showHide(views.pl, "Playlist")}
          onClick={() => toggleView("pl")}
        />
        <DomeButton
          {...dome}
          name="open"
          x={178}
          y={212}
          tooltip="Open Media File"
          onClick={() => {
            playSound("button.wav")
            views.openLibrary()
          }}
        />
        <DomeButton
          {...dome}
          name="vis"
          x={194}
          y={210}
          tooltip={showHide(views.vis, "Visualizations")}
          onClick={() => toggleView("vis")}
        />

        {/* The LCD clock: click a digit to switch elapsed / remaining (no "-" sign is ever shown). */}
        <Layer x={121} y={140} z={22} w={98} h={24}>
          {/* The colons sit in a passThrough subview, so they take no clicks. */}
          <Layer x={28} img={I["time_colon.png"]} passThrough />
          {digit("time5", 0)}
          {digit("time6", 15)}
          {digit("time1", 34)}
          {digit("time2", 49)}
          {digit("time3", 68)}
          {digit("time4", 83)}
        </Layer>
      </Layer>

      {/* mainBackGroup2: transport pads around the rim */}
      <Layer z={10} w={339} h={374} visible={visual.g2}>
        <ImageButton
          x={30}
          y={135}
          img={I["m_rew_no.png"]}
          hover={I["m_rew_hov.gif"]}
          down={I["m_rew_do.png"]}
          disabledImg={I["m_rew_dis.png"]}
          enabled={stopAvailable}
          tooltip="Rewind"
          onHover={stopGlow}
          onClick={() => {
          playSound("button.wav")
          onRewind()
          }}
        />
        <ImageButton
          x={29}
          y={175}
          img={I["m_prev_no.png"]}
          hover={I["m_prev_hov.gif"]}
          down={I["m_prev_do.png"]}
          disabledImg={I["m_prev_dis.png"]}
          enabled={!!player.playlist}
          tooltip="Previous"
          onHover={stopGlow}
          onClick={() => {
          playSound("button.wav")
          player.previous()
          }}
        />
        <ImageButton
          x={94}
          y={259}
          img={I["m_stop_no.png"]}
          hover={I["m_stop_hov.gif"]}
          down={I["m_stop_do.png"]}
          disabledImg={I["m_stop_dis.png"]}
          enabled={stopAvailable}
          tooltip="Stop"
          onHover={stopGlow}
          onClick={() => {
          playSound("button.wav")
          player.stop()
          }}
        />
        <ImageButton
          x={170}
          y={259}
          img={I["m_play_no.png"]}
          hover={I["m_play_hov.gif"]}
          down={I["m_play_do.png"]}
          disabledImg={I["m_play_dis.png"]}
          enabled={!playing && !buffering}
          tooltip="Play"
          onHover={stopGlow}
          onClick={() => {
          playSound("button.wav")
          player.play()
          }}
        />
        <ImageButton
          x={170}
          y={259}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.gif"]}
          down={I["m_pause_do.png"]}
          visible={playing || buffering}
          tooltip="Pause"
          onHover={stopGlow}
          onClick={() => {
          playSound("button.wav")
          player.pause()
          }}
        />
        <ImageButton
          x={276}
          y={175}
          img={I["m_next_no.png"]}
          hover={I["m_next_hov.gif"]}
          down={I["m_next_do.png"]}
          disabledImg={I["m_next_dis.png"]}
          enabled={!!player.playlist}
          tooltip="Next"
          onHover={stopGlow}
          onClick={() => {
          playSound("button.wav")
          player.next()
          }}
        />
        <ImageButton
          x={270}
          y={135}
          img={I["m_ffw_no.png"]}
          hover={I["m_ffw_hov.gif"]}
          down={I["m_ffw_do.png"]}
          disabledImg={I["m_ffw_dis.png"]}
          enabled={stopAvailable}
          tooltip="Fast Forward"
          onHover={stopGlow}
          onClick={() => {
          playSound("button.wav")
          onFastFwd()
          }}
        />
      </Layer>

      {/* mainBackGroup3: the power button under the bat emblem while the shutter is closed */}
      <Layer z={10} w={339} h={374} visible={visual.g3}>
        <ImageButton
          x={149}
          y={198}
          img={I["m_shutter_on_no.png"]}
          hover={I["m_shutter_on_hov.gif"]}
          down={I["m_shutter_on_do.png"]}
          tooltip="Open Shutter"
          onClick={() => {
          playSound("button.wav")
          openShutter()
          }}
        />
      </Layer>
    </div>
  )
}
