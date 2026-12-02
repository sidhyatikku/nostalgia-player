"use client"

// T3 playlist, visualization and equalizer windows (t3.wms plView / visView / eqView), plus the
// album window (not in the original: the playing album's art and info).

import { useEffect, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider, WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { Frame } from "./frame"
import type { SoundName } from "./main-view"

const I = assets.images
const M = assets.maps

const BLUE = "#469fe5"

/**
 * The LED bar sliders (EQ, TruBass, WOW): <slider slide="false"> whose tiled foreground is
 * revealed from the min end up to the thumb's centre, following the bound value; the thumbs are
 * fully transparent. Unrounded positions centred by the plain thumb, no arrow keys, and no
 * dimming while disabled (the lit ticks must stay as they are).
 */
const LED_SLIDER = {
  snap: "none",
  thumbSize: "base",
  keys: "none",
  dragEmptyRange: true,
  slide: false,
  fillFollows: "value",
} as const

type SideProps = { win: WindowApi; onClose: () => void; playSound: (name: SoundName) => void }

export function PlaylistView({ win, onClose, playSound }: SideProps) {
  const player = usePlayer()
  const { w, h } = win
  return (
    <Frame
      w={w}
      h={h}
      win={win}
      onClose={onClose}
      buttons={
        <ButtonGroup
          x={w - 108}
          y={11}
          z={20}
          img={I["pl_set_no.png"]}
          hover={I["pl_set_hov.png"]}
          down={I["pl_set_do.png"]}
          map={M["pl_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              down: player.shuffle,
              tooltip: player.shuffle ? "Turn Shuffle Off" : "Turn Shuffle On",
              onClick: () => {
                playSound("buton.wav")
                player.setShuffle(!player.shuffle)
              },
            },
            {
              color: "0033ff",
              down: player.repeat,
              tooltip: player.repeat ? "Turn Repeat Off" : "Turn Repeat On",
              onClick: () => {
                playSound("buton.wav")
                player.setRepeat(!player.repeat)
              },
            },
          ]}
        />
      }
    >
      <div style={{ position: "absolute", left: 24, top: 43, zIndex: 10, pointerEvents: "auto" }}>
        <PlaylistControl
          w={w - 47}
          h={h - 66}
          columns={w > 520 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "artist", "length"]}
          look={{
            background: "#000000",
            color: "#b7c0db",
            playingColor: "#ffffff",
            playingBackground: BLUE,
            selectedBackground: "rgba(70,159,229,0.25)",
            border: "#1c3a57",
            headerBackground: "#0b1824",
            headerColor: BLUE,
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </Frame>
  )
}

export function VisView({ win, onClose, playSound }: SideProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  const { w, h } = win
  // visEffectsText starts as the effect title; prev/next show "Effect: Preset"; the 6 s view
  // timer hides it (displayVisText / hideVisText).
  const [caption, setCaption] = useState({ full: false, visible: true, key: 0 })
  useEffect(() => {
    const id = window.setTimeout(() => setCaption((c) => ({ ...c, visible: false })), 6000)
    return () => window.clearTimeout(id)
  }, [caption.key])

  const step = (dir: 1 | -1) => {
    playSound("buton.wav")
    if (dir > 0) vis.next()
    else vis.previous()
    setCaption((c) => ({ full: true, visible: true, key: c.key + 1 }))
  }

  return (
    <Frame
      w={w}
      h={h}
      win={win}
      onClose={onClose}
      buttons={
        <ButtonGroup
          x={w - 108}
          y={11}
          z={20}
          img={I["vis_set_no.png"]}
          hover={I["vis_set_hov.png"]}
          down={I["vis_set_do.png"]}
          map={M["pl_set_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Previous Visualization", onClick: () => step(-1) },
            { color: "0033ff", tooltip: "Next Visualization", onClick: () => step(1) },
          ]}
        />
      }
    >
      {/* visMask, zIndex 15 */}
      <div
        style={{
          position: "absolute",
          left: 24,
          top: 43,
          width: w - 47,
          height: h - 66,
          zIndex: 15,
          background: "#000",
          pointerEvents: "auto",
        }}
      >
        <Visualizer w={w - 47} h={h - 66} preset={vis.index} playing={player.playState === "playing"} />
        <SkinText
          y={h - 66 - 20}
          w={w - 47}
          h={20}
          value={caption.full ? `${vis.current.effect}: ${vis.current.preset}` : vis.current.effect}
          font="Verdana"
          sizePt={8}
          bold
          color="#ffffff"
          align="center"
          visible={caption.visible}
          passThrough
        />
      </div>
    </Frame>
  )
}

/**
 * The album window: the chrome-pipe frame with the visualization window's previous / next set,
 * which here flips between the album info page (first) and the zoomed cover.
 */
export function AlbumView({ win, onClose, playSound }: SideProps) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => {
    playSound("buton.wav")
    setPage((p) => (p === "art" ? "info" : "art"))
  }

  return (
    <Frame
      w={w}
      h={h}
      win={win}
      onClose={onClose}
      buttons={
        <ButtonGroup
          x={w - 108}
          y={11}
          z={20}
          img={I["vis_set_no.png"]}
          hover={I["vis_set_hov.png"]}
          down={I["vis_set_do.png"]}
          map={M["pl_set_map.png"]}
          elements={[
            { color: "0000ff", tooltip: tip, onClick: flip },
            { color: "0033ff", tooltip: tip, onClick: flip },
          ]}
        />
      }
    >
      <div style={{ position: "absolute", left: 24, top: 43, zIndex: 10, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={w - 47}
          h={h - 66}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#b7c0db",
            accent: BLUE,
            muted: "#7383a3",
            border: "#1c3a57",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </Frame>
  )
}

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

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
  const [balanceDrag, setBalanceDrag] = useState(false)
  const click = () => playSound("buton.wav")
  const label = (x: number, y: number, value: string) => (
    <SkinText x={x} y={y} value={value} font="Tahoma" sizePt={8} bold color={BLUE} passThrough />
  )

  return (
    <div style={{ position: "relative", width: 414, height: 237 }}>
      <Layer img={I["eq_back.png"]} shaped>
        <ImageButton
          x={362}
          y={11}
          img={I["eq_close_no.png"]}
          hover={I["eq_close_hov.png"]}
          down={I["eq_close_do.png"]}
          tooltip="Close"
          onClick={onClose}
        />

        {/* both groups' own onClick plays buton.wav */}
        <ButtonGroup
          x={247}
          y={45}
          img={I["eq_settings_no.png"]}
          hover={I["eq_settings_hov.png"]}
          down={I["eq_settings_do.png"]}
          map={M["eq_settings_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Reset Equalizer",
              onClick: () => {
                click()
                eq.reset()
                eq.setBalance(0)
              },
            },
            {
              // The hidden skin-sound switch: down while the sounds are on.
              color: "0033ff",
              down: skinSounds,
              tooltip: skinSounds ? "Turn Off Skin Sounds" : "Turn On Skin Sounds",
              onClick: () => {
                click()
                setSkinSounds(!skinSounds)
              },
            },
            {
              color: "0066ff",
              down: eq.crossFade,
              tooltip: eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading",
              onClick: () => {
                click()
                eq.setCrossFade(!eq.crossFade)
              },
            },
          ]}
        />
        <ButtonGroup
          x={235}
          y={128}
          img={I["eq_srs_no.png"]}
          hover={I["eq_srs_hov.png"]}
          down={I["eq_srs_do.png"]}
          disabledImg={I["eq_srs_dis.png"]}
          map={M["eq_srs_map.png"]}
          elements={[
            {
              color: "0000ff",
              down: eq.enhancedAudio,
              tooltip: eq.enhancedAudio ? "Turn Off SRS WOW Effects" : "Turn On SRS WOW Effects",
              onClick: () => {
                click()
                eq.setEnhancedAudio(!eq.enhancedAudio)
              },
            },
            {
              color: "0033ff",
              enabled: eq.enhancedAudio,
              tooltip: "Next Speaker Size",
              onClick: () => {
                click()
                eq.nextSpeaker()
              },
            },
          ]}
        />

        {/* LED bar sliders: invisible thumbs, the lit ticks are the value */}
        {eq.gains.map((g, i) => (
          <WmpSlider
            key={i}
            {...LED_SLIDER}
            x={45 + i * 17}
            y={48}
            w={14}
            h={116}
            direction="vertical"
            foreground={I["eq_slider.png"]}
            thumb={I["eq_thumb.png"]}
            borderSize={4}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
          />
        ))}

        <ImageButton
          x={28}
          y={164}
          img={I["eq_prev_no.png"]}
          hover={I["eq_prev_hov.png"]}
          down={I["eq_prev_do.png"]}
          tooltip="Previous Equalizer Preset"
          onClick={() => {
            click()
            eq.previousPreset()
          }}
        />
        <ImageButton
          x={190}
          y={164}
          img={I["eq_next_no.png"]}
          hover={I["eq_next_hov.png"]}
          down={I["eq_next_do.png"]}
          tooltip="Next Equalizer Preset"
          onClick={() => {
            click()
            eq.nextPreset()
          }}
        />
        <SkinText x={73} y={171} w={108} value={eq.presetTitle} font="Tahoma" sizePt={8} bold color={BLUE} align="center" passThrough />

        <Slider
          x={257}
          y={93}
          w={108}
          h={14}
          thumb={I["eq_thumb_3.png"]}
          borderSize={4}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={(v) => {
            setBalanceDrag(true)
            eq.setBalance(v)
          }}
          onCommit={() => setBalanceDrag(false)}
          tooltip={(v) => (balanceDrag ? String(Math.round(v)) : "Balance")}
        />
        <WmpSlider
          {...LED_SLIDER}
          x={86}
          y={196}
          w={106}
          h={14}
          foreground={I["eq_slider_2.png"]}
          thumb={I["eq_thumb_2.png"]}
          borderSize={4}
          min={0}
          max={100}
          value={eq.truBassLevel}
          onChange={eq.setTruBassLevel}
          enabled={eq.enhancedAudio}
          tooltip="TruBass"
        />
        <WmpSlider
          {...LED_SLIDER}
          x={279}
          y={196}
          w={106}
          h={14}
          foreground={I["eq_slider_3.png"]}
          thumb={I["eq_thumb_2.png"]}
          borderSize={4}
          min={0}
          max={100}
          value={eq.wowLevel}
          onChange={eq.setWowLevel}
          enabled={eq.enhancedAudio}
          tooltip="WOW Effect"
        />

        {/* right-justified labels have no width in the .wms, so they sit at their left */}
        {label(287, 78, "Balance")}
        {label(275, 136, "SRS WOW Effects")}
        {label(275, 169, eq.speakerName)}
        {label(206, 197, "WOW Effect")}
        {label(36, 197, "TruBass")}
      </Layer>
    </div>
  )
}
