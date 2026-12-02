"use client"

// Biomechanical equalizer (BIOMECHANICAL.wms <View id="EqualizerView">, 380x380, wms:101-186;
// the art is 373x276): an oval pod under a blue glass dome, with LED-bar band sliders, SRS WOW,
// and a video-settings panel that fades in over the bands.

import { usePlayer } from "@/contexts/player-context"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { fadeStyle, useAlphaBlends } from "@/components/wmp/motion"
import { usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useState } from "react"
import { assets, type ImageName, type SoundName } from "./assets.gen"
import { G, IMAGE_SLIDER, sliderImages } from "./extras"

const ID = assets.id
export const EQ_W = 373
export const EQ_H = 276

const YELLOW = "#FFD400"
const BANDS = ["31 HZ", "63 HZ", "125 HZ", "250 HZ", "500 HZ", "1 KHZ", "2 KHZ", "4 KHZ", "8 KHZ", "16 KHZ"]

const pair = (base: string, up = 1, down = 2) => ({
  img: G[`${base}_${up}.png` as ImageName],
  down: G[`${base}_${down}.png` as ImageName],
})

/** A static yellow caption (the WOW / TruBass scale marks are plain text, never updated). */
function Mark({ x, y, value, font = "Arial", sizePt, w }: { x: number; y: number; value: string; font?: string; sizePt: number; w?: number }) {
  return <SkinText x={x} y={y} w={w} value={value} font={font} sizePt={sizePt} color={YELLOW} passThrough />
}

/** vidset brightness / contrast / saturation / hue: video-only, so they're remembered and nothing more. */
function useVideoSetting(key: string): [number, (v: number) => void] {
  const [raw, set] = usePref(ID, key, "0")
  return [Number(raw), (v: number) => set(String(Math.round(v)))]
}

export function EqView({ playSound, onClose }: { playSound: (name: SoundName) => void; onClose: () => void }) {
  const player = usePlayer()
  const eq = useEqualizer()
  const [opVideo, setOpVideo] = useState(false)
  // onLoad_EqualizerView() (js:217-242): setEq() / setEqOff('0') set the WOW / TruBass alpha.
  const [blends, blend] = useAlphaBlends(
    { levels: eq.enhancedAudio ? 255 : 100, opVideo: 255 },
    {
      read: "target",
      onEnd: (k, a) => {
        // EndVidSetAlpha() (js:295-299)
        if (k === "opVideo" && a === 0) setOpVideo(false)
      },
    },
  )

  // efectoEq() / setEq() / setEqOff() (js:251-283)
  const efectoEq = () => {
    const on = !eq.enhancedAudio
    eq.setEnhancedAudio(on)
    blend.to("levels", on ? 255 : 100, 1000)
  }

  const [brightness, setBrightness] = useVideoSetting("brightness")
  const [contrast, setContrast] = useVideoSetting("contrast")
  const [saturation, setSaturation] = useVideoSetting("saturation")
  const [hue, setHue] = useVideoSetting("hue")
  const video = [
    { n: 30, y: 10, value: brightness, set: setBrightness, label: "Brightness", lx: 93, tip: "Reset Brightness" },
    { n: 31, y: 50, value: contrast, set: setContrast, label: "Contrast", lx: 97, tip: "Reset Contrast" },
    { n: 32, y: 90, value: saturation, set: setSaturation, label: "saturation", lx: 97, tip: "Reset saturation" },
    { n: 33, y: 130, value: hue, set: setHue, label: "hue", lx: 115, tip: "Reset hue" },
  ]

  const click = (fn: () => void) => () => {
    fn()
    playSound("a-2.wav")
  }
  // CloseEq / CloseEq1: save EqualizerView=false and close (no sound)
  const close = onClose

  return (
    <div style={{ position: "relative", width: EQ_W, height: EQ_H }}>
      {/* Eq0 (z10) */}
      <Layer z={10} img={G["equalizador_1.png"]} shaped>
        <SkinText
          x={127}
          y={69}
          w={116}
          h={12}
          value={player.current?.song.title ?? ""}
          font="Arial"
          sizePt={9}
          color={YELLOW}
          align="center"
          scrolling
          scrollDelay={85}
          scrollAmount={6}
          passThrough
        />
        <ImageButton
          x={258}
          y={101}
          img={G["button26normal.gif"]}
          down={G["button26pressed.gif"]}
          disabledImg={G["button26disabled.png"]}
          tooltip="Reset Equalizer"
          onClick={click(eq.reset)}
        />

        {BANDS.map((tip, i) => (
          <WmpSlider
            key={tip}
            x={117 + i * 14}
            y={89}
            {...IMAGE_SLIDER}
            {...sliderImages(i + 2)}
            direction="vertical"
            borderSize={5}
            min={-14}
            max={14}
            value={eq.gains[i] ?? 0}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={tip}
          />
        ))}

        {/* Slider10 / Slider11 (z3): WOW and TruBass, enabled with SRS WOW, alpha 255 / 100 */}
        <div style={{ position: "absolute", inset: 0, zIndex: 3, ...fadeStyle(blends.levels, true) }}>
          <WmpSlider
            x={120}
            y={196}
            {...IMAGE_SLIDER}
            {...sliderImages(0)}
            borderSize={5}
            min={0}
            max={100}
            value={eq.wowLevel}
            onChange={eq.setWowLevel}
            enabled={eq.enhancedAudio}
            tooltip="WOW EFFECTS LEVEL"
          />
          <WmpSlider
            x={193}
            y={196}
            {...IMAGE_SLIDER}
            {...sliderImages(1)}
            borderSize={5}
            min={0}
            max={100}
            value={eq.truBassLevel}
            onChange={eq.setTruBassLevel}
            enabled={eq.enhancedAudio}
            tooltip="TRUBASS LEVEL"
          />
        </div>
        {/* Scale marks. "DigitalDB" is an LCD font WMP machines rarely had; it fell back too. */}
        <Mark x={148} y={206} w={12} value="50" sizePt={6} />
        <Mark x={221} y={206} w={12} value="50" sizePt={6} />
        <Mark x={115} y={195} w={6} value="-" font="DigitalDB" sizePt={7} />
        <Mark x={180} y={195} w={6} value="+" font="DigitalDB" sizePt={7} />
        <Mark x={188} y={193} w={6} value="-" font="DigitalDB" sizePt={9} />
        <Mark x={253} y={193} w={6} value="+" font="DigitalDB" sizePt={9} />
        <Mark x={110} y={182} w={90} value="Wow Effect Level" sizePt={7} />
        <Mark x={195} y={182} w={90} value="Trubass Level" sizePt={7} />

        <ImageButton
          x={83}
          y={101}
          img={G["button5normal.gif"]}
          down={G["button5pressed.gif"]}
          disabledImg={G["button5disabled.png"]}
          isDown={eq.enhancedAudio}
          tooltip="Turn On Wow Effects"
          downTooltip="Turn Off Wow Effects"
          onClick={click(efectoEq)}
        />
        <ImageButton x={100} y={160} {...pair("equalizer_previous")} tooltip="PREVIOUS EQUALIZER PRESET" onClick={click(eq.previousPreset)} />
        <ImageButton x={250} y={160} {...pair("equalizer_next")} tooltip="NEXT EQUALIZER PRESET" onClick={click(eq.nextPreset)} />
        <SkinText x={130} y={165} w={120} value={eq.presetTitle} font="Arial" sizePt={7} color={YELLOW} align="center" passThrough />
        <ImageButton x={278} y={130} {...pair("equalizer_close")} tooltip="CLOSE" onClick={close} />
        {/* VidsetAlpha() (js:285-289): visible, alpha 1, fade to 255 */}
        <ImageButton
          x={70}
          y={130}
          {...pair("video_set")}
          tooltip="SHOW VIDEO OPTIONS"
          onClick={click(() => {
            setOpVideo(true)
            blend.to("opVideo", 255, 500, 1)
          })}
        />

        {/* OpVideo (z30): the video settings, over the bands */}
        <Layer x={55} y={55} z={30} img={G["vid_set.png"]} shaped style={fadeStyle(blends.opVideo, opVideo)}>
          {video.map((s) => (
            <WmpSlider
              key={s.n}
              x={95}
              y={s.y}
              {...IMAGE_SLIDER}
              {...sliderImages(s.n)}
              borderSize={5}
              min={-127}
              max={127}
              value={s.value}
              onChange={s.set}
            />
          ))}
          {/* Hidden resets: click a caption to put its setting back to 0. */}
          {video.map((s) => (
            <SkinText
              key={s.label}
              x={s.lx}
              y={s.y + 10}
              w={100}
              value={s.label}
              font="BankGothic Md BT"
              sizePt={7}
              bold
              color="#00FFFF"
              hoverColor="#008AF3"
              tooltip={s.tip}
              onClick={() => s.set(0)}
            />
          ))}
          <ImageButton x={200} y={70} {...pair("equalizer_close", 3, 4)} tooltip="CLOSE" onClick={close} />
          {/* VidsetAlpha1() (js:291-293) */}
          <ImageButton
            x={20}
            y={70}
            {...pair("equalizer_return")}
            tooltip="SHOW EQUALIZER"
            onClick={click(() => blend.to("opVideo", 0, 500))}
          />
        </Layer>
      </Layer>

      {/* Set (z80, click-through): the blue glass dome over the middle */}
      <Layer x={55} y={55} z={80} img={G["set.png"]} passThrough />
    </div>
  )
}
