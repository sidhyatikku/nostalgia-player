"use client"

// NASCARPC equalizer window (nascar.wms eqView, 286x305): ten bands, presets, balance, SRS WOW
// with speaker size / TruBass / WOW, crossfade and the skin-sound switch (js:1639-1752).

import { useState } from "react"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { assets } from "./assets.gen"

const I = assets.images

type SoundName = keyof typeof assets.sounds
type ImageName = keyof typeof I

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

const button = (name: string) => ({
  img: I[`${name}_no.png` as ImageName],
  hover: I[`${name}_hov.png` as ImageName],
  down: I[`${name}_do.png` as ImageName],
})

export function EqView({
  onClose,
  playSound,
  skinSounds,
  setSkinSounds,
}: {
  onClose: () => void
  playSound: (name: SoundName) => void
  skinSounds: boolean
  setSkinSounds: (on: boolean) => void
}) {
  const eq = useEqualizer()
  const [balanceTip, setBalanceTip] = useState("Balance")
  // setSrsOn() / setSrsOff(speed): the SRS labels fade to 255 / 100 (dimmed); on load the
  // speed is 0, on a click 300 ms.
  const [labelMs, setLabelMs] = useState(0)
  const label = { opacity: eq.enhancedAudio ? 1 : 100 / 255, transition: labelMs ? `opacity ${labelMs}ms linear` : undefined }
  const click = (fn: () => void) => () => {
    playSound("button.wav")
    fn()
  }

  return (
    <div style={{ position: "relative", width: 286, height: 305 }}>
      <Layer img={I["eq_back.png"]} shaped>
        <ImageButton x={226} {...button("eq_close")} tooltip="Close" onClick={onClose} />

        <ImageButton x={28} y={37} {...button("eq_prev")} tooltip="Previous Equalizer Preset" onClick={click(eq.previousPreset)} />
        <ImageButton x={237} y={37} {...button("eq_next")} tooltip="Next Equalizer Preset" onClick={click(eq.nextPreset)} />
        <SkinText x={69} y={36} w={148} value={eq.presetTitle} font="Arial" sizePt={8} bold color="#ffffff" align="center" passThrough />

        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={37 + i * 22}
            y={65}
            w={15}
            h={87}
            direction="vertical"
            thumb={I["eq_thumb.png"]}
            thumbHover={I["eq_thumb_hov.png"]}
            borderSize={14}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
          />
        ))}

        <ImageButton
          x={24}
          y={178}
          {...button("eq_reset")}
          tooltip="Reset Equalizer"
          onClick={click(() => {
            eq.reset()
            eq.setBalance(0)
            setBalanceTip("Balance")
          })}
        />
        <ImageButton
          x={76}
          y={178}
          {...button("eq_xfade")}
          isDown={eq.crossFade}
          tooltip="Turn On Crossfading"
          downTooltip="Turn Off Crossfading"
          onClick={click(() => eq.setCrossFade(!eq.crossFade))}
        />
        {/* The skin-sound switch also turns the intro off (checkSoundPref plays before the toggle). */}
        <ImageButton
          x={128}
          y={178}
          {...button("eq_fx")}
          isDown={!skinSounds}
          tooltip="Turn Off Skin Sounds and Intro Animation"
          downTooltip="Turn On Skin Sounds and Intro Animation"
          onClick={click(() => setSkinSounds(!skinSounds))}
        />

        <ImageButton
          x={24}
          y={212}
          {...button("eq_srs")}
          isDown={eq.enhancedAudio}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="Turn Off SRS WOW Effects"
          onClick={click(() => {
            setLabelMs(300)
            eq.setEnhancedAudio(!eq.enhancedAudio)
          })}
        />
        <ImageButton
          x={24}
          y={244}
          {...button("eq_speaker")}
          disabledImg={I["eq_speaker_dis.png"]}
          enabled={eq.enhancedAudio}
          tooltip="Next Speaker Size"
          onClick={click(eq.nextSpeaker)}
        />

        <Slider
          x={176}
          y={174}
          w={86}
          h={15}
          thumb={I["srs_thumb.png"]}
          thumbHover={I["srs_thumb_hov.png"]}
          borderSize={14}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={(v) => {
            eq.setBalance(v)
            setBalanceTip(String(Math.round(v)))
          }}
          onCommit={() => setBalanceTip("Balance")}
          tooltip={balanceTip}
        />
        {/* thumbDisabledImage instead of the kit Slider's dimming */}
        <Slider
          x={176}
          y={212}
          w={86}
          h={15}
          thumb={I["srs_thumb.png"]}
          thumbHover={I["srs_thumb_hov.png"]}
          thumbDisabled={I["srs_thumb_dis.png"]}
          dimDisabled={false}
          borderSize={14}
          min={0}
          max={100}
          value={eq.wowLevel}
          onChange={eq.setWowLevel}
          enabled={eq.enhancedAudio}
          tooltip="WOW Effect"
        />
        {/* thumbDisabledImage instead of the kit Slider's dimming */}
        <Slider
          x={176}
          y={244}
          w={86}
          h={15}
          thumb={I["srs_thumb.png"]}
          thumbHover={I["srs_thumb_hov.png"]}
          thumbDisabled={I["srs_thumb_dis.png"]}
          dimDisabled={false}
          borderSize={14}
          min={0}
          max={100}
          value={eq.truBassLevel}
          onChange={eq.setTruBassLevel}
          enabled={eq.enhancedAudio}
          tooltip="TruBass"
        />

        {/* Label art: speakerText (setSpeaker(): speaker_<size>.png), SRS, WOW, TruBass */}
        <Layer x={55} y={246} img={I[`speaker_${eq.speakerSize}.png` as ImageName] ?? I["speaker_1.png"]} passThrough style={label} />
        <Layer x={60} y={214} img={I["srs_text.png"]} passThrough style={label} />
        <Layer x={203} y={229} img={I["wow_text.png"]} passThrough style={label} />
        <Layer x={197} y={262} img={I["trubass_text.png"]} passThrough style={label} />
      </Layer>
    </div>
  )
}
