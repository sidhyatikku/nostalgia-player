"use client"

// Need For Speed Underground main window (nfs.wms <view id="mainView">, 300x298): a tachometer
// cluster whose needles are the volume and seek sliders, with an ignition intro, a split-disc
// shutter that turns the lights off, and the HTCP colour button.

import { useEffect, useRef, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { blend, fadeStyle, type Blend } from "@/components/wmp/motion"
import { usePref } from "@/components/wmp/prefs"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys, useLater, useViewTimer } from "@/components/wmp/timers"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { getHtcpID, htcpTimer, loadTimerStatus, META_COLOR, saveTimerStatus, setHtcpID } from "./htcp"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const P = assets.positions
const ID = assets.id

type SoundName = keyof typeof assets.sounds
type ImageName = keyof typeof I
export type SideView = "pl" | "eq" | "vis" | "info" | "album"

/** Dead 2003 link, sent to the Internet Archive. */
const NFS_SITE = "https://web.archive.org/web/2004/http://www.needforspeed.com/"

type Visual = {
  /** introAnim.backgroundImage */
  intro: "intro_static.png" | "intro_anim.gif"
  introKey: number
  introAlpha: Blend
  /** shutterLight: the grey "lights off" copy of the dial. */
  light: Blend
  /** shutterSub frame, shutter_f01 (closed) .. shutter_f012 (gone). */
  shutterFrame: number
  shutterDown: boolean
  shutterEnabled: boolean
  /** mainBackFrame2.visible: needles, logo, title and LCD. */
  display: boolean
}

const INITIAL: Visual = {
  intro: "intro_static.png",
  introKey: 0,
  introAlpha: blend(255),
  light: blend(255),
  shutterFrame: 12,
  shutterDown: false,
  shutterEnabled: true,
  display: true,
}

/** htcpStartup() (js:960-1013): which mainBack layers start opaque for a colour id. */
function startupLayers(id: number): Blend[] {
  const layers = Array.from({ length: 8 }, () => blend(0))
  if (id >= 1 && id <= 5) layers[id + 1] = blend(255)
  if (id === 6) layers[6] = layers[7] = blend(255)
  return layers
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  powered: boolean
  /** checkSoundPref(): plays only while the skin's soundFX preference is on. */
  playSound: (name: SoundName) => void
  views: Record<SideView, boolean> & { toggle: (view: SideView) => void; openLibrary: () => void }
}

export function MainView({ windowManager, powered, playSound, views }: MainViewProps) {
  const player = usePlayer()
  const later = useLater()

  // ----- intro + shutter (nfs.js toggleShutter, js:771-841) -----------------------------------
  const [visual, setVisual] = useState<Visual>(INITIAL)
  const [timer, setTimer] = useState(1500) // mainView timerInterval="1500" onTimer="toggleShutter()"
  const machine = useRef({
    introTimer: false,
    alphaIntroTimer: false,
    alphaIntroFade: false,
    shutterStatus: false,
    shutterLightStatus: false,
    frameCount: 12,
    visual: INITIAL,
  })

  const commit = (v: Visual, interval: number) => {
    machine.current.visual = v
    setVisual(v)
    setTimer(interval)
  }

  const toggleShutter = () => {
    const m = machine.current
    const v = { ...m.visual }
    let t: number
    if (!m.introTimer) {
      v.intro = "intro_anim.gif"
      v.introKey++
      playSound("intro4.wav")
      t = 5000
      m.introTimer = true
      m.shutterStatus = true
      m.shutterLightStatus = true
      return commit(v, t)
    }
    if (!m.alphaIntroTimer) {
      v.light = blend(0, 500)
      t = 1000
      m.alphaIntroFade = false
      m.alphaIntroTimer = true
      return commit(v, t)
    }
    if (!m.alphaIntroFade) {
      v.introAlpha = blend(0, 500)
      t = 0
      m.alphaIntroFade = true
      return commit(v, t)
    }
    if (!m.shutterStatus) {
      m.frameCount++
      v.shutterFrame = m.frameCount
      t = 50
      v.shutterDown = false
      v.display = true
      v.shutterEnabled = false
      if (!m.shutterLightStatus) {
        v.light = blend(0, 500)
        m.shutterLightStatus = !m.shutterLightStatus
      }
      if (m.frameCount === 12) {
        t = 0
        v.shutterEnabled = true
        m.shutterStatus = !m.shutterStatus
      }
    } else {
      m.frameCount--
      v.shutterFrame = m.frameCount
      t = 50
      v.shutterDown = true
      v.shutterEnabled = false
      if (m.shutterLightStatus) {
        v.light = blend(255, 500)
        m.shutterLightStatus = !m.shutterLightStatus
      }
      if (m.frameCount === 1) {
        v.display = false
        t = 0
        v.shutterEnabled = true
        m.shutterStatus = !m.shutterStatus
      }
    }
    commit(v, t)
  }

  // The intro waits for the first click/keypress on the page so intro4.wav isn't blocked.
  useViewTimer(powered ? timer : 0, toggleShutter)

  // ----- HTCP colour phasing (htcpStartup / htcpMain / htcpCheck, js:956-1098) ---------------
  const [layers, setLayers] = useState(() => startupLayers(getHtcpID()))
  const [metaColor, setMetaColor] = useState(() => META_COLOR[getHtcpID()] ?? META_COLOR[7])
  const htcp = useRef({ mainStatus: 1, htcpStatus: 0, layers: startupLayers(getHtcpID()) })

  const setLayer = (n: number, a: Blend) => {
    const next = [...htcp.current.layers]
    next[n] = a
    htcp.current.layers = next
    setLayers(next)
  }

  /** onEndAlphaBlend="htcpCheck()" on mainBack2..7. */
  const htcpCheck = () => {
    const h = htcp.current
    h.htcpStatus++
    if (h.htcpStatus === 7) h.htcpStatus = 0
  }

  /** mainBackN.alphaBlendTo(a, ms): fires onEndAlphaBlend after ms, even if nothing changed. */
  const alphaBlendTo = (n: number, a: number, ms: number) => {
    setLayer(n, blend(a, ms))
    later(htcpCheck, ms)
  }

  const htcpMain = () => {
    const h = htcp.current
    const mainTimer = htcpTimer()
    if (loadTimerStatus() !== "true") return
    if (h.mainStatus >= 1 && h.mainStatus <= 6 && h.htcpStatus === h.mainStatus - 1) {
      const k = h.mainStatus
      alphaBlendTo(k + 1, 255, mainTimer)
      h.mainStatus++
      setHtcpID(k)
      setMetaColor(META_COLOR[k])
    } else if (h.mainStatus === 7 && h.htcpStatus === 6) {
      alphaBlendTo(7, 0, mainTimer)
      h.mainStatus = 1
      setHtcpID(7)
      setMetaColor(META_COLOR[7])
      for (let n = 2; n <= 6; n++) setLayer(n, blend(0))
    }
    // A click while the previous fade is still running matches no branch: it is ignored.
  }

  /** colorPlayer() (js:862-867): the "Change Skin Color" button. */
  const colorPlayer = () => {
    saveTimerStatus("true")
    htcpMain()
    saveTimerStatus("false")
  }

  // mainStartUp(): htcpSetTimerStatus(); ... loadMainPrefs() -> htcpStartup(). Deferred a tick so
  // React's dev double-mount can't run it twice (it reads and writes htcpTimerStatus).
  useEffect(() => {
    const id = window.setTimeout(() => {
      const h = htcp.current
      const mainColor = getHtcpID()
      h.layers = startupLayers(mainColor)
      setLayers(h.layers)
      h.mainStatus = mainColor
      h.htcpStatus = mainColor - 1
      setMetaColor(META_COLOR[mainColor])
      // htcpMain() only acts if the previous session left htcpTimerStatus "true" (it did unless
      // the colour button was clicked); otherwise the 7 -> 1 wrap is left for the first click.
      htcpMain()
      saveTimerStatus("true")
    }, 0)
    return () => window.clearTimeout(id)
    // Runs once, like the view's onLoad.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ----- time display (drawSeekDigits / SetTimeShowState, js:203-249) ------------------------
  // seekStatus true = elapsed. loadMainPrefs() loads it inverted and toggles once, so with no
  // saved preference the LCD starts as a countdown.
  const [seekStatusPref, setSeekStatusPref] = usePref(ID, "seekStatus", "false")
  const elapsed = seekStatusPref === "true"
  const setTimeShowState = () => setSeekStatusPref(String(!elapsed))

  const [seekDrag, setSeekDrag] = useState<number | null>(null)
  const [seekTip, setSeekTip] = useState("Seek")
  const [volTip, setVolTip] = useState("Volume")

  // viewHotKeys() (js:264-293): Winamp keys, plus L for "open".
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
        views.openLibrary()
        break
    }
  })

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  // updateMetadata('status'): "<status> - <author> - <name>", only once media is open.
  const metadata = player.mediaOpen
    ? [player.status, player.current?.artist.name, player.current?.song.title].filter(Boolean).join(" - ")
    : ""
  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`
  const click = (fn: () => void) => () => {
    playSound("button.wav")
    fn()
  }

  // drawSeekDigits(seek.value): follows the needle, including while it is being dragged.
  const seekValue = seekDrag ?? player.position
  const seconds = Math.max(0, Math.floor(elapsed ? seekValue : player.duration - seekValue))

  return (
    <div style={{ position: "relative", width: 300, height: 298 }}>
      {/* mainBack1..7: the seven HTCP colour schemes, cross-faded on top of each other */}
      <Layer z={1} img={I["main_back_1.png"]} shaped />
      {[2, 3, 4, 5, 6, 7].map((n) => (
        <Layer
          key={n}
          z={n}
          img={I[`main_back_${n}.png` as ImageName]}
          shaped
          style={fadeStyle(layers[n])}
        />
      ))}
      <Layer x={21} y={32} z={8} img={I["shutter_light.png"]} shaped style={fadeStyle(visual.light)} />

      {/* mainBackFrame: window and view buttons, always visible */}
      <Layer z={10} w={300} h={298}>
        <ImageButton
          x={44}
          y={37}
          img={I["m_min_no.png"]}
          hover={I["m_min_hov.png"]}
          down={I["m_min_do.png"]}
          tooltip="Minimize"
          onClick={click(windowManager.minimize)}
        />
        <ImageButton
          x={55}
          y={11}
          img={I["m_full_no.png"]}
          hover={I["m_full_hov.png"]}
          down={I["m_full_do.png"]}
          tooltip="Return To Full Mode"
          onClick={windowManager.openSkinChooser}
        />
        <ImageButton
          x={87}
          y={10}
          img={I["m_close_no.png"]}
          hover={I["m_close_hov.png"]}
          down={I["m_close_do.png"]}
          tooltip="Close"
          onClick={windowManager.close}
        />
        <ImageButton
          x={64}
          y={52}
          z={5}
          img={I["m_open_no.png"]}
          hover={I["m_open_hov.png"]}
          down={I["m_open_do.png"]}
          tooltip="Open Media File"
          onClick={click(views.openLibrary)}
        />
        <ImageButton
          x={37}
          y={86}
          img={I["m_vis_no.png"]}
          hover={I["m_vis_hov.png"]}
          down={I["m_vis_do.png"]}
          tooltip={showHide(views.vis, "Visualizations")}
          onClick={click(() => views.toggle("vis"))}
        />
        <ImageButton
          x={27}
          y={126}
          img={I["m_pl_no.png"]}
          hover={I["m_pl_hov.png"]}
          down={I["m_pl_do.png"]}
          tooltip={showHide(views.pl, "Playlist")}
          onClick={click(() => views.toggle("pl"))}
        />
        <ImageButton
          x={32}
          y={168}
          img={I["m_eq_no.png"]}
          hover={I["m_eq_hov.png"]}
          down={I["m_eq_do.png"]}
          tooltip={showHide(views.eq, "Equalizer")}
          onClick={click(() => views.toggle("eq"))}
        />
      </Layer>

      {/* mainBackFrame2: the dial's live contents, hidden while the shutter is shut */}
      <Layer z={10} w={300} h={298} visible={visual.display}>
        <SkinText
          x={62}
          y={117}
          w={177}
          h={30}
          value={metadata}
          font="Arial"
          sizePt={8}
          bold
          color={metaColor}
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={showHide(views.album, "Album Info")}
          onClick={() => views.toggle("album")}
        />
        {/* The needles are vertical film strips stored max first (their top frames point at 100
            and 8, the gauges' maxima), while both position maps run black = min on the left. */}
        <CustomSlider
          x={81}
          y={65}
          img={I["volume.png"]}
          order="max-first"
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
            // volKey(): Right/Up +5, Left/Down -5, and always unmute.
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(Math.min(100, player.volume + 5))
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(Math.max(0, player.volume - 5))
            if (e.key.startsWith("Arrow")) player.setMute(false)
          }}
        />
        {/* The Underground logo is a button: the "EA GAMES" sting and the NFS website. */}
        <ImageButton
          x={58}
          y={134}
          z={13}
          img={I["m_logo_no.png"]}
          hover={I["m_logo_hov.png"]}
          down={I["m_logo_no.png"]}
          tooltip="Visit The Need For Speed Website"
          onClick={() => {
            playSound("eagames.wav")
            openExternal(NFS_SITE)
          }}
        />
        <CustomSlider
          x={71}
          y={164}
          z={10}
          img={I["seek.png"]}
          order="max-first"
          pos={P["seek_map.png"]}
          max={player.duration}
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
            // seekKey(): Left/Down -10 s, Right/Up +10 s, only while media is open.
            if (!player.mediaOpen || !player.duration) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(Math.max(0, player.position - 10))
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.seek(Math.min(player.duration, player.position + 10))
          }}
        />
        <Layer x={108} y={102} z={11} img={I["vol_seek_mat.png"]} passThrough />
        <Lcd seconds={seconds} remaining={!elapsed} onToggle={setTimeShowState} />
      </Layer>

      {/* mainBackFrame3: transport, colour, info and shutter */}
      <Layer z={10} w={300} h={298}>
        <ImageButton
          x={240}
          y={100}
          img={I["m_next_no.png"]}
          hover={I["m_next_hov.png"]}
          down={I["m_next_do.png"]}
          enabled={!!player.playlist}
          tooltip="Next"
          onClick={click(player.next)}
        />
        <ImageButton
          x={244}
          y={142}
          img={I["m_stop_no.png"]}
          hover={I["m_stop_hov.png"]}
          down={I["m_stop_do.png"]}
          enabled={stopAvailable}
          tooltip="Stop"
          onClick={click(player.stop)}
        />
        <ImageButton
          x={234}
          y={182}
          img={I["m_play_no.png"]}
          hover={I["m_play_hov.png"]}
          down={I["m_play_do.png"]}
          enabled={!playing}
          tooltip="Play"
          onClick={click(player.play)}
        />
        <ImageButton
          x={234}
          y={182}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.png"]}
          down={I["m_pause_do.png"]}
          visible={playing}
          tooltip="Pause"
          onClick={click(player.pause)}
        />
        <ImageButton
          x={208}
          y={217}
          img={I["m_prev_no.png"]}
          hover={I["m_prev_hov.png"]}
          down={I["m_prev_do.png"]}
          enabled={!!player.playlist}
          tooltip="Previous"
          onClick={click(player.previous)}
        />
        <ImageButton
          x={194}
          y={269}
          img={I["m_color_no.png"]}
          hover={I["m_color_hov.png"]}
          down={I["m_color_do.png"]}
          tooltip="Change Skin Color"
          onClick={() => {
            playSound("button.wav")
            colorPlayer()
          }}
        />
        {/* updateToolTip('inViewer', ...): the wrong preference name, so it always says "Show". */}
        <ImageButton
          x={215}
          y={257}
          img={I["m_info_no.png"]}
          hover={I["m_info_hov.png"]}
          down={I["m_info_do.png"]}
          tooltip="Show Need For Speed Information"
          onClick={click(() => views.toggle("info"))}
        />
        {/* Sticky: `down` flips before onClick runs. During the intro each click runs the next
            intro step, so it doubles as an intro fast-forward. */}
        <ImageButton
          x={237}
          y={242}
          img={I["m_shutter_no.png"]}
          hover={I["m_shutter_hov.png"]}
          down={I["m_shutter_do.png"]}
          isDown={visual.shutterDown}
          enabled={visual.shutterEnabled}
          tooltip="Close Shutter"
          downTooltip="Open Shutter"
          onClick={() => {
            machine.current.visual = { ...machine.current.visual, shutterDown: !machine.current.visual.shutterDown }
            playSound("shutter.wav")
            toggleShutter()
          }}
        />
      </Layer>

      {/* introAnim: the closed logo disc, then the ignition GIF, faded out at the end */}
      <Layer x={53} y={52} z={30} w={194} h={194} style={fadeStyle(visual.introAlpha)}>
        <Picture key={visual.introKey} img={I[visual.intro]} style={{ position: "absolute", pointerEvents: "none" }} />
      </Layer>
      <Layer x={54} y={52} z={40} img={I[`shutter_f0${visual.shutterFrame}.png` as ImageName]} passThrough />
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

/**
 * The LCD (wms:64-87): six hidden buttons. time1..time4 are 90 px digit strips seen through
 * 9 px windows and moved left by digit x 9 (drawSeekDigits); the colon and the minus sign sit
 * underneath. Any of them flips elapsed / remaining. No hand cursor: it's a secret toggle.
 */
function Lcd({ seconds, remaining, onToggle }: { seconds: number; remaining: boolean; onToggle: () => void }) {
  let s = seconds
  const d4 = s % 10
  s -= s % 10
  const d3 = (s % 60) / 10
  s -= s % 60
  s /= 60
  const d2 = s % 10
  s -= s % 10
  const d1 = s / 10
  const tip = remaining ? "Click to show elapsed time" : "Click to show remaining time"

  const cell = (key: string, left: number, img: ImageName, digit: number | null, tooltip?: string) => (
    <div
      key={key}
      role="button"
      aria-label={tooltip ?? "Toggle elapsed / remaining time"}
      title={tooltip}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onToggle}
      style={{
        position: "absolute",
        left,
        top: 0,
        width: 9,
        height: 14,
        backgroundImage: `url(${I[img].src})`,
        backgroundPosition: `${digit === null ? 0 : -digit * 9}px 0`,
        backgroundRepeat: "no-repeat",
        pointerEvents: "auto",
      }}
    />
  )

  return (
    <Layer x={120} y={168} z={30} w={59} h={14}>
      {cell("sign", 33, "time_sign.png", null)}
      {remaining && cell("dash", 0, "time_dash.png", null)}
      {cell("t1", 19, "time_1.png", d1, tip)}
      {cell("t2", 28, "time_2.png", d2, tip)}
      {cell("t3", 41, "time_3.png", d3, tip)}
      {cell("t4", 50, "time_4.png", d4, tip)}
    </Layer>
  )
}
