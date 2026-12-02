"use client"

// Transformers equalizer window (skreooo.wms eqView, 456x288; loadEQPrefs forces the minimum size).

import { useState, type KeyboardEvent } from "react"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import type { StaticImage } from "@/components/wmp/types"
import { assets, type ImageName } from "./assets.gen"

const I = assets.images
const P = assets.positions

const BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

/** The header and × shared with the info window (menutitle.png, n_close_*). */
export function MenuTitle({ onClose }: { onClose: () => void }) {
  return (
    <>
      <Layer z={5} img={I["menutitle.png"]} shaped />
      <ImageButton
        x={456 - 33}
        y={18}
        z={7}
        img={I["n_close_no.png"]}
        hover={I["n_close_on.png"]}
        down={I["n_close_do.png"]}
        tooltip="关闭"
        onClick={onClose}
      />
    </>
  )
}

/** A JPEG key by stem: reset-no.jpg / reset-on.jpg / reset-do.jpg. */
const jpg = (stem: string) => ({
  img: I[`${stem}-no.jpg` as ImageName],
  hover: I[`${stem}-on.jpg` as ImageName],
  down: I[`${stem}-do.jpg` as ImageName],
})

export function EqView({
  onClose,
  click,
  skinSounds,
  setSkinSounds,
}: {
  onClose: () => void
  click: () => void
  skinSounds: boolean
  setSkinSounds: (on: boolean) => void
}) {
  const eq = useEqualizer()
  const srs = eq.enhancedAudio
  // The SRS key is sticky but its `down` isn't bound to eq.enhancedAudio: it starts up and
  // flips on every press, whatever SRS was at load.
  const [srsDown, setSrsDown] = useState(false)
  const [balanceTip, setBalanceTip] = useState("Balance")
  const label = srs ? "#FFFFFF" : "#777777" // setSrsOn / setSrsOff (js:817-858)
  const text = (x: number, y: number, w: number, value: string, color: string, align: "left" | "center" = "left") => (
    <SkinText x={x} y={y} w={w} value={value} font="Verdana" sizePt={8} color={color} align={align} passThrough />
  )
  const key = (e: KeyboardEvent, apply: (d: number) => void, step: number) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") apply(step)
    if (e.key === "ArrowDown" || e.key === "ArrowLeft") apply(-step)
  }
  const speakerImg: { img: StaticImage; hover: StaticImage; down: StaticImage } = srs
    ? jpg("next-speaker-size")
    : { img: I["sbs-no-disable.png"], hover: I["sbs-no-disable.png"], down: I["sbs-no-disable.png"] }

  return (
    <div style={{ position: "relative", width: 456, height: 288 }}>
      <MenuTitle onClose={onClose} />
      <Layer y={86} z={4} w={456} h={288 - 86} style={{ background: "#000", pointerEvents: "auto" }} />

      <Layer x={13} y={86} z={20} img={I["eq_back.png"]}>
        {eq.gains.map((g, i) => (
          <CustomSlider
            key={i}
            x={21 + 17 * i}
            y={11}
            img={I["eq_slider.png"]}
            pos={P["eq_slider_map.png"]}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={BANDS[i]}
            // eqKey(event, n): eq.gainLevelN++ / --
            onKeyDown={(e) => key(e, (d) => eq.setGain(i, Math.max(-14, Math.min(14, g + d))), 1)}
          />
        ))}

        {text(55, 138, 96, eq.presetTitle, "#FFFFFF", "center")}
        <ImageButton
          x={14}
          y={138}
          {...jpg("pr")}
          tooltip="Previous Equalizer Preset"
          onClick={() => {
            click()
            eq.previousPreset()
          }}
        />
        <ImageButton
          x={152}
          y={138}
          {...jpg("next")}
          tooltip="Next Equalizer Preset"
          onClick={() => {
            click()
            eq.nextPreset()
          }}
        />

        <ImageButton
          x={258}
          y={13}
          {...jpg("reset")}
          tooltip="Reset Equalizer"
          onClick={() => {
            click()
            eq.reset()
            eq.setBalance(0)
          }}
        />
        <ImageButton
          x={302}
          y={13}
          {...jpg("turn-off-skinsounds")}
          isDown={!skinSounds}
          tooltip="Turn Off Skin Sounds"
          downTooltip="Turn On Skin Sounds"
          onClick={() => {
            click()
            setSkinSounds(!skinSounds)
          }}
        />
        {/* eq.crossFade = !eq.crossFade; eq.crossFadeWindow = 7000 (a 7-second crossfade). */}
        <ImageButton
          x={345}
          y={13}
          {...jpg("turn-on-coss")}
          isDown={eq.crossFade}
          tooltip="Turn On Crossfading"
          downTooltip="Turn Off Crossfading"
          onClick={() => {
            click()
            eq.setCrossFade(!eq.crossFade)
          }}
        />

        <CustomSlider
          layout="vertical"
          x={285}
          y={71}
          img={I["eq_balance.png"]}
          pos={P["eq_balance_map.png"]}
          min={-100}
          max={100}
          value={eq.balance}
          tooltip={balanceTip}
          onChange={(v) => {
            eq.setBalance(v)
            setBalanceTip(String(Math.round(v))) // updateBalToolTip()
          }}
          onCommit={() => setBalanceTip("Balance")}
          onKeyDown={(e) => key(e, (d) => eq.setBalance(Math.max(-100, Math.min(100, eq.balance + d))), 10)}
        />

        <ImageButton
          x={224}
          y={139}
          {...jpg("sbs")}
          isDown={srsDown}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="Turn Off SRS WOW Effects"
          onClick={() => {
            click()
            setSrsDown(!srsDown)
            eq.setEnhancedAudio(!srs) // setSrsEffect()
          }}
        />
        <ImageButton
          x={330}
          y={139}
          {...speakerImg}
          enabled={srs}
          tooltip="Next Speaker Size"
          onClick={() => {
            click()
            eq.nextSpeaker() // toggleSpeaker(); then throws on the commented-out speakerText
          }}
        />
        {text(329, 115, 96, eq.speakerName, label)}

        {/* Hidden, not just disabled, while SRS is off. */}
        {srs && (
          <>
            <CustomSlider
              layout="vertical"
              x={72}
              y={174}
              img={I["eq_hslider.png"]}
              pos={P["eq_hslider_map.png"]}
              max={100}
              value={eq.truBassLevel}
              tooltip="TruBass"
              onChange={eq.setTruBassLevel}
              onKeyDown={(e) => key(e, (d) => eq.setTruBassLevel(Math.max(0, Math.min(100, eq.truBassLevel + d))), 9)}
            />
            <CustomSlider
              layout="vertical"
              x={305}
              y={174}
              img={I["eq_hslider.png"]}
              pos={P["eq_hslider_map.png"]}
              max={100}
              value={eq.wowLevel}
              tooltip="WOW Effect"
              onChange={eq.setWowLevel}
              onKeyDown={(e) => key(e, (d) => eq.setWowLevel(Math.max(0, Math.min(100, eq.wowLevel + d))), 9)}
            />
          </>
        )}
        {text(13, 172, 57, "TRUBASS", label)}
        {text(223, 172, 78, "WOW EFFECT", label)}
      </Layer>
    </div>
  )
}
