"use client"

// DaRkFuSsIoOn equalizer (Fussioon.wms <View id="Equalizerview">, 350x250, wms:92-135): an
// 86-frame unfolding intro every time it opens, then ten LED-bar bands, presets, WOW / TruBass
// and a fade-in "video options" panel.

import { useEffect, useRef, useState } from "react"
import { useEqualizer } from "@/components/wmp/equalizer"
import { FrameCanvas } from "@/components/wmp/frames"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { fadeStyle, useAlphaBlends } from "@/components/wmp/motion"
import { usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useCatchUpTimer } from "@/components/wmp/timers"
import { assets, type ImageName, type SoundName } from "./assets.gen"
import { EQ } from "./frames"
import { FRAME_MS } from "./main-view"

const I = assets.images
const P = assets.positions
const ID = assets.id

export const EQ_W = 350
export const EQ_H = 250

/** EqualizerDarkBack.backgroundImage = "Equalizador_Frente_1.png". */
const FRENTE = -1
/** Port only: frames that must be loaded before the intro (and its sounds) starts. */
const START_BUFFER = 24

/** EqualizerviewTimer's cues (js:287-304): frame -> sound. */
const CUES: Record<number, SoundName> = {
  1: "intro_1_eq.wav",
  8: "intro_2_eq.wav",
  15: "intro_3_eq.wav",
  46: "open_2.wav",
  56: "open_3.wav",
  82: "open_1.wav",
}

const BANDS = [
  { x: 130, tip: "31 HZ" },
  { x: 147, tip: "63 HZ" },
  { x: 164, tip: "125 HZ" },
  { x: 180, tip: "250 HZ" },
  { x: 196, tip: "500 HZ" },
  { x: 212, tip: "1 KHZ" },
  { x: 229, tip: "2 KHZ" },
  { x: 245, tip: "4 KHZ" },
  { x: 261, tip: "8 KHZ" },
  { x: 277, tip: "16 KHZ" },
]

const tri = (base: string) => ({
  img: I[`${base}_1.png` as ImageName],
  hover: I[`${base}_2.png` as ImageName],
  down: I[`${base}_3.png` as ImageName],
})

const GREEN = "#9EF64B"

/** A clickable caption that resets its setting (onClick + hoverForegroundColor white). */
function ResetText(props: { x: number; y: number; value: string; sizePt: number; tooltip: string; onClick: () => void }) {
  return <SkinText {...props} w={100} font="Arial" bold color={GREEN} hoverColor="#ffffff" />
}

/** A setting's value (passThrough). */
function ValueText({ x, y, value, sizePt, align }: { x: number; y: number; value: number; sizePt: number; align?: "center" }) {
  return (
    <SkinText x={x} y={y} w={20} value={String(Math.round(value))} font="Arial" sizePt={sizePt} bold color={GREEN} align={align} passThrough />
  )
}

/** vidset brightness / contrast / saturation / hue: video-only, so they're remembered and nothing more. */
function useVideoSetting(key: string): [number, (v: number) => void] {
  const [raw, set] = usePref(ID, key, "0")
  return [Number(raw), (v: number) => set(String(Math.round(v)))]
}

export function EqView({
  powered,
  playSound,
  onClose,
}: {
  powered: boolean
  playSound: (name: SoundName) => void
  onClose: () => void
}) {
  const eq = useEqualizer()

  // The view's attribute is spelled TimeInterval="500", which WMP doesn't know, so the timer
  // starts at the default 1000 ms: the window opens empty and the intro begins a second later.
  const [timer, setTimer] = useState(1000)
  const [back, setBack] = useState(0)
  const [controls, setControls] = useState(false)
  const [vidBack, setVidBack] = useState(false)
  const [vidTop, setVidTop] = useState(false)
  // Every view has its own script scope, so this state (and the intro) starts over on each open.
  const machine = useRef({ conteo: 0, estado: false, started: false, timer: 1000, vidEstado: false })

  // onLoad_Equalizerview() (js:315-320): setEq() fades WOW / TruBass to 255 (already there);
  // setEqOff('0') drops them to 100 at once.
  const [blends, blend] = useAlphaBlends(
    { controls: 0, levels: eq.enhancedAudio ? 255 : 100, vidBack: 0, vidTop: 0 },
    {
      read: "target",
      onEnd: (k, a, fade) => {
        // EqualizerVideoOpcionesBackAlpha() / EqualizerVideoOpcionesAlpna() (js:390-405)
        if (k === "vidBack") {
          if (a === 230) {
            setVidTop(true)
            fade.to("vidTop", 255, 500)
          }
          if (a === 0) setVidBack(false)
        }
        if (k === "vidTop" && a === 0) {
          setVidTop(false)
          fade.to("vidBack", 0, 500)
        }
      },
    },
  )

  useEffect(() => {
    EQ.want(1)
  }, [])

  // EqualizerviewTimer() (js:272-305), statement for statement.
  const tick = () => {
    const m = machine.current
    if (!m.estado) {
      if (m.conteo === EQ.last) {
        setBack(FRENTE)
        // The original sets the timer to 50 and leaves it ticking with nothing left to do.
        m.timer = 0
        m.conteo = EQ.last
        setControls(true)
        blend.to("controls", 255, 500)
        m.estado = !m.estado
        setTimer(m.timer)
        return
      }
      // Port only: wait for the first frames before the intro (and its sounds) starts.
      if (!m.started) {
        if (!EQ.bufferedAhead(m.conteo + 1, START_BUFFER)) return
        m.started = true
      }
      m.conteo++
      setBack(m.conteo)
      m.timer = FRAME_MS
      EQ.setPlayhead(m.conteo)
      setTimer(m.timer)
    }
    const cue = CUES[m.conteo]
    if (cue) playSound(cue)
  }
  useCatchUpTimer(timer, powered, tick, () => machine.current.timer)

  // efectoEq() / setEq() / setEqOff() (js:341-367)
  const efectoEq = () => {
    const on = !eq.enhancedAudio
    eq.setEnhancedAudio(on)
    if (on) blend.to("levels", 255, 1000)
    else blend.to("levels", 100, 1000)
  }

  // ShowVidopt() (js:377-388)
  const showVidopt = () => {
    const m = machine.current
    if (!m.vidEstado) {
      setVidBack(true)
      blend.to("vidBack", 230, 500)
      playSound("click.wav")
      m.vidEstado = true
    } else {
      blend.to("vidTop", 0, 500)
      m.vidEstado = false
      playSound("click.wav")
    }
  }

  const [brightness, setBrightness] = useVideoSetting("brightness")
  const [contrast, setContrast] = useVideoSetting("contrast")
  const [saturation, setSaturation] = useVideoSetting("saturation")
  const [hue, setHue] = useVideoSetting("hue")
  const video = [
    { y: 19, textY: 36, img: "slider15_secuencia.png", tip: "Brightness Level", value: brightness, set: setBrightness },
    { y: 50, textY: 67, img: "slider16_secuencia.png", tip: "Contrast Level", value: contrast, set: setContrast },
    { y: 83, textY: 100, img: "slider17_secuencia.png", tip: "Saturation Level", value: saturation, set: setSaturation },
    { y: 115, textY: 129, img: "slider18_secuencia.png", tip: "Hue Level", value: hue, set: setHue },
  ] as const
  const videoLabels = [
    { x: 60, y: 34, label: "Brightness", tip: "Reset Brightness" },
    { x: 67, y: 65, label: "Contrast", tip: "Reset contrast" },
    { x: 63, y: 98, label: "Saturation", tip: "Reset saturation" },
    { x: 80, y: 127, label: "Hue", tip: "Reset hue" },
  ]

  const click = (fn: () => void) => () => {
    fn()
    playSound("click.wav")
  }

  return (
    <div style={{ position: "relative", width: EQ_W, height: EQ_H }}>
      {/* EqualizerDarkBack: "" until the first tick, the intro frames, then Equalizador_Frente_1 */}
      {back !== FRENTE && <FrameCanvas seq={EQ} frame={back} style={{ pointerEvents: back ? "auto" : "none" }} />}
      {back === FRENTE && <Layer img={I["equalizador_frente_1.png"]} shaped />}

      {/* EqualizerControls (z50): fades in over the unfolded panel */}
      <Layer z={50} img={I["equalizador_frente_2.png"]} shaped style={fadeStyle(blends.controls, controls)}>
        <ImageButton x={69} y={132} {...tri("reset_equalizer")} tooltip="Reset Equalizer" onClick={click(eq.reset)} />

        {BANDS.map((b, i) => (
          <CustomSlider
            key={b.x}
            layout="horizontal"
            x={b.x}
            y={119}
            img={I[`level_${i + 1}.png` as ImageName]}
            pos={P["equalizer_levels_map.png"]}
            min={-14}
            max={14}
            value={eq.gains[i] ?? 0}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={b.tip}
          />
        ))}

        {/* Slider10 / Slider11: WOW and TruBass, enabled (and fully opaque) with SRS WOW on */}
        <div style={{ position: "absolute", inset: 0, ...fadeStyle(blends.levels, true) }}>
          <CustomSlider
            layout="vertical"
            x={135}
            y={70}
            img={I["wow_level.png"]}
            pos={P["levels_map.png"]}
            max={100}
            value={eq.wowLevel}
            onChange={eq.setWowLevel}
            enabled={eq.enhancedAudio}
            tooltip="Wow Effects Level"
          />
          <CustomSlider
            layout="vertical"
            x={135}
            y={93}
            img={I["trubass_level.png"]}
            pos={P["levels_map.png"]}
            max={100}
            value={eq.truBassLevel}
            onChange={eq.setTruBassLevel}
            enabled={eq.enhancedAudio}
            tooltip="TruBass Level"
          />
        </div>
        {/* Hidden resets: click a caption to put its level back to 50. */}
        <ResetText x={155} y={83} value="Wow Effects Level" sizePt={6} tooltip="Reset Wow Effects Level" onClick={() => eq.setWowLevel(50)} />
        <ValueText x={130} y={83} value={eq.wowLevel} sizePt={7} />
        <ResetText x={165} y={106} value="TruBass Level" sizePt={6} tooltip="Reset TruBass Level" onClick={() => eq.setTruBassLevel(50)} />
        <ValueText x={130} y={106} value={eq.truBassLevel} sizePt={7} align="center" />

        <ImageButton x={72} y={163} {...tri("video_op")} tooltip="Show Video Options" onClick={showVidopt} />
        <ImageButton
          x={69}
          y={96}
          {...tri("audio")}
          isDown={eq.enhancedAudio}
          tooltip="Turn On Wow Effects"
          downTooltip="Turn Off Wow Effects"
          onClick={click(efectoEq)}
        />
        <ImageButton x={301} y={57} {...tri("close_equalizer")} tooltip="Close Equalizer" onClick={click(onClose)} />
        <ImageButton x={92} y={71} {...tri("next_eq_press")} tooltip="Next Equalizer Preset" onClick={click(eq.nextPreset)} />
        <ImageButton
          x={56}
          y={71}
          {...tri("previous_eq_press")}
          tooltip="Previous Equalizer Preset"
          onClick={click(eq.previousPreset)}
        />
        <SkinText x={147} y={48} w={125} value={eq.presetTitle} font="Arial" sizePt={7} bold color={GREEN} align="center" passThrough />
      </Layer>

      {/* EqualizerVideoOpcionesBack (z70) fades to 230, then EqualizerVideoOpciones (z100) to 255 */}
      <Layer x={125} y={66} z={70} img={I["video_opciones_back.png"]} shaped style={fadeStyle(blends.vidBack, vidBack)} />
      <Layer x={125} y={66} z={100} img={I["video_opciones_top.png"]} shaped style={fadeStyle(blends.vidTop, vidTop)}>
        {video.map((s) => (
          <CustomSlider
            key={s.y}
            layout="vertical"
            x={30}
            y={s.y}
            img={I[s.img]}
            pos={P["mapa_video_opciones.png"]}
            min={-100}
            max={100}
            value={s.value}
            onChange={s.set}
            tooltip={s.tip}
          />
        ))}
        {videoLabels.map((l, i) => (
          <SkinText
            key={l.label}
            x={l.x}
            y={l.y}
            w={100}
            value={l.label}
            font="Arial"
            sizePt={7}
            bold
            color={GREEN}
            hoverColor="#ffffff"
            tooltip={l.tip}
            onClick={() => video[i].set(0)}
          />
        ))}
        {video.map((s) => (
          <ValueText key={s.y} x={131} y={s.textY} value={s.value} sizePt={5} />
        ))}
      </Layer>
    </div>
  )
}
