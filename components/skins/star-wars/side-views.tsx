"use client"

// Star Wars equalizer and visualization windows (sw.wms eqView / visView), plus the album window
// (not in the original: the playing album's info and cover, in the visualization window's frame).

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { EQ_PRESETS, useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { CornerFrame, Layer } from "@/components/wmp/layer"
import { usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import type { SoundName } from "./main-view"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

const AMBER = "#F5A317"
const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

type ImageName = keyof typeof I

/** sliderKey(event, id, step) / eqKey(): arrows nudge a focused slider. */
const nudge = (key: string, step: number) =>
  key === "ArrowUp" || key === "ArrowRight" ? step : key === "ArrowDown" || key === "ArrowLeft" ? -step : 0
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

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
  // setSrsOff('0') on load dims instantly; later toggles fade over 300 ms.
  const [srsFade, setSrsFade] = useState(0)
  const click = () => playSound("button.wav")

  // setPresetText(): the caption is a bitmap, eq_<eq.currentPreset>.png; 21 is CUSTOM.
  const presetIndex = EQ_PRESETS.findIndex((p) => p.name === eq.presetTitle)
  const presetImg = `eq_${presetIndex < 0 ? 21 : presetIndex}.png` as ImageName
  // setSrsOn() / setSrsOff(): alphaBlendTo(255 | 100)
  const srsAlpha = eq.enhancedAudio ? 1 : 100 / 255

  return (
    <div style={{ position: "relative", width: 336, height: 248 }}>
      <Layer x={22} y={36} z={20} img={I["eq_glare.png"]} passThrough />
      <Layer img={I["eq_back.png"]} shaped>
        <ButtonGroup
          x={20}
          y={11}
          img={I["eq_set_no.png"]}
          hover={I["eq_set_hov.png"]}
          down={I["eq_set_do.png"]}
          map={M["eq_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              down: eq.crossFade,
              tooltip: eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading",
              onClick: () => {
                click()
                eq.setCrossFade(!eq.crossFade)
              },
            },
            {
              // The skin-sound switch: down while the sounds are off.
              color: "0033ff",
              down: !skinSounds,
              tooltip: skinSounds ? "Turn Off Skin Sounds" : "Turn On Skin Sounds",
              onClick: () => {
                click()
                setSkinSounds(!skinSounds)
              },
            },
            {
              color: "0066ff",
              tooltip: "Reset Equalizer",
              onClick: () => {
                click()
                eq.reset()
                eq.setBalance(0)
              },
            },
          ]}
        />
        <ImageButton
          x={300}
          y={12}
          img={I["f_close_no.png"]}
          hover={I["f_close_hov.png"]}
          down={I["f_close_do.png"]}
          tooltip="Close"
          onClick={onClose}
        />

        <ImageButton
          x={40}
          y={48}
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
          x={171}
          y={48}
          img={I["eq_next_no.png"]}
          hover={I["eq_next_hov.png"]}
          down={I["eq_next_do.png"]}
          tooltip="Next Equalizer Preset"
          onClick={() => {
            click()
            eq.nextPreset()
          }}
        />
        <Layer x={84} y={54} img={I[presetImg]} title={eq.presetTitle} />

        {eq.gains.map((g, i) => (
          <CustomSlider
            key={i}
            x={47 + i * 14}
            y={71}
            img={I["eq_slider.png"]}
            pos={P["eq_slider_map.png"]}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
            onKeyDown={(e) => {
              const d = nudge(e.key, 1)
              if (d) eq.setGain(i, clamp(g + d, -14, 14))
            }}
          />
        ))}

        <CustomSlider
          layout="vertical"
          x={223}
          y={67}
          img={I["balance_slider.png"]}
          pos={P["balance_slider_map.png"]}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={(v) => {
            setBalanceDrag(true)
            eq.setBalance(v)
          }}
          onCommit={() => setBalanceDrag(false)}
          tooltip={(v) => (balanceDrag ? String(Math.round(v)) : "Balance")}
          onKeyDown={(e) => {
            const d = nudge(e.key, 10)
            if (d) eq.setBalance(clamp(eq.balance + d, -100, 100))
          }}
        />

        <ImageButton
          x={250}
          y={115}
          img={I["eq_srs_no.png"]}
          hover={I["eq_srs_hov.png"]}
          down={I["eq_srs_do.png"]}
          hoverDown={I["eq_srs_hov.png"]}
          isDown={eq.enhancedAudio}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="Turn Off SRS WOW Effects"
          onClick={() => {
            click()
            setSrsFade(300)
            eq.setEnhancedAudio(!eq.enhancedAudio)
          }}
        />
        <ImageButton
          x={250}
          y={151}
          img={I["eq_speaker_no.png"]}
          hover={I["eq_speaker_hov.png"]}
          down={I["eq_speaker_do.png"]}
          disabledImg={I["eq_speaker_dis.png"]}
          enabled={eq.enhancedAudio}
          tooltip="Next Speaker Size"
          onClick={() => {
            click()
            eq.nextSpeaker()
          }}
        />

        {/* the dimmed SRS group */}
        <Layer
          x={217}
          y={137}
          img={I[`speaker_${eq.speakerSize}.png` as ImageName] ?? I["speaker_1.png"]}
          title={eq.speakerName}
          opacity={srsAlpha}
          fadeMs={srsFade}
          passThrough
        />
        <Layer x={34} y={190} img={I["trubass_text.png"]} title="TruBass" opacity={srsAlpha} fadeMs={srsFade} passThrough />
        <Layer x={166} y={190} img={I["wow_text.png"]} title="WOW Effect" opacity={srsAlpha} fadeMs={srsFade} passThrough />
        <Layer x={87} y={190} w={72} h={10} opacity={srsAlpha} fadeMs={srsFade}>
          <CustomSlider
            layout="vertical"
            img={I["srs_slider.png"]}
            pos={P["srs_slider_map.png"]}
            max={100}
            value={eq.truBassLevel}
            onChange={eq.setTruBassLevel}
            enabled={eq.enhancedAudio}
            tooltip="TruBass"
            onKeyDown={(e) => {
              const d = nudge(e.key, 9)
              if (d && eq.enhancedAudio) eq.setTruBassLevel(clamp(eq.truBassLevel + d, 0, 100))
            }}
          />
        </Layer>
        <Layer x={231} y={190} w={72} h={10} opacity={srsAlpha} fadeMs={srsFade}>
          <CustomSlider
            layout="vertical"
            img={I["srs_slider.png"]}
            pos={P["srs_slider_map.png"]}
            max={100}
            value={eq.wowLevel}
            onChange={eq.setWowLevel}
            enabled={eq.enhancedAudio}
            tooltip="WOW Effect"
            onKeyDown={(e) => {
              const d = nudge(e.key, 9)
              if (d && eq.enhancedAudio) eq.setWowLevel(clamp(eq.wowLevel + d, 0, 100))
            }}
          />
        </Layer>
        <Layer x={229} y={103} img={I["srs_text.png"]} title="SRS WOW Effect" passThrough />
      </Layer>
    </div>
  )
}

const VIS_FRAME = {
  topLeft: I["f_top_left.png"],
  top: I["f_top_tile.png"],
  topRight: I["f_top_right.png"],
  left: I["f_left_tile.png"],
  right: I["f_right_tile.png"],
  bottomLeft: I["f_bot_left.png"],
  bottom: I["f_bot_tile.png"],
  bottomRight: I["f_bot_right.png"],
}

/** The shared close button and resize grip of the pl / vis frames. */
export function FrameControls({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const { w, h } = win
  return (
    <>
      <ImageButton
        x={w - 35}
        y={13}
        z={20}
        img={I["f_close_no.png"]}
        hover={I["f_close_hov.png"]}
        down={I["f_close_do.png"]}
        tooltip="Close"
        onClick={onClose}
      />
      <Layer x={w - 33} y={h - 33} z={20} img={I["pl_resize.png"]} passThrough />
      <div
        title="Resize"
        tabIndex={0}
        className="wmp-focus"
        onPointerDown={win.startResize}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") win.resizeBy(-20, 0)
          if (e.key === "ArrowUp") win.resizeBy(0, -20)
          if (e.key === "ArrowRight") win.resizeBy(20, 0)
          if (e.key === "ArrowDown") win.resizeBy(0, 20)
        }}
        style={{
          position: "absolute",
          left: w - 33,
          top: h - 33,
          width: 33,
          height: 33,
          zIndex: 21,
          cursor: "nwse-resize",
          pointerEvents: "auto",
          touchAction: "none",
          clipPath: I["pl_resize.png"].region ? `path('${I["pl_resize.png"].region}')` : undefined,
        }}
      />
    </>
  )
}

/** rateSong('10' | '40' | '60' | '80' | '99'); stars = round(rating * 0.05). */
const RATINGS = ["10", "40", "60", "80", "99"]

export function VisView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: (name: SoundName) => void }) {
  const player = usePlayer()
  const vis = useVisPreset()
  const { w, h } = win
  const fw = w - 42
  const fh = h - 71
  // visMeta / visRating start opaque; visName (the effect name) starts transparent.
  const [elements, setElements] = useState({ alpha: 1, ms: 0 })
  const [nameBar, setNameBar] = useState({ alpha: 0, ms: 0 })
  // UserRating: kept per track in this skin's preferences (there is no media library).
  const songId = player.current?.song.id ?? "none"
  const [rating, setRating] = usePref(ID, `rating:${songId}`, "0")
  const [ratedId, setRatedId] = useState<string | null>(null)

  const hasList = !!player.playlist
  const stars = Math.round(Number(rating) * 0.05)
  const rateText = !hasList ? "" : ratedId === songId ? "Rated" : stars ? "Rating" : "Rate Song"

  const showElements = () => setElements({ alpha: 1, ms: 200 })
  const hideElements = () => {
    if (player.mediaOpen) setElements({ alpha: 0, ms: 400 }) // hideVisElements(): only while media is open
  }
  const step = (dir: 1 | -1) => {
    playSound("button.wav")
    if (dir > 0) vis.next()
    else vis.previous()
    setNameBar({ alpha: 1, ms: 200 })
  }
  const rate = (i: number) => {
    setRating(RATINGS[i])
    setRatedId(songId)
  }

  const star = (img: ImageName) => I[img]

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <CornerFrame w={w} h={h} p={VIS_FRAME} />

      {/* onMouseOut: the effect-name bar fades out (500 ms) when the pointer leaves either button. */}
      <ButtonGroup
        x={20}
        y={11}
        z={20}
        img={I["vis_set_no.png"]}
        hover={I["vis_set_hov.png"]}
        down={I["vis_set_do.png"]}
        map={M["vis_set_map.png"]}
        elements={[
          {
            color: "0000ff",
            tooltip: "Previous Visualization",
            onHover: () => setNameBar({ alpha: 1, ms: 200 }),
            onLeave: () => setNameBar({ alpha: 0, ms: 500 }),
            onClick: () => step(-1),
          },
          {
            color: "0033ff",
            tooltip: "Next Visualization",
            onHover: () => setNameBar({ alpha: 1, ms: 200 }),
            onLeave: () => setNameBar({ alpha: 0, ms: 500 }),
            onClick: () => step(1),
          },
        ]}
      />
      <FrameControls win={win} onClose={onClose} />

      {/* visFrame */}
      <div
        onPointerMove={showElements}
        onPointerLeave={hideElements}
        style={{ position: "absolute", left: 21, top: 36, width: fw, height: fh, zIndex: 22, background: "#000", pointerEvents: "auto" }}
      >
        <Visualizer w={fw} h={fh} preset={vis.index} playing={player.playState === "playing"} />

        {/* visMeta: track title over artist */}
        <Layer w={fw - 100} h={44} z={26} img={I["vis_star_back.png"]} tiled opacity={elements.alpha} fadeMs={elements.ms} passThrough>
          {hasList ? (
            <>
              <SkinText x={5} y={0} w={fw - 104} value={player.current?.song.title ?? ""} font="Tahoma" sizePt={14} bold color={AMBER} passThrough />
              <SkinText x={5} y={21} w={fw - 104} value={player.current?.artist.name ?? ""} font="Tahoma" sizePt={12} color={AMBER} passThrough />
            </>
          ) : (
            <SkinText x={5} y={0} w={fw - 104} value="There are no items in playlist" font="Tahoma" sizePt={12} color={AMBER} passThrough />
          )}
        </Layer>

        {/* visRating */}
        <Layer x={fw - 100} w={100} h={44} z={28} img={I["vis_star_back.png"]} tiled opacity={elements.alpha} fadeMs={elements.ms}>
          {hasList ? (
            [0, 1, 2, 3, 4].map((i) => (
              <ImageButton
                key={i}
                x={i * 20}
                img={star(i < stars ? "vis_star_on.png" : "vis_star_off.png")}
                hover={star(i < stars ? "vis_star_hov.png" : "vis_star_on.png")}
                tooltip={i === 0 ? "1 Star" : `${i + 1} Stars`}
                onClick={() => rate(i)}
              />
            ))
          ) : (
            <Layer x={10} img={I["vis_star_big.png"]} passThrough />
          )}
          <SkinText y={21} w={95} value={rateText} font="Tahoma" sizePt={12} color={AMBER} align="right" passThrough />
        </Layer>

        {/* visName: "Effect - Preset", shown while hovering the vis buttons */}
        <Layer y={fh - 20} w={fw} h={20} z={28} img={I["vis_star_back2.png"]} tiled opacity={nameBar.alpha} fadeMs={nameBar.ms} passThrough>
          <SkinText
            w={fw}
            value={`${vis.current.effect} - ${vis.current.preset}`}
            font="Tahoma"
            sizePt={12}
            color={AMBER}
            align="center"
            passThrough
          />
        </Layer>
      </div>
    </div>
  )
}

export const ALBUM_SIZE = { w: 360, h: 290 }
export const VIS_MIN = { w: 355, h: 238 }

/**
 * The album window: the visualization window's frame, ◀ ▶ pair, close button and resize grip. The
 * ◀ ▶ pair flips between the album info page (first) and the zoomed cover.
 */
export function AlbumView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: (name: SoundName) => void }) {
  const { w, h } = win
  const fw = w - 42
  const fh = h - 71
  const [page, setPage] = useState<AlbumPage>("info")
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => {
    playSound("button.wav")
    setPage((p) => (p === "art" ? "info" : "art"))
  }

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <CornerFrame w={w} h={h} p={VIS_FRAME} />
      <ButtonGroup
        x={20}
        y={11}
        z={20}
        img={I["vis_set_no.png"]}
        hover={I["vis_set_hov.png"]}
        down={I["vis_set_do.png"]}
        map={M["vis_set_map.png"]}
        elements={[
          { color: "0000ff", tooltip: tip, onClick: flip },
          { color: "0033ff", tooltip: tip, onClick: flip },
        ]}
      />
      <FrameControls win={win} onClose={onClose} />

      <div style={{ position: "absolute", left: 21, top: 36, width: fw, height: fh, zIndex: 22, background: "#000", overflow: "hidden", pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={fw}
          h={fh}
          page={page}
          onPage={setPage}
          look={{
            // The skin's amber (formatPlColors) on the visualization screen's black.
            background: "#000000",
            color: "#F2DDB3",
            accent: AMBER,
            muted: "#A0A0A0",
            border: "#5a3a10",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </div>
  )
}
