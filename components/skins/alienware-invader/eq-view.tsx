"use client"

// Alienware Invader equalizer (awi.wms <view id="eqView">, 359x213): ten bands, presets,
// balance, SRS WOW with TruBass / WOW levels and speaker size, crossfade, and the skin-sounds
// switch that also shortens the intro.

import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { assets, type ImageName, type SoundName } from "./assets.gen"

const I = assets.images

export const EQ_W = 359
export const EQ_H = 213

const BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
/** eq.currentSpeakerName for speakerSize 0..2 (matches speaker_0..2.png). */
const SPEAKERS = ["Headphones", "Normal Speakers", "Large Speakers"]

export function EqView({
  onClose,
  playSound,
  soundFx,
  setSoundFx,
}: {
  onClose: () => void
  playSound: (name: SoundName) => void
  soundFx: boolean
  setSoundFx: (on: boolean) => void
}) {
  const eq = useEqualizer()
  const srs = eq.enhancedAudio
  const click = (fn: () => void) => () => {
    playSound("click.wav") // checkSoundPref('click.wav')
    fn()
  }
  // setSrsOn() / setSrsOff(speed): the SRS labels fade to 255 or 100 over 300 ms.
  const srsAlpha = { opacity: srs ? 1 : 100 / 255, transition: "opacity 300ms linear" }
  const label = (x: number, y: number, img: ImageName, tip: string) => (
    <div title={tip} style={{ position: "absolute", left: x, top: y, pointerEvents: "auto", ...srsAlpha }}>
      <Layer img={I[img]} passThrough />
    </div>
  )

  return (
    <div style={{ position: "relative", width: EQ_W, height: EQ_H }}>
      <Layer img={I["eq_back.png"]} shaped>
        <ImageButton
          x={21}
          img={I["eq_reset_no.png"]}
          hover={I["eq_reset_hov.png"]}
          down={I["eq_reset_do.png"]}
          tooltip="Reset Equalizer"
          onClick={click(() => {
            eq.reset()
            eq.setBalance(0)
          })}
        />
        {/* toggleSkinFx(): skin sounds off also cuts the next intro down to its last 206 frames.
            Sticky buttons here swap their downImage to the hover art while on. */}
        <ImageButton
          x={48}
          img={I["eq_fx_no.png"]}
          hover={I["eq_fx_hov.png"]}
          down={I[soundFx ? "eq_fx_do.png" : "eq_fx_hov.png"]}
          isDown={!soundFx}
          tooltip="Turn Off Skin Sounds Intro Animation"
          downTooltip="Turn On Skin Sounds and Intro Animation"
          onClick={click(() => setSoundFx(!soundFx))}
        />
        <ImageButton
          x={69}
          img={I["eq_xfade_no.png"]}
          hover={I["eq_xfade_hov.png"]}
          down={I[eq.crossFade ? "eq_xfade_hov.png" : "eq_xfade_do.png"]}
          isDown={eq.crossFade}
          tooltip="Turn On Crossfading"
          downTooltip="Turn Off Crossfading"
          onClick={click(() => eq.setCrossFade(!eq.crossFade))}
        />
        <ImageButton
          x={305}
          img={I["f_close_no.png"]}
          hover={I["f_close_hov.png"]}
          down={I["f_close_do.png"]}
          tooltip="Close"
          onClick={onClose}
        />

        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={30 + i * 16}
            y={40}
            w={9}
            h={117}
            direction="vertical"
            thumb={I["eq_thumb.png"]}
            thumbHover={I["eq_thumb_do.png"]}
            borderSize={8}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={BANDS[i]}
          />
        ))}

        <ImageButton
          x={29}
          y={179}
          img={I["eq_prev_no.png"]}
          hover={I["eq_prev_hov.png"]}
          down={I["eq_prev_do.png"]}
          tooltip="Previous Equalizer Preset"
          onClick={click(eq.previousPreset)}
        />
        <ImageButton
          x={153}
          y={179}
          img={I["eq_next_no.png"]}
          hover={I["eq_next_hov.png"]}
          down={I["eq_next_do.png"]}
          tooltip="Next Equalizer Preset"
          onClick={click(eq.nextPreset)}
        />
        <SkinText
          x={70}
          y={183}
          w={74}
          value={eq.presetTitle}
          font="Tahoma"
          sizePt={8}
          bold
          color="#000000"
          align="center"
          passThrough
        />

        <Slider
          x={216}
          y={44}
          w={108}
          h={9}
          thumb={I["srs_thumb.png"]}
          thumbHover={I["srs_thumb_do.png"]}
          borderSize={8}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={eq.setBalance}
          tooltip={(v) => (Math.round(v) === 0 ? "Balance" : String(Math.round(v)))}
        />

        {/* setSrsEffect() */}
        <ImageButton
          x={203}
          y={69}
          img={I["eq_srs_no.png"]}
          hover={I["eq_srs_hov.png"]}
          down={I[srs ? "eq_srs_hov.png" : "eq_srs_do.png"]}
          isDown={srs}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="Turn Off SRS WOW Effects"
          onClick={click(() => eq.setEnhancedAudio(!srs))}
        />
        {/* toggleSpeaker(): headphones -> normal -> large -> headphones. */}
        <ImageButton
          x={203}
          y={105}
          img={I["eq_speaker_no.png"]}
          hover={I["eq_speaker_hov.png"]}
          down={I["eq_speaker_do.png"]}
          enabled={srs}
          tooltip="Next Speaker Size"
          onClick={click(eq.nextSpeaker)}
        />
        {label(258, 106, `speaker_${eq.speakerSize}.png` as ImageName, SPEAKERS[eq.speakerSize] ?? SPEAKERS[1])}
        {label(222, 142, "wow_text.png", "WOW Effect")}
        {label(248, 178, "trubass_text.png", "TruBass")}

        <Slider
          x={217}
          y={152}
          z={3}
          w={108}
          h={9}
          thumb={I["srs_thumb.png"]}
          thumbHover={I["srs_thumb_do.png"]}
          thumbDisabled={I["srs_thumb_dis.png"]}
          dimDisabled={false}
          borderSize={8}
          min={0}
          max={100}
          value={eq.wowLevel}
          onChange={eq.setWowLevel}
          enabled={srs}
          tooltip="WOW Effect"
        />
        <Slider
          x={217}
          y={188}
          z={3}
          w={108}
          h={9}
          thumb={I["srs_thumb.png"]}
          thumbHover={I["srs_thumb_do.png"]}
          thumbDisabled={I["srs_thumb_dis.png"]}
          dimDisabled={false}
          borderSize={8}
          min={0}
          max={100}
          value={eq.truBassLevel}
          onChange={eq.setTruBassLevel}
          enabled={srs}
          tooltip="TruBass"
        />
      </Layer>
    </div>
  )
}
