"use client"

// DaRkFuSsIoOn main window (Fussioon.wms <view id="mainView">, 550x400, wms:11-88): the pod's
// 263-frame intro, the controls drawer that folds back into the pod and out again, transport,
// the digit clock, and the "Viss" visualization porthole.

import { useEffect, useRef, useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ptToPx } from "@/components/wmp/geometry"
import { seekDigits } from "@/components/wmp/digits"
import { FrameCanvas } from "@/components/wmp/frames"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { fadeStyle, useAlphaBlends } from "@/components/wmp/motion"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useCatchUpTimer } from "@/components/wmp/timers"
import { useVisPreset, VIS_PRESETS, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets, type ImageName, type SoundName } from "./assets.gen"
import { EQ, POD } from "./frames"

const I = assets.images
const P = assets.positions

/**
 * The script sets `view.timerInterval = 50`, but WMP's view timer runs on the 15.625 ms system
 * tick, so it really fired every 4 ticks = 62.5 ms (measured by ear on Alienware Invader, whose
 * script this one is modelled on): the intro runs ~16.4 s, not 13.2 s.
 */
export const FRAME_MS = 62.5
/** The last pod frame; the next tick shows main_back.png (its twin with the controls lit). */
const LAST = POD.last
/** The closed pod: where the drawer stops when the controls are put away. */
const CLOSED = 183
/** mainBack.backgroundImage = "main_back.png". */
const MAIN_BACK = -1
/** Port only: frames that must be loaded before the intro (and its sounds) starts. */
const START_BUFFER = 64

/** TimerMainControles' intro cues (js:58-84): frame -> sound. */
const INTRO_CUES: Record<number, SoundName> = {
  1: "intro.wav",
  62: "inner.wav",
  101: "luz_3.wav",
  118: "06.wav",
  135: "06.wav",
  150: "06.wav",
  161: "05.wav",
  189: "luz_3.wav",
  206: "puerta_1.wav",
}

type Visual = {
  /** mainBack.backgroundImage: 0 = "" (nothing), a pod frame, or MAIN_BACK. */
  back: number
  /** BotonesPrincipales1.visible: the controls panel. */
  panel: boolean
  /** BotonesPrincipales2.visible: the "Open Controls" button on the closed pod. */
  reopen: boolean
  /** TiempoSig + tiempo1..4.visible: the clock. */
  clock: boolean
  /** diagonal.visible: the clock's "-" (remaining time) sign. */
  minus: boolean
  /** LuzArriba.visible: the two green capsule lights. */
  lights: boolean
  /** Viss.visible: the visualization porthole. */
  viss: boolean
}

const INITIAL: Visual = { back: 0, panel: false, reopen: false, clock: false, minus: false, lights: false, viss: false }

export type MainViews = {
  pl: boolean
  eq: boolean
  /** The album window (not in the original); the now-playing line toggles it. */
  album: boolean
  togglePl: () => void
  toggleEq: () => void
  toggleAlbum: () => void
  openLibrary: () => void
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  powered: boolean
  playSound: (name: SoundName) => void
  views: MainViews
}

/** A three-state button: Name_1.png (up), Name_2.png (hover), Name_3.png (down). */
const tri = (base: string) => ({
  img: I[`${base}_1.png` as ImageName],
  hover: I[`${base}_2.png` as ImageName],
  down: I[`${base}_3.png` as ImageName],
})

export function MainView({ windowManager, powered, playSound, views }: MainViewProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  const [visual, setVisual] = useState<Visual>(INITIAL)
  // mainView timerInterval="500" onTimer="TimerMainControles()"
  const [timer, setTimer] = useState(500)
  const machine = useRef({
    /** ConteoCuadros: the pod frame on screen. */
    conteo: 0,
    /** EstadoInicial: the intro has finished. */
    estadoInicial: false,
    /** ControlesEstado: the controls are put away (pod closed). */
    controlesEstado: false,
    /** Port only: the first frames have arrived and the intro is under way. */
    started: false,
    timer: 500,
    visual: INITIAL,
  })

  const playing = player.playState === "playing"
  // player.openState == 12 (MediaOpening): the kit reports a loading track as "buffering".
  const opening = player.playState === "buffering"

  // Stream the intro's frames from the start (the drawer reuses 183..263 later).
  useEffect(() => {
    if (!machine.current.estadoInicial) POD.want(1)
  }, [])

  const commit = (v: Visual) => {
    const m = machine.current
    m.visual = v
    setVisual(v)
    setTimer(m.timer)
  }

  const showControls = (v: Visual) => {
    v.panel = true
    v.reopen = false
    v.clock = true
    // Shown whatever the clock mode: see mostrarEstado below.
    v.minus = true
    v.lights = true
  }

  // dark.js TimerMainControles() (js:33-140), statement for statement. It is the intro's frame
  // tick, the "Close Controls" / "Open Controls" click handler, and the drawer's frame tick.
  const timerMainControles = () => {
    const m = machine.current
    const v = { ...m.visual }
    if (!m.estadoInicial) {
      // js:36-37: `if (ConteoCuadros == 0 && "false" == theme.loadPreference("playsound"))
      // ConteoCuadros = 263` would skip the intro, but nothing in the skin ever saves "playsound"
      // (a leftover of the Alienware Invader script it copies). It is off by one, too: the
      // increment below would then show the nonexistent frame 264, and the next ones, forever.
      if (m.conteo === LAST || playing || opening) {
        // Intro done, or media is playing / opening: straight to the open player (js:38-53).
        v.back = MAIN_BACK
        m.timer = 0
        m.estadoInicial = !m.estadoInicial
        showControls(v)
        m.conteo = LAST
        POD.want(CLOSED) // only the drawer's frames are still needed
        EQ.want(1) // and the equalizer's, in the background
        return commit(v)
      }

      // Port only: WMP read the frames off disk. Here the first START_BUFFER frames must have
      // arrived before the intro (and its sound) starts; until then, check again next tick.
      if (!m.started) {
        if (!POD.bufferedAhead(m.conteo + 1, START_BUFFER)) return
        m.started = true
      }

      m.conteo++
      v.back = m.conteo
      m.timer = FRAME_MS
      POD.setPlayhead(m.conteo)
      const cue = INTRO_CUES[m.conteo]
      if (cue) playSound(cue)
      return commit(v)
    }

    v.panel = false
    v.clock = false
    v.minus = false
    v.lights = false
    v.viss = false

    if (!m.controlesEstado) {
      // Putting the controls away: frames 262 -> 183.
      m.conteo--
      v.back = m.conteo
      m.timer = FRAME_MS
      if (m.conteo === CLOSED) {
        m.timer = 0
        m.controlesEstado = !m.controlesEstado
        v.panel = false
        v.reopen = true
      }
      if (m.conteo === 195) playSound("luz_3.wav")
      if (m.conteo === 262) playSound("puerta_1.wav")
    } else {
      // Getting them out again: frames 184 -> 263, then main_back.png.
      m.conteo++
      v.back = m.conteo
      m.timer = FRAME_MS
      if (m.conteo === LAST) {
        v.back = MAIN_BACK
        m.timer = 0
        m.controlesEstado = !m.controlesEstado
        showControls(v)
      }
      if (m.conteo === 189) playSound("luz_3.wav")
      if (m.conteo === 206) playSound("puerta_1.wav")
    }
    commit(v)
  }

  // The view timer. The intro has sound, so it waits for the first click (`powered`); when media
  // is already playing the first tick skips the intro silently, so there's nothing to wait for.
  useCatchUpTimer(timer, powered || playing, timerMainControles, () => machine.current.timer)

  // ---- The clock (js:186-267) -----------------------------------------------------------------
  // vwPlayer_OnLoad() calls onPlayStateChange() first, which ends in `none()`: a function that
  // exists nowhere (#132 is only constants), so the handler throws before MainLoad() runs. The
  // saved 'seekStatus' is never read back and mostrarEstado() never runs at load: the clock starts
  // in elapsed mode (seekStatus = true) with no tooltips, yet showing the controls sets the "-"
  // visible. So the pod opens on "-00:00" counting *up*; the first click on the digits switches
  // to remaining time (where the "-" belongs), the second back to a plain elapsed clock.
  const [clock, setClock] = useState<{ seekStatus: boolean; tip?: string }>({ seekStatus: true })
  const [seekDrag, setSeekDrag] = useState<number | null>(null)

  // mostrarEstado() (js:244-267)
  const mostrarEstado = () => {
    const seekStatus = !clock.seekStatus
    const m = machine.current
    m.visual = { ...m.visual, minus: !seekStatus }
    setVisual(m.visual)
    setClock({ seekStatus, tip: seekStatus ? "Remaining Time" : "Current Time" })
  }

  // DigitosSeek(seek.value) (js:221-240): it runs on every seek value change, including while
  // the slider is dragged, so the clock previews the drag. Its arithmetic is the kit's seekDigits.
  const seekValue = seekDrag ?? player.position
  const digits = seekDigits(clock.seekStatus ? seekValue : player.duration - seekValue)

  // ---- The Viss porthole (js:441-462) ---------------------------------------------------------
  // Visualization0Text shows the bound effect title until cambioViss() assigns "Effect: Preset".
  const [vissText, setVissText] = useState<string | null>(null)
  const [blends, blend] = useAlphaBlends({ vissText: 255 }, { read: "target" })
  const cambioViss = (index: number) => {
    blend.to("vissText", 255, 300)
    const p = VIS_PRESETS[index]
    setVissText(`${p.effect}: ${p.preset}`)
  }
  const step = (d: number) => (vis.index + d + VIS_PRESETS.length) % VIS_PRESETS.length

  const click = (fn: () => void) => () => {
    fn()
    playSound("click.wav")
  }

  const pauseAvailable = playing
  const playAvailable = !playing
  const stopAvailable = playing || player.playState === "paused" || opening
  const albumTip = views.album ? "Hide Album Info" : "Show Album Info"

  // Before the intro's first tick mainBack is empty. Port only: the first frame stands in as a
  // poster while we wait for the first click (or for the frames to arrive).
  const poster = visual.back === 0 && !playing && !opening ? 1 : 0
  const shown = visual.back === MAIN_BACK ? 0 : visual.back || poster
  const atRest = visual.back === MAIN_BACK || (visual.back === CLOSED && visual.reopen)

  return (
    <div style={{ position: "relative", width: 550, height: 400 }}>
      {/* mainBack: frames on a canvas so streaming frames never blank. While it animates the
          whole frame drags the window; at rest only the pod's own pixels do. */}
      <FrameCanvas
        seq={POD}
        frame={shown}
        fallback={I["main_back.png"].src}
        style={{ pointerEvents: shown && !atRest ? "auto" : "none", visibility: visual.back === MAIN_BACK ? "hidden" : "visible" }}
      />
      {visual.back === MAIN_BACK && <Layer img={I["main_back.png"]} shaped />}
      {visual.back === CLOSED && visual.reopen && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `path('${I["dark/fussioon_183.png"].region}')`,
            pointerEvents: "auto",
          }}
        />
      )}

      {/* LuzArriba (z5): the capsule lights, glowing while playing (Luz_Arriba.gif) */}
      <Layer x={326} y={90} z={5} img={I["luz_arriba.png"]} visible={visual.lights} passThrough>
        {pauseAvailable && <Picture img={I["luz_arriba.gif"]} style={{ position: "absolute", left: 0, top: 0 }} />}
      </Layer>

      {/* BotonesPrincipales2 (z10): "Open Controls" on the closed pod */}
      <Layer x={332} y={154} z={10} img={I["button_controls_1_4.png"]} visible={visual.reopen} shaped>
        <ImageButton
          {...tri("button_controls_1")}
          tooltip="Open Controls"
          onClick={() => {
            timerMainControles()
            const m = machine.current
            m.visual = { ...m.visual, reopen: false }
            setVisual(m.visual)
          }}
        />
      </Layer>

      {/* BotonesPrincipales1 (z20): the controls panel */}
      <Layer x={104} y={90} z={20} img={I["botones_principales_1.png"]} visible={visual.panel} shaped>
        <ImageButton x={228} y={64} {...tri("button_controls_1")} tooltip="Close Controls" onClick={timerMainControles} />
        <ImageButton
          x={365}
          y={101}
          {...tri("play")}
          visible={playAvailable}
          enabled={playAvailable}
          tooltip="Play"
          onClick={click(player.play)}
        />
        <ImageButton
          x={365}
          y={101}
          {...tri("pause")}
          visible={pauseAvailable}
          enabled={pauseAvailable}
          tooltip="Pause"
          onClick={click(player.pause)}
        />
        <ImageButton
          x={361}
          y={71}
          {...tri("next_track")}
          enabled={!!player.playlist}
          tooltip="Next Track"
          onClick={click(player.next)}
        />
        <ImageButton x={362} y={128} {...tri("previous_track")} tooltip="Previous Track" onClick={click(player.previous)} />
        {/* onReverse() / onFast() (js:201-217): 5 s steps; forward only once media is open */}
        <ImageButton
          x={347}
          y={154}
          {...tri("fast_reverse")}
          tooltip="Fast Reverse"
          onClick={click(() => player.seek(player.position > 5 ? player.position - 5 : 0))}
        />
        <ImageButton
          x={345}
          y={44}
          {...tri("fast_fwd")}
          tooltip="Fast Forward"
          onClick={click(() => {
            if (!player.mediaOpen) return
            player.seek(player.position < player.duration ? player.position + 5 : player.duration)
          })}
        />
        <ImageButton x={17} y={138} {...tri("min")} tooltip="Minimize" onClick={click(windowManager.minimize)} />
        <ImageButton x={82} y={57} {...tri("stop")} enabled={stopAvailable} tooltip="Stop" onClick={click(player.stop)} />
        <ImageButton
          x={16}
          y={106}
          {...tri("max")}
          tooltip="Return to Full Mode"
          onClick={click(windowManager.openSkinChooser)}
        />
        <ImageButton x={47} y={58} {...tri("open")} tooltip="Open Media File" onClick={click(views.openLibrary)} />
        <ImageButton
          x={83}
          y={145}
          {...tri("visual")}
          tooltip="Show Visualization Effect"
          onClick={() => {
            // VissVisualOpen() (js:454-457)
            const m = machine.current
            m.visual = { ...m.visual, viss: true }
            setVisual(m.visual)
            playSound("click.wav")
          }}
        />
        <ImageButton
          x={115}
          y={45}
          {...tri("repeat")}
          isDown={player.repeat}
          tooltip="Repeat On"
          downTooltip="Repeat Off"
          onClick={click(() => player.setRepeat(!player.repeat))}
        />
        <ImageButton x={123} y={157} {...tri("equalizer")} tooltip="Equalizer" onClick={click(views.toggleEq)} />
        <ImageButton
          x={154}
          y={42}
          {...tri("mute")}
          isDown={player.mute}
          tooltip="Mute On"
          downTooltip="Mute Off"
          onClick={click(() => player.setMute(!player.mute))}
        />
        <ImageButton x={164} y={159} {...tri("playlist")} tooltip="Playlist" onClick={click(views.togglePl)} />
        {/* "DaRkFuSsIoOn Team": KkoNne's wincustomize page, not a team page (see the spec, §8) */}
        <ImageButton
          x={50}
          y={143}
          {...tri("darkfussioon_info")}
          tooltip="DaRkFuSsIoOn Team"
          onClick={click(() => openArchived(2006, "http://kkonne.wincustomize.com"))}
        />
        <ImageButton x={16} y={80} {...tri("close_main")} tooltip="Close" onClick={click(windowManager.close)} />

        <CustomSlider
          layout="vertical"
          x={0}
          y={17}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={player.position}
          enabled={player.mediaOpen && player.duration > 0}
          onChange={setSeekDrag}
          onCommit={(v) => {
            player.seek(v)
            setSeekDrag(null)
          }}
          tooltip="Seek"
        />
        <CustomSlider
          layout="vertical"
          x={0}
          y={147}
          img={I["volumen.png"]}
          pos={P["volumen_map.png"]}
          max={100}
          value={player.volume}
          onChange={player.setVolume}
          tooltip="Volume"
        />

        {/* volumeText80: clicking the word VOLUME resets the volume to 100. Its Enter handler is
            spelled `onkyeup` (and names `settings.volume`), so the keyboard reset never worked. */}
        <SkinText
          x={138}
          y={130}
          w={46}
          value="VOLUME"
          font="Arial"
          sizePt={7}
          bold
          color="#62B107"
          hoverColor="#00ff00"
          tooltip="Reset Volume"
          onClick={() => player.setVolume(100)}
        />
        <SkinText x={186} y={130} w={18} value={String(player.volume)} font="Arial" sizePt={7} bold color="#62B107" passThrough />
        {pauseAvailable && <Layer x={127} y={130} img={I["volbuttonluz.gif"]} passThrough />}

        {/* Text0 (playing) / Text1 (otherwise). scrollingDelay="3" is below WMP's 30 ms minimum, so
            it falls back to the default 85 ms. */}
        <SkinText
          x={47}
          y={116}
          w={161}
          h={12}
          value={player.current?.song.title ?? ""}
          font="Arial"
          sizePt={7}
          bold
          color="#62B107"
          scrolling
          scrollDelay={85}
          scrollAmount={6}
          visible={pauseAvailable}
          tooltip={albumTip}
          onClick={views.toggleAlbum}
        />
        <SkinText
          x={47}
          y={116}
          w={161}
          h={12}
          value={player.status}
          font="Arial"
          sizePt={7}
          bold
          color="#62B107"
          align="center"
          visible={playAvailable}
          tooltip={albumTip}
          onClick={views.toggleAlbum}
        />

        {/* The clock (z50): "-", tens of minutes, minutes, ":", tens of seconds, seconds */}
        <Layer x={100} y={95} z={50}>
          <Layer x={30} img={I["tiempo_sig.png"]} visible={visual.clock} />
          <Cell x={0} w={7} visible={visual.minus} tooltip={clock.tip} onClick={mostrarEstado}>
            <Picture img={I["tiempo_restante.png"]} />
          </Cell>
          {digits.map((d, i) => (
            <Cell key={i} x={[5, 18, 37, 50][i]} w={11} visible={visual.clock} tooltip={clock.tip} onClick={mostrarEstado}>
              <Picture img={I["numeros.png"]} style={{ position: "absolute", left: -d * 11, top: 0 }} />
            </Cell>
          ))}
        </Layer>
      </Layer>

      {/* Viss (z115): the visualization porthole over the panel */}
      <Layer x={105} y={107} z={115} img={I["viss_back.png"]} visible={visual.viss} shaped>
        {visual.viss && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              // Effects alphaBlend="200", masked by the porthole art under it
              opacity: 200 / 255,
              clipPath: `path('${I["viss_back.png"].region}')`,
            }}
          >
            <Visualizer w={219} h={192} preset={vis.index} playing={playing} />
          </div>
        )}
        {/* Visualization0Text: shows on mouseover, fades out on mouseout (ShowText / hideText).
            WMP gives an alpha-blended TEXT without backgroundColor a black box. */}
        <div
          onPointerEnter={() => blend.to("vissText", 255, 300)}
          onPointerLeave={() => blend.to("vissText", 0, 300)}
          style={{
            position: "absolute",
            left: 6,
            top: 82,
            width: "max-content",
            whiteSpace: "pre",
            fontFamily: '"Arial", Tahoma, sans-serif',
            fontSize: ptToPx(7),
            fontWeight: 700,
            lineHeight: 1.15,
            color: "#FFFF00",
            background: blends.vissText.a < 255 ? "#000" : undefined,
            pointerEvents: "auto",
            ...fadeStyle(blends.vissText, true),
          }}
        >
          {vissText ?? vis.current.effect}
        </div>
        {/* DFussioon: the glass logo over everything, click-through */}
        <Layer z={10} img={I["logo_visualiz.png"]} passThrough />
        <ImageButton
          x={75}
          y={40}
          img={I["visspre_1.png"]}
          down={I["visspre_2.png"]}
          tooltip="Previous Visualization Effect"
          onClick={() => {
            vis.previous()
            cambioViss(step(-1))
            playSound("click.wav")
          }}
        />
        <ImageButton
          x={123}
          y={40}
          img={I["vissnxt_1.png"]}
          down={I["vissnxt_2.png"]}
          tooltip="Next Visualization Effect"
          onClick={() => {
            vis.next()
            cambioViss(step(1))
            playSound("click.wav")
          }}
        />
        <ImageButton
          x={99}
          y={35}
          img={I["vissclose_1.png"]}
          down={I["vissclose_2.png"]}
          tooltip="Close Visualization Effect"
          onClick={() => {
            // VissVisualClose() (js:459-462)
            const m = machine.current
            m.visual = { ...m.visual, viss: false }
            setVisual(m.visual)
            playSound("click.wav")
          }}
        />
      </Layer>
    </div>
  )
}

/** One clock glyph slot: a clipped subview holding a clickable button (tabstop="False"). */
function Cell({
  x,
  w,
  visible,
  tooltip,
  onClick,
  children,
}: {
  x: number
  w: number
  visible: boolean
  tooltip?: string
  onClick: () => void
  children: ReactNode
}) {
  if (!visible) return null
  return (
    <div
      title={tooltip}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClick}
      style={{ position: "absolute", left: x, top: 0, width: w, height: 17, overflow: "hidden", pointerEvents: "auto" }}
    >
      {children}
    </div>
  )
}

