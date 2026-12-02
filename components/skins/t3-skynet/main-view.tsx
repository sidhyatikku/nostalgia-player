"use client"

// T3 main window (t3.wms <view id="mainView">, 317x330): the Skynet head with its round screen,
// the iris shutter, the LED light-chase intro and the glyph clock.

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { DigitCell, seekDigits } from "@/components/wmp/digits"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps
const P = assets.positions

export type SoundName = keyof typeof assets.sounds
export type SideView = "pl" | "eq" | "vis" | "info" | "album"
export type Views = Record<SideView, boolean> & {
  toggle: (view: SideView) => void
  openLibrary: () => void
}

/** mainLogoLink's 2003 promo site (opened via the Internet Archive). */
const T3_SITE = "http://www.terminator3.com/"

type ShutterImage = "shutter_static.png" | "shutter_open.gif" | "shutter_close.gif"

type Shutter = {
  /** shutterSub.backgroundImage (restarted through `key`). */
  img: ShutterImage
  key: number
  /** shutterStatic.visible: the closed iris, drawn under the animation. */
  staticVisible: boolean
  /** shutterButton.down */
  down: boolean
}

/** seekInc() / seekKey(): +10 s, but exactly 1000 s (16:40) once past 900 s. */
export const seekForward = (pos: number) => (pos < 900 ? pos + 10 : 1000)
/** seekDec() / seekKey(): -10 s, clamped to 0. */
export const seekBack = (pos: number) => (pos > 10 ? pos - 10 : 0)
/** volInc() / volKey(). */
export const volumeUp = (v: number) => (v < 95 ? v + 5 : 100)
/** volDec() / volKey(). */
export const volumeDown = (v: number) => (v > 5 ? v - 5 : 0)

type MainViewProps = {
  powered: boolean
  playSound: (name: SoundName) => void
  views: Views
  windowManager: SkinProps["windowManager"]
  /** toggleModes('miniView') */
  onMini: () => void
}

export function MainView({ powered, playSound, views, windowManager, onMini }: MainViewProps) {
  const player = usePlayer()
  const [shutter, setShutter] = useState<Shutter>({ img: "shutter_static.png", key: 0, staticVisible: false, down: false })
  const [timer, setTimer] = useState(1000) // mainView timerInterval="1000" onTimer="introTimer()"
  const shutterStatus = useRef(false)
  const [seekDrag, setSeekDrag] = useState<number | null>(null)
  const [volDrag, setVolDrag] = useState(false)
  const [showElapsed, setShowElapsed] = useState(true) // g_fShowTimeElapsed
  const [mouth, setMouth] = useState<"m_idle.gif" | "m_playback.gif">("m_idle.gif")

  // introTimer(): one second after load the iris opens. It never touches shutterStatus or the
  // static iris, so a click on the shutter button in that first second leaves the screen
  // ending closed with the button down (see the spec, easter egg 4).
  const introTimer = () => {
    setShutter((s) => ({ ...s, img: "shutter_open.gif", key: s.key + 1 }))
    playSound("open.wav")
    setTimer(0)
  }
  // The whole intro (this timer and the light chase) waits for the first click on the page.
  useViewTimer(powered ? timer : 0, introTimer)

  // t3.js toggleShutter(), statement for statement (minus the tabStop juggling).
  const toggleShutter = () => {
    if (!shutterStatus.current) {
      setShutter((s) => ({ img: "shutter_close.gif", key: s.key + 1, down: true, staticVisible: true }))
      playSound("close.wav")
      shutterStatus.current = !shutterStatus.current
    } else {
      setShutter((s) => ({ img: "shutter_open.gif", key: s.key + 1, down: false, staticVisible: false }))
      playSound("open.wav")
      shutterStatus.current = !shutterStatus.current
    }
  }

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"

  // checkPlayerState(): the "mouth" switches to m_playback.gif when playback starts and back to
  // m_idle.gif once Stop is unavailable; pausing keeps whichever was showing.
  if (playing && mouth !== "m_playback.gif") setMouth("m_playback.gif")
  if (!stopAvailable && mouth !== "m_idle.gif") setMouth("m_idle.gif")

  const author = player.current?.artist.name ?? ""
  const title = player.current?.song.title ?? ""
  const metadata = player.mediaOpen
    ? [player.status, author, title].filter(Boolean).join(" - ")
    : [author, title].filter(Boolean).join(" - ")
  const durationString = player.current?.song.duration ?? (player.duration ? formatTime(player.duration) : "")
  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`
  const click = () => playSound("buton.wav")
  const windowSound = () => playSound("window.wav")

  // DrawTimeNormalView(seek.value): the clock follows the seek arc, even mid-drag. It only
  // draws once a playlist exists; until then the digits sit at their initial "00:00".
  let clockSeconds: number | null = null
  if (player.playlist) {
    const pos = seekDrag ?? (stopAvailable ? player.position : 0)
    clockSeconds = showElapsed ? pos : player.duration - pos
  }

  return (
    <div style={{ position: "relative", width: 317, height: 330 }}>
      <Layer z={1} img={I["main_back.png"]} shaped />

      {/* mainButtons */}
      <Layer z={20} w={317} h={330}>
        <SkinText
          x={118}
          y={196}
          w={85}
          h={30}
          value={metadata}
          font="Tahoma"
          sizePt={8}
          bold
          color="#469fe5"
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={showHide(views.album, "Album Info")}
          onClick={() => views.toggle("album")}
        />

        <ImageButton
          x={61}
          y={57}
          img={I["m_logo_no.png"]}
          hover={I["m_logo_hov.png"]}
          down={I["m_logo_do.png"]}
          tooltip="Visit The Terminator 3 Website"
          onClick={() => {
            playSound("skynet.wav")
            openArchived(2003, T3_SITE)
          }}
        />

        <CustomSlider
          x={51}
          y={165}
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
            if (!player.duration) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(seekBack(player.position))
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.seek(seekForward(player.position))
          }}
        />
        <ImageButton
          x={87}
          y={172}
          img={I["seek_inc_no.png"]}
          hover={I["seek_inc_hov.gif"]}
          down={I["seek_inc_do.png"]}
          tooltip="Seek Forward"
          onClick={() => {
            click()
            player.seek(seekForward(player.position))
          }}
        />
        <ImageButton
          x={102}
          y={218}
          img={I["seek_dec_no.png"]}
          hover={I["seek_dec_hov.gif"]}
          down={I["seek_dec_do.png"]}
          tooltip="Seek Back"
          onClick={() => {
            click()
            player.seek(seekBack(player.position))
          }}
        />

        <ButtonGroup
          x={89}
          y={118}
          img={I["m_top_no.png"]}
          hover={I["m_top_hov.gif"]}
          down={I["m_top_do.png"]}
          map={M["m_top_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            {
              color: "0033ff",
              tooltip: "Minmize", // sic
              onClick: () => {
                click()
                windowManager.minimize()
              },
            },
            { color: "0066ff", tooltip: "Close", onClick: windowManager.close },
          ]}
        />

        {/* transport: WMP's predefined buttons enable themselves from player availability */}
        <ImageButton
          x={100}
          y={167}
          img={I["m_stop_no.png"]}
          hover={I["m_stop_hov.gif"]}
          down={I["m_stop_do.png"]}
          enabled={stopAvailable}
          tooltip="Stop"
          onClick={() => {
            click()
            player.stop()
          }}
        />
        <ImageButton
          x={129}
          y={163}
          img={I["m_play_no.png"]}
          hover={I["m_play_hov.gif"]}
          down={I["m_play_do.png"]}
          enabled={!playing}
          tooltip="Play"
          onClick={() => {
            click()
            player.play()
          }}
        />
        <ImageButton
          x={129}
          y={163}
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
        <ImageButton
          x={164}
          y={166}
          img={I["m_prev_no.png"]}
          hover={I["m_prev_hov.gif"]}
          down={I["m_prev_do.png"]}
          enabled={!!player.playlist}
          tooltip="Previous"
          onClick={() => {
            click()
            player.previous()
          }}
        />
        <ImageButton
          x={193}
          y={166}
          img={I["m_next_no.png"]}
          hover={I["m_next_hov.gif"]}
          down={I["m_next_do.png"]}
          enabled={!!player.playlist}
          tooltip="Next"
          onClick={() => {
            click()
            player.next()
          }}
        />

        <ButtonGroup
          x={113}
          y={219}
          img={I["m_bot1_no.png"]}
          hover={I["m_bot1_hov.gif"]}
          down={I["m_bot1_do.png"]}
          map={M["m_bot1_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: showHide(views.info, "T3 Information"),
              onClick: () => {
                windowSound()
                views.toggle("info")
              },
            },
            {
              color: "0033ff",
              tooltip: "Open Media File",
              onClick: () => {
                windowSound()
                views.openLibrary()
              },
            },
          ]}
        />
        {/* mainSet3: the group's own onClick plays window.wav for every element */}
        <ButtonGroup
          x={175}
          y={205}
          img={I["m_bot2_no.png"]}
          hover={I["m_bot2_hov.gif"]}
          down={I["m_bot2_do.png"]}
          map={M["m_bot2_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: showHide(views.eq, "Equalizer"),
              onClick: () => {
                windowSound()
                views.toggle("eq")
              },
            },
            {
              color: "0033ff",
              tooltip: showHide(views.pl, "Playlist"),
              onClick: () => {
                windowSound()
                views.toggle("pl")
              },
            },
            {
              color: "0066ff",
              tooltip: showHide(views.vis, "Visualizations"),
              onClick: () => {
                windowSound()
                views.toggle("vis")
              },
            },
          ]}
        />

        <ImageButton
          x={211}
          y={260}
          img={I["m_switch_no.png"]}
          hover={I["m_switch_hov.png"]}
          down={I["m_switch_do.png"]}
          tooltip="Switch To Mini Mode"
          onClick={onMini}
        />

        <ImageButton
          x={194}
          y={141}
          img={I["m_mute_no.png"]}
          hover={I["m_mute_hov.gif"]}
          down={I["m_mute_do.png"]}
          hoverDown={I["m_mute_do_hov.png"]}
          isDown={player.mute}
          tooltip="Mute"
          downTooltip="Sound"
          onClick={() => {
            click()
            player.setMute(!player.mute)
          }}
        />
        <ImageButton
          x={217}
          y={146}
          img={I["vol_inc_no.png"]}
          hover={I["vol_inc_hov.gif"]}
          down={I["vol_inc_do.png"]}
          tooltip="Increase Volume"
          onClick={() => {
            click()
            player.setVolume(volumeUp(player.volume))
            player.setMute(false)
          }}
        />
        <ImageButton
          x={221}
          y={194}
          img={I["vol_dec_no.png"]}
          hover={I["vol_dec_hov.gif"]}
          down={I["vol_dec_do.png"]}
          tooltip="Decrease Volume"
          onClick={() => {
            click()
            player.setVolume(volumeDown(player.volume))
            player.setMute(false)
          }}
        />
        <CustomSlider
          x={224}
          y={128}
          img={I["vol.png"]}
          pos={P["vol_map.png"]}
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
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(volumeUp(player.volume))
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(volumeDown(player.volume))
            if (e.key.startsWith("Arrow")) player.setMute(false)
          }}
        />

        <ImageButton
          x={228}
          y={105}
          img={I["m_shutter_no.png"]}
          hover={I["m_shutter_hov.png"]}
          down={I["m_shutter_do.png"]}
          isDown={shutter.down}
          tooltip="Close Shutter"
          downTooltip="Open Shutter"
          onClick={toggleShutter}
        />
      </Layer>

      {/* mainPlaybackAnim */}
      <Layer x={126} y={213} z={22} img={I[mouth]} passThrough />

      <Clock seconds={clockSeconds} elapsed={showElapsed} onToggle={() => setShowElapsed((e) => !e)} />

      {/* shutterSub is passThrough: with the iris closed, the controls under it still take clicks.
          The closed still sits under the animation so the close GIF stays visible. */}
      <Layer x={82} y={104} z={33} w={157} h={154}>
        {shutter.staticVisible && <Picture img={I["shutter_static.png"]} style={{ position: "absolute" }} />}
        <Picture key={shutter.key} img={I[shutter.img]} style={{ position: "absolute" }} />
      </Layer>

      {/* lightAnims: LEDs dark for 3 s, then a light chase; the last frame is transparent. */}
      <Layer x={50} y={1} z={33} w={254} h={328}>
        <Picture img={I["intro_anim.gif"]} playing={powered} style={{ position: "absolute" }} />
      </Layer>
    </div>
  )
}

const GLYPH = 14

/**
 * The glyph clock (wms:113-130): a sign cell and four digit cells, each a 14x15 window onto
 * time.png (0-9, blank, "-"). DrawTimeNormalView() slides each strip to -digit*14, so digits
 * outside 0..11 (negative remaining time, 100+ minutes) slide the strip out of the window.
 * Clicking any cell toggles elapsed / remaining time (SetTimeShowState).
 */
function Clock({ seconds, elapsed, onToggle }: { seconds: number | null; elapsed: boolean; onToggle: () => void }) {
  const digits = seconds === null ? [0, 0, 0, 0] : seekDigits(seconds)
  const cells = [
    { x: 0, glyph: elapsed ? 10 : 11 },
    { x: 14, glyph: digits[0] },
    { x: 28, glyph: digits[1] },
    { x: 47, glyph: digits[2] },
    { x: 61, glyph: digits[3] },
  ]
  return (
    <Layer x={115} y={146} z={30} w={75} h={15}>
      {cells.map((c) => (
        <DigitCell key={c.x} x={c.x} w={GLYPH} h={15} img={I["time.png"]} digit={c.glyph} hidden onClick={onToggle} />
      ))}
    </Layer>
  )
}
