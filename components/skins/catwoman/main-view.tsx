"use client"

// Catwoman main window (catwoman.wms <view id="mainView">, 368x288): the leather-and-chrome
// body with its round display, hidden at load behind a steel emblem that a cat's eye tears
// open (catwoman.js introStart / toggleShutter).

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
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
type SideView = "pl" | "eq" | "vis" | "info" | "album"
type ShutterImage = "m_shutter_static.png" | "m_shutter_open.gif" | "m_shutter_close.gif"

type Shutter = {
  /** shutterSub.backgroundImage */
  img: ShutterImage
  /** Restarts the GIF on every assignment. */
  key: number
  /** shutterStatic.visible: the closed still, under the closing animation. */
  still: boolean
  /** btnLogo / volume / mute / seek visibility. */
  controls: boolean
  tooltip: string
}

const INITIAL: Shutter = {
  img: "m_shutter_static.png",
  key: 0,
  still: false,
  controls: true,
  tooltip: "Close Shutter",
}

/** drawSeekDigits(): offsets of the four digit strips (tens of minutes aren't wrapped). */
function clockDigits(seconds: number) {
  let s = Math.max(0, Math.floor(seconds))
  const time4 = s % 10
  s -= s % 10
  const time3 = (s % 60) / 10
  s -= s % 60
  s /= 60
  const time2 = s % 10
  s -= s % 10
  const time1 = s / 10
  return { time1, time2, time3, time4 }
}

/** updateSeekToolTip(): "mm:ss", or "hh:mm:ss" past an hour. */
function seekTip(v: number) {
  const pad = (n: number) => (n < 10 ? `0${n}` : String(n))
  const h = Math.floor(v / 3600)
  const m = Math.floor((v - h * 3600) / 60)
  const s = Math.floor(v - m * 60 - h * 3600)
  return `${h ? `${pad(h)}:` : ""}${pad(m)}:${pad(s)}`
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  powered: boolean
  playSound: (name: SoundName) => void
  views: Record<SideView, boolean> & { toggle: (view: SideView) => void; openLibrary: () => void }
  elapsed: boolean
  setElapsed: (on: boolean) => void
}

export function MainView({ windowManager, powered, playSound, views, elapsed, setElapsed }: MainViewProps) {
  const player = usePlayer()
  const [shutter, setShutter] = useState<Shutter>(INITIAL)
  const [timer, setTimer] = useState(1000) // mainView timerInterval="1000" onTimer="introStart()"
  const [seekDrag, setSeekDrag] = useState<number | null>(null)
  const [volDrag, setVolDrag] = useState(false)
  const machine = useRef({ shutterStatus: false, shutter: INITIAL })

  // catwoman.js toggleShutter(), statement for statement.
  const toggleShutter = () => {
    const m = machine.current
    const s = { ...m.shutter }
    if (m.shutterStatus) {
      s.img = "m_shutter_close.gif"
      s.key++
      s.still = true
      s.controls = false
      m.shutterStatus = !m.shutterStatus
      s.tooltip = "Open Shutter"
      playSound("shutter.wav")
    } else {
      s.img = "m_shutter_open.gif"
      s.key++
      s.still = false
      s.controls = true
      m.shutterStatus = !m.shutterStatus
      s.tooltip = "Close Shutter"
      playSound("shutter2.wav")
    }
    m.shutter = s
    setShutter(s)
  }

  // introStart(): one second after the window opens (here: after the first click, so the
  // shutter sound isn't blocked), the eye opens; then the timer stops.
  useViewTimer(powered ? timer : 0, () => {
    toggleShutter()
    setTimer(0)
  })

  // onHotKeyPress(): Winamp keys. L calls openMediaFile() without 'file', so it does nothing.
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
  const buffering = player.playState === "buffering"
  const stopAvailable = playing || buffering || player.playState === "paused"
  const open = stopAvailable || player.playState === "stopped"

  // updateMetadata(): "<status> - <author> - <title>" once media is open, "<author> - <title>" before.
  const author = player.current?.artist.name ?? ""
  const title = player.current?.song.title ?? ""
  const metadata = !player.current
    ? ""
    : open
      ? `${player.status ? `${player.status} - ` : ""}${author ? `${author} - ` : ""}${title}`
      : `${author ? `${author} - ` : ""}${title}`

  // The clock follows seek.value (drags included); remaining time is the default.
  const seekValue = seekDrag ?? player.position
  const digits = clockDigits(elapsed ? seekValue : player.duration - seekValue)
  const clockTip = elapsed ? "Click to show remaining time" : "Click to show elapsed time"
  const showHide = (isOpen: boolean, what: string) => `${isOpen ? "Hide" : "Show"} ${what}`
  const toggleView = (v: SideView) => {
    playSound("win.wav")
    views.toggle(v)
  }
  // The normal-state GIFs play once: at load, and again when the skin powers on.
  const shimmer = powered ? "on" : "off"

  const digit = (key: keyof typeof digits, x: number) => (
    <div
      key={key}
      role="button"
      title={clockTip}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={() => setElapsed(!elapsed)}
      style={{
        position: "absolute",
        left: x,
        top: 0,
        width: 11,
        height: 17,
        overflow: "hidden",
        cursor: "pointer",
        pointerEvents: "auto",
      }}
    >
      <Picture img={I["time.png"]} style={{ position: "absolute", left: -digits[key] * 11, top: 0 }} />
    </div>
  )

  return (
    <div style={{ position: "relative", width: 368, height: 288 }}>
      <Layer z={0} img={I["m_back.png"]} shaped />
      <Layer x={108} y={133} z={20} img={I["m_font_cover.png"]} passThrough />

      {/* mainBackGroup1: metadata and the knuckle cluster */}
      <Layer z={6} w={368} h={288}>
        {/* Port addition: clicking the metadata toggles the album window. Its click area is cut to
            the text line (WMP's box was 30 high) so the volume and seek arcs under it keep theirs. */}
        <SkinText
          x={121}
          y={128}
          w={123}
          h={13}
          value={metadata}
          font="Georgia"
          sizePt={8}
          bold
          color="#ffffff"
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={views.album ? "Hide Album Info" : "Show Album Info"}
          onClick={() => views.toggle("album")}
        />

        {/* Two buttongroups with the same art at the same spot in the original; one here. */}
        <ButtonGroup
          key={`trans-${shimmer}`}
          x={24}
          y={174}
          z={2}
          img={I["m_trans_no.gif"]}
          hover={I["m_trans_hov.gif"]}
          down={I["m_trans_do.gif"]}
          map={M["m_trans_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
            { color: "0033ff", tooltip: "Play", onClick: player.play, enabled: !playing },
            { color: "0066ff", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
            { color: "0099ff", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
            { color: "00ccff", tooltip: "Open Media File", onClick: views.openLibrary },
            // Hidden in plain sight: the round knuckle closes the cat's eye over the display.
            { color: "00ffff", tooltip: shutter.tooltip, onClick: toggleShutter },
            {
              color: "00ffcc",
              tooltip: showHide(views.info, "Catwoman Information"),
              onClick: () => toggleView("info"),
            },
          ]}
        />
        <ButtonGroup
          key={`pause-${shimmer}`}
          x={75}
          y={207}
          z={3}
          img={I["m_pause_no.gif"]}
          hover={I["m_pause_hov.gif"]}
          down={I["m_pause_do.gif"]}
          map={M["m_pause_map.png"]}
          visible={playing || buffering}
          elements={[{ color: "0000ff", tooltip: "Pause", onClick: player.pause }]}
        />
      </Layer>

      {/* mainBackGroup2 */}
      <Layer z={5} w={368} h={288}>
        <ImageButton
          key={`logo-${shimmer}`}
          x={113}
          y={76}
          img={I["m_logo_no.gif"]}
          hover={I["m_logo_hov.gif"]}
          down={I["m_logo_do.gif"]}
          visible={shutter.controls}
          tooltip="Visit the Catwoman website"
          onClick={() => openArchived(2004, "http://catwoman.warnerbros.com/")}
        />

        <CustomSlider
          x={92}
          y={141}
          img={I["volume.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          visible={shutter.controls}
          onChange={(v) => {
            setVolDrag(true)
            player.setVolume(v)
            player.setMute(false)
          }}
          onCommit={() => setVolDrag(false)}
          tooltip={(v) => (volDrag ? String(Math.round(v)) : "Volume")}
          onKeyDown={(e) => {
            // onVolKeyPress(): left/up louder, right/down quieter (sic), and always unmute.
            if (e.key === "ArrowLeft" || e.key === "ArrowUp") player.setVolume(Math.min(100, player.volume + 5))
            if (e.key === "ArrowRight" || e.key === "ArrowDown") player.setVolume(Math.max(0, player.volume - 5))
            if (e.key.startsWith("Arrow")) player.setMute(false)
          }}
        />

        <ImageButton
          key={`mute-${shimmer}`}
          x={169}
          y={207}
          img={I["m_mute_no.gif"]}
          hover={I["m_mute_hov.gif"]}
          down={I["m_mute_do.gif"]}
          visible={shutter.controls}
          isDown={player.mute}
          tooltip="Mute"
          downTooltip="Sound"
          onClick={() => player.setMute(!player.mute)}
        />

        <CustomSlider
          x={195}
          y={141}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={player.position}
          visible={shutter.controls}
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

        <ButtonGroup
          key={`set-${shimmer}`}
          x={255}
          y={60}
          img={I["m_set_no.gif"]}
          hover={I["m_set_hov.gif"]}
          down={I["m_set_do.gif"]}
          map={M["m_set_map.png"]}
          elements={[
            { color: "0000ff", tooltip: showHide(views.vis, "Visualizations"), onClick: () => toggleView("vis") },
            { color: "0033ff", tooltip: showHide(views.pl, "Playlist"), onClick: () => toggleView("pl") },
            { color: "0066ff", tooltip: showHide(views.eq, "Equalizer"), onClick: () => toggleView("eq") },
          ]}
        />

        <ButtonGroup
          key={`min-${shimmer}`}
          x={249}
          y={10}
          img={I["m_min_no.gif"]}
          hover={I["m_min_hov.gif"]}
          down={I["m_min_do.gif"]}
          map={M["m_min_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "0033ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "0066ff", tooltip: "Close", onClick: windowManager.close },
          ]}
        />
      </Layer>

      {/* The clock: click a digit to switch remaining (with a dash) / elapsed. */}
      <Layer x={149} y={157} z={10} w={58} h={17}>
        <Layer x={29} img={I["time_sign.png"]} passThrough />
        {!elapsed && (
          <div
            role="button"
            title={clockTip}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setElapsed(true)}
            style={{ position: "absolute", left: 0, top: 0, cursor: "pointer", pointerEvents: "auto" }}
          >
            <Picture img={I["time_dash.png"]} />
          </div>
        )}
        {digit("time1", 7)}
        {digit("time2", 18)}
        {digit("time3", 36)}
        {digit("time4", 47)}
      </Layer>

      {/* shutterSub (passThrough), with the closed still drawn under the animation. */}
      <Layer x={91} y={57} z={20} w={181} h={181} passThrough>
        {shutter.still && <Picture img={I["m_shutter_static.png"]} style={{ position: "absolute" }} />}
        <Picture key={shutter.key} img={I[shutter.img]} style={{ position: "absolute" }} />
      </Layer>
    </div>
  )
}
