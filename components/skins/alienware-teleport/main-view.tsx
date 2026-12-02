"use client"

// Alienware Teleport main window (alienware_dl.wms <view id="mainView">, 368x426; the art is
// 339x329): the white teleporter disc, its shutter GIFs, coolant chambers and morphing LCD.

import { useRef, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { seekDigits } from "@/components/wmp/digits"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys, useViewTimer } from "@/components/wmp/timers"
import type { PlayState } from "@/contexts/player-context"
import type { SkinProps } from "../types"
import { assets, type ImageName, type SoundName } from "./assets.gen"

const I = assets.images
const M = assets.maps
const P = assets.positions

export const MAIN_W = 368
export const MAIN_H = 426
/** main_back.png: the visible disc inside the 368x426 view. */
export const ART_W = 339
export const ART_H = 329

type ShutterBg = "m_anim_shutter_static.png" | "m_anim_shutter_open.gif" | "m_anim_shutter_close.gif"

type Shutter = {
  /** shutterSub.backgroundImage (restarted by `key` on every assignment). */
  bg: ShutterBg
  key: number
  /** shutterStatic.visible */
  staticCover: boolean
  /** mainBackGroup1.visible */
  group1: boolean
  /** btnShutter.upToolTip: unset until the first toggle. */
  tip: string | undefined
}

/** onChangeMainPlayerState()'s targets: the colon and coolant fades, the hidden switch. */
type Chamber = {
  playState: PlayState
  /** pref coolAnim (reset to "true" on every skin load and on stop). */
  coolAnim: boolean
  /** mainAnimCoolantChamber.alphaBlendTo(255 | 0, 500) */
  coolant: boolean
  /** timeColon.alphaBlendTo(255 | 0, 500) */
  colon: boolean
  /** animTriggerGroup.visible */
  trigger: boolean
  /** animTrigger.down (sticky, starts down) */
  triggerDown: boolean
}

const stopAvailable = (s: PlayState) => s === "playing" || s === "paused" || s === "buffering"

/** alienware.js onChangeMainPlayerState(), statement for statement (preview items count as audio). */
function onChangeMainPlayerState(c: Chamber, playState: PlayState): Chamber {
  const n = { ...c, playState }
  switch (playState) {
    case "paused":
      n.colon = false
      n.coolant = false
      break
    case "playing":
      n.colon = true
      if (n.coolAnim) {
        n.trigger = true
        n.coolant = true
      } else {
        // Quirk: with the coolant switched off, the next track hides the switch itself.
        n.coolant = false
        n.trigger = false
      }
      break
    // case 8 (MediaEnded): return. The kit goes straight on to the next track.
  }
  if (!stopAvailable(playState)) {
    n.colon = false
    n.coolAnim = true
    n.coolant = false
  }
  return n
}

type Views = {
  pl: boolean
  eq: boolean
  vis: boolean
  info: boolean
  album: boolean
  toggle: (view: "pl" | "eq" | "vis" | "info" | "album") => void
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
  const playing = player.playState === "playing"
  const [shutter, setShutter] = useState<Shutter>({
    bg: "m_anim_shutter_static.png",
    key: 0,
    staticCover: false,
    group1: false,
    tip: undefined,
  })
  const machine = useRef({ shutterStatus: false, shutter })
  // mainView timerInterval="1000" onTimer="introStart()"
  const [introTimer, setIntroTimer] = useState(1000)

  const [chamber, setChamber] = useState<Chamber>(() =>
    onChangeMainPlayerState(
      { playState: player.playState, coolAnim: true, coolant: false, colon: true, trigger: false, triggerDown: true },
      player.playState,
    ),
  )
  // PlayState_onchange="onChangeMainPlayerState()"
  if (chamber.playState !== player.playState) setChamber(onChangeMainPlayerState(chamber, player.playState))

  // alienware.js toggleShutter(), statement for statement.
  const toggleShutter = () => {
    const m = machine.current
    const s = { ...m.shutter }
    if (m.shutterStatus) {
      s.bg = "m_anim_shutter_close.gif"
      s.key++
      // The cover appears under the close GIF: every frame of the GIF covers it exactly and the
      // last one is transparent, so the whole 11.5 s "teleport out" plays before the cover shows.
      s.staticCover = true
      s.group1 = false
      m.shutterStatus = !m.shutterStatus
      playSound("outro.wav") // checkSoundPref()
      s.tip = "Open Shutter"
    } else {
      s.bg = "m_anim_shutter_open.gif"
      s.key++
      s.staticCover = false
      // The controls come back at once, under the 13.4 s opening GIF (shutterSub is passThrough).
      s.group1 = true
      m.shutterStatus = !m.shutterStatus
      playSound("intro.wav")
      s.tip = "Close Shutter"
    }
    m.shutter = s
    setShutter(s)
  }

  // introStart(): the shutter opens 1 s after load, whatever is playing. With skin sounds on it
  // waits for the first click, so intro.wav isn't blocked.
  useViewTimer(powered || !soundFx ? introTimer : 0, () => {
    toggleShutter()
    setChamber((c) => ({ ...c, coolAnim: true }))
    setIntroTimer(0)
  })

  // toggleCoolantChamberAnim()
  const toggleCoolant = () =>
    setChamber((c) =>
      c.coolAnim
        ? { ...c, coolAnim: false, coolant: false, triggerDown: false }
        : { ...c, coolAnim: true, coolant: true, triggerDown: true },
    )

  // onHotKeyPress(): Winamp keys.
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
        // openMediaFile() is called without its 'file' argument, so L does nothing.
        break
    }
  })

  // VOL / SEEK labels pulse in while the pointer is over their slider (alphaBlendTo(255|0, 500)).
  const [volText, setVolText] = useState(false)
  const [seekText, setSeekText] = useState(false)

  const canStop = stopAvailable(player.playState)
  const duration = player.duration
  const position = canStop ? player.position : 0
  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`
  const window_ = (fn: () => void) => () => {
    playSound("window.wav")
    fn()
  }
  const button = (fn: () => void) => () => {
    playSound("button.wav")
    fn()
  }

  // updateMetadata(): "<status> - <author> - <name>" while open, else "<author> - <name>".
  const author = player.current?.artist.name ?? ""
  const name = player.current?.song.title ?? ""
  const open = player.mediaOpen && player.status !== "Ready"
  const metadata = !player.current
    ? ""
    : `${open && player.status ? `${player.status} - ` : ""}${author ? `${author} - ` : ""}${name}`

  return (
    <div style={{ position: "relative", width: MAIN_W, height: MAIN_H }}>
      <Layer z={5} img={I["main_back.png"]} shaped />

      {/* mainAnimCoolantChamber: blue coolant flowing through the three glass arcs. */}
      <Layer
        x={39}
        y={28}
        z={5}
        img={I["m_anim_coolant.gif"]}
        opacity={chamber.coolant ? 1 : 0}
        fadeMs={500}
        passThrough
      />

      {/* mainBackGroup1: everything but the upper-right buttons, shown while open. */}
      <Layer z={6} w={ART_W} h={ART_H} visible={shutter.group1}>
        <ButtonGroup
          x={61}
          y={66}
          img={I["m_set2_no.png"]}
          hover={I["m_set2_hov.gif"]}
          down={I["m_set2_do.png"]}
          map={M["m_set2_map.png"]}
          elements={[
            { color: "0000ff", tooltip: showHide(views.vis, "Visualizations"), onClick: window_(() => views.toggle("vis")) },
            { color: "0033ff", tooltip: showHide(views.eq, "Equalizer"), onClick: window_(() => views.toggle("eq")) },
            { color: "0066ff", tooltip: showHide(views.pl, "Playlist"), onClick: window_(() => views.toggle("pl")) },
            { color: "0099ff", tooltip: "Open Media File", onClick: button(views.openLibrary) },
          ]}
        />

        <CustomSlider
          x={134}
          y={86}
          img={I["volume.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
          onHover={() => setVolText(true)}
          onLeave={() => setVolText(false)}
          tooltip="Volume"
          onKeyDown={(e) => {
            // onVolKeyPress(): arrows +-5, and always unmute.
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(Math.min(100, player.volume + 5))
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(Math.max(0, player.volume - 5))
            player.setMute(false)
          }}
        />
        <Layer x={159} y={119} img={I["volume_text_hov.gif"]} opacity={volText ? 1 : 0} fadeMs={500} passThrough />

        {/* The mute button sits in the hole of the volume arc. */}
        <ImageButton
          x={161}
          y={93}
          img={I["m_mute_no.png"]}
          hover={I["m_mute_hov.gif"]}
          down={I["m_mute_do.png"]}
          hoverDown={I["m_mute_do_hov.gif"]}
          isDown={player.mute}
          tooltip="Mute"
          downTooltip="Sound"
          onClick={button(() => player.setMute(!player.mute))}
        />

        {/* seek.png is a vertical strip of 60 frames (86x10 each); the frame follows the drag. */}
        <CustomSlider
          x={140}
          y={154}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          layout="vertical"
          max={duration}
          value={position}
          onCommit={(v) => player.seek(v)}
          onHover={() => setSeekText(true)}
          onLeave={() => setSeekText(false)}
          tooltip="Seek"
          onKeyDown={(e) => {
            // onSeekKeyPress(): arrows jump 10 s while media is open.
            if (!duration) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(Math.max(0, player.position - 10))
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.seek(Math.min(duration, player.position + 10))
          }}
        />
        <Layer x={113} y={154} img={I["seek_text_hov.gif"]} opacity={seekText ? 1 : 0} fadeMs={500} passThrough />

        {/* btnInfo: the logo morphs into a glowing alien head on hover and opens "About Alienware". */}
        <ImageButton
          x={108}
          y={176}
          img={I["m_logo_no.gif"]}
          hover={I["m_logo_hov.gif"]}
          down={I["m_logo_no.gif"]}
          tooltip={showHide(views.info, "Alienware Information")}
          onClick={window_(() => views.toggle("info"))}
        />

        <ButtonGroup
          x={112}
          y={213}
          z={2}
          img={I["m_set3_no.png"]}
          hover={I["m_set3_hov.gif"]}
          down={I["m_set3_do.png"]}
          map={M["m_set3_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Previous", enabled: !!player.playlist, onClick: button(player.previous) },
            { color: "0033ff", tooltip: "Stop", enabled: canStop, onClick: button(player.stop) },
            { color: "0066ff", tooltip: "Play", enabled: !playing, onClick: button(player.play) },
            { color: "0099ff", tooltip: "Next", enabled: !!player.playlist, onClick: button(player.next) },
          ]}
        />
        {/* visible="wmpenabled:player.controls.pause": covers the play glyph while playing. */}
        <ButtonGroup
          x={170}
          y={221}
          z={3}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.gif"]}
          down={I["m_pause_do.png"]}
          map={M["m_pause_map.png"]}
          visible={playing}
          elements={[{ color: "0066ff", tooltip: "Pause", onClick: button(player.pause) }]}
        />

        {/* Port addition: clicking the metadata toggles the album window. Its click area is cut to
            the text line (WMP's box was 30 high, over the logo button), so it takes only the logo
            image's top 4 rows. */}
        <SkinText
          x={101}
          y={167}
          w={138}
          h={13}
          value={metadata}
          font="Tahoma"
          sizePt={8}
          color="#1da0fe"
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={views.album ? "Hide Album Info" : "Show Album Info"}
          onClick={() => views.toggle("album")}
        />
      </Layer>

      {/* mainBackGroup2: always there; the closed cover has a cut-out for these four buttons. */}
      <Layer z={6} w={ART_W} h={ART_H}>
        <ButtonGroup
          x={202}
          y={66}
          img={I["m_set1_no.png"]}
          hover={I["m_set1_hov.gif"]}
          down={I["m_set1_do.png"]}
          map={M["m_set1_map.png"]}
          elements={[
            { color: "0000ff", tooltip: shutter.tip, onClick: toggleShutter },
            { color: "0033ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "0066ff", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "0099ff", tooltip: "Close", onClick: windowManager.close },
          ]}
        />
        {/* Hidden switch: animTriggerGroup has a mapping image but no art. Its only hot pixels are
            the top glass coolant tube, and it appears once music plays. */}
        <ButtonGroup
          x={45}
          y={33}
          map={M["m_coolant_map.png"]}
          visible={chamber.trigger}
          elements={[
            {
              color: "0000ff",
              down: chamber.triggerDown,
              tooltip: chamber.triggerDown
                ? "Click to turn off coolant chamber animation"
                : "Click to turn on coolant chamber animation",
              onClick: toggleCoolant,
            },
          ]}
        />
      </Layer>

      <TimeDigits colon={chamber.colon} />

      {/* shutterSub (passThrough): the cover and the teleport GIFs. */}
      <Layer x={29} y={17} z={30} w={282} h={282}>
        {shutter.staticCover && (
          <Picture img={I["m_anim_shutter_static.png"]} style={{ position: "absolute", pointerEvents: "none" }} />
        )}
        <Picture key={shutter.key} img={I[shutter.bg]} style={{ position: "absolute", pointerEvents: "none" }} />
      </Layer>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------
// Time

/** The four digit cells of the (114,131) subview: x, clip width, digit image prefix. */
const CELLS = [
  { x: 0, w: 25, strip: "time1.png", prefix: "time1_" },
  { x: 25, w: 26, strip: "time2.png", prefix: "time2_" },
  { x: 61, w: 26, strip: "time3.png", prefix: "time3_" },
  { x: 87, w: 25, strip: "time4.png", prefix: "time4_" },
] as const

/**
 * drawSeekDigits(seconds) (the kit's seekDigits): each digit becomes a one-shot GIF that morphs
 * segment by segment into it, from below when counting up and from above (`_r`) when counting
 * down in remaining-time mode. Re-assigning the same image doesn't restart it. time1_10..time1_30
 * are copies of time1_0, so up to 309 minutes still draws.
 */
function seekDigitImages(seconds: number, remaining: boolean, duration: number): string[] {
  const dir = remaining ? "_r" : ""
  return seekDigits(remaining ? duration - seconds : seconds).map((d, i) => `${CELLS[i].prefix}${d}${dir}.gif`)
}

function TimeDigits({ colon }: { colon: boolean }) {
  const player = usePlayer()
  // seekStatus: saved by onCloseMain and restored by onLoadMain; elapsed time on first run.
  const [status, setStatus] = usePref(assets.id, "seekStatus", "false")
  const remaining = status === "true"
  const canStop = stopAvailable(player.playState)
  // seek.value follows player.controls.currentPosition (0 when stopped).
  const position = canStop ? player.position : 0
  // if(player.currentPlaylist.count==0) return;  -> the static strips stay up.
  const images = player.playlist ? seekDigitImages(position, remaining, player.duration) : null
  // SetTimeShowState()
  const toggle = () => setStatus(remaining ? "false" : "true")
  const tooltip = remaining ? "Click to show elapsed time" : "Click to show remaining time"

  return (
    <div style={{ position: "absolute", left: 114, top: 131, zIndex: 15, pointerEvents: "none" }}>
      {CELLS.map((c, i) => {
        const name = images?.[i] as ImageName | undefined
        const img = name ? I[name] : I[c.strip]
        return (
          <div
            key={i}
            role={i === 0 ? "button" : undefined}
            aria-label={i === 0 ? `${remaining ? "Remaining" : "Elapsed"} time. ${tooltip}` : undefined}
            aria-hidden={i === 0 ? undefined : true}
            title={tooltip}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={toggle}
            style={{
              position: "absolute",
              left: c.x,
              top: 0,
              width: c.w,
              height: 23,
              overflow: "hidden",
              pointerEvents: "auto",
              cursor: "default",
            }}
          >
            {/* A digit past the last image (negative remaining time, 310+ minutes) draws nothing. */}
            {img && <Picture key={name ?? c.strip} img={img} style={{ position: "absolute", left: 0, top: 0 }} />}
          </div>
        )
      })}
      {/* timeColon: blinks, and fades in while playing. */}
      <Layer x={51} img={I["time_colon.gif"]} opacity={colon ? 1 : 0} fadeMs={500} passThrough />
    </div>
  )
}
