"use client"

// NVIDIA Reactor equalizer (nvidia.wms <view id="eqView">, 285x277). Ten bands, balance, SRS WOW
// with separate ON / OFF buttons, TruBass / WOW, speaker size, crossfade, and the skin-sound
// switch. The speaker and SRS labels dim to alpha 70 while SRS is off (setSrsOn / setSrsOff).

import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { assets } from "./assets.gen"
import { THUMB_SLIDER } from "./extras"
import type { SoundName } from "./main-view"

const I = assets.images

const BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

type EqViewProps = {
  onClose: () => void
  playSound: (name: SoundName) => void
  soundFx: boolean
  setSoundFx: (on: boolean) => void
}

export function EqView({ onClose, playSound, soundFx, setSoundFx }: EqViewProps) {
  const eq = useEqualizer()
  const srs = eq.enhancedAudio
  const labelAlpha = (srs ? 255 : 70) / 255
  const speaker = Math.max(0, Math.min(2, eq.speakerSize))
  const click = (fn: () => void) => () => {
    playSound("button.wav")
    fn()
  }

  return (
    <div style={{ position: "relative", width: 285, height: 277 }}>
      <Layer img={I["eq_back.png"]} shaped>
        <ImageButton
          x={246}
          img={I["eq_close_no.png"]}
          hover={I["eq_close_hov.gif"]}
          down={I["eq_close_do.png"]}
          tooltip="Close"
          onClick={onClose}
        />
        <ImageButton
          x={14}
          y={36}
          img={I["eq_prev_no.png"]}
          down={I["eq_prev_do.png"]}
          tooltip="Previous Equalizer Preset"
          onClick={click(eq.previousPreset)}
        />
        <ImageButton
          x={245}
          y={36}
          img={I["eq_next_no.png"]}
          down={I["eq_next_do.png"]}
          tooltip="Next Equalizer Preset"
          onClick={click(eq.nextPreset)}
        />

        {eq.gains.map((g, i) => (
          <WmpSlider
          {...THUMB_SLIDER}
            key={i}
            x={22 + i * 25}
            y={67}
            w={18}
            h={85}
            direction="vertical"
            thumb={I["m_thumb_no.png"]}
            thumbHover={I["m_thumb_hov.png"]}
            thumbDown={I["m_thumb_do.png"]}
            borderSize={11}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={BANDS[i]}
          />
        ))}

        <WmpSlider
          {...THUMB_SLIDER}
          x={23}
          y={173}
          w={110}
          h={18}
          thumb={I["eq_thumb_no.png"]}
          thumbHover={I["eq_thumb_hov.png"]}
          thumbDown={I["eq_thumb_do.png"]}
          borderSize={11}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={eq.setBalance}
          tooltip={(v) => (Math.round(v) === 0 ? "Balance" : String(Math.round(v)))}
        />

        <ImageButton
          x={144}
          y={163}
          img={I["eq_speaker_no.png"]}
          down={I["eq_speaker_do.png"]}
          disabledImg={I["eq_speaker_dis.png"]}
          enabled={srs}
          tooltip="Next Speaker Size"
          onClick={click(eq.nextSpeaker)}
        />

        {/* SRS ON / OFF: each one lights up while it is the active state. */}
        <ImageButton
          x={145}
          y={188}
          img={I[srs ? "srs_on_no.png" : "srs_on_dis.png"]}
          hover={I["srs_on_no.png"]}
          down={I["srs_on_do.png"]}
          isDown={srs}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="SRS WOW Effects are On"
          onClick={click(() => eq.setEnhancedAudio(true))}
        />
        <ImageButton
          x={245}
          y={188}
          img={I[srs ? "srs_off_dis.png" : "srs_off_no.png"]}
          hover={I["srs_off_no.png"]}
          down={I["srs_off_do.png"]}
          tooltip="Turn Off SRS WOW Effects"
          onClick={click(() => eq.setEnhancedAudio(false))}
        />

        <WmpSlider
          {...THUMB_SLIDER}
          x={23}
          y={214}
          z={3}
          w={110}
          h={18}
          thumb={I["eq_thumb_no.png"]}
          thumbHover={I["eq_thumb_hov.png"]}
          thumbDown={I["eq_thumb_do.png"]}
          thumbDisabled={I["eq_thumb_dis.png"]}
          borderSize={11}
          min={0}
          max={100}
          value={eq.truBassLevel}
          onChange={eq.setTruBassLevel}
          enabled={srs}
          tooltip="TruBass"
        />
        <WmpSlider
          {...THUMB_SLIDER}
          x={154}
          y={214}
          z={3}
          w={110}
          h={18}
          thumb={I["eq_thumb_no.png"]}
          thumbHover={I["eq_thumb_hov.png"]}
          thumbDown={I["eq_thumb_do.png"]}
          thumbDisabled={I["eq_thumb_dis.png"]}
          borderSize={11}
          min={0}
          max={100}
          value={eq.wowLevel}
          onChange={eq.setWowLevel}
          enabled={srs}
          tooltip="WOW Effect"
        />

        <ImageButton
          x={13}
          y={241}
          img={I["eq_reset_no.png"]}
          hover={I["eq_reset_hov.gif"]}
          down={I["eq_reset_do.png"]}
          tooltip="Reset Equalizer"
          onClick={click(() => {
            eq.reset()
            eq.setBalance(0)
          })}
        />
        {/* btnSoundFx: toggleSkinFx() swaps in eq_fx_on.png while the skin sounds are off. */}
        <ImageButton
          x={39}
          y={241}
          img={I[soundFx ? "eq_fx_no.png" : "eq_fx_on.png"]}
          hover={I["eq_fx_hov.gif"]}
          down={I["eq_fx_do.png"]}
          tooltip={soundFx ? "Turn Off Skin Sounds" : "Turn On Skin Sounds"}
          onClick={click(() => setSoundFx(!soundFx))}
        />
        <ImageButton
          x={63}
          y={241}
          img={I[eq.crossFade ? "eq_xfade_on.png" : "eq_xfade_no.png"]}
          hover={I["eq_xfade_hov.gif"]}
          down={I["eq_xfade_do.png"]}
          tooltip={eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading"}
          onClick={click(() => eq.setCrossFade(!eq.crossFade))}
        />

        <Layer x={177} y={163} img={I[`speaker_${speaker}.png` as "speaker_0.png"]} opacity={labelAlpha} fadeMs={300} />
        <Layer x={50} y={205} img={I["trubass_text.png"]} opacity={labelAlpha} fadeMs={300} />
        <Layer x={174} y={193} img={I["wow_text.png"]} opacity={labelAlpha} fadeMs={300} />

        <SkinText
          x={43}
          y={40}
          w={200}
          value={eq.presetTitle}
          font="Tahoma"
          sizePt={8}
          bold
          color="#9DE24F"
          align="center"
          passThrough
        />
      </Layer>
    </div>
  )
}
