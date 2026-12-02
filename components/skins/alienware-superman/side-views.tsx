"use client"

// Alienware Superman equalizer and visualization windows (superman.wms eqView / visView), the
// frame pieces they share with the playlist window, and the album window (not in the original:
// the playing album's info and cover, in the visualization window's frame).

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { EQ_PRESETS, useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { CornerFrame, Layer } from "@/components/wmp/layer"
import { usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider, Slider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import type { SoundName } from "./main-view"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

export const YELLOW = "#FFDF1B"
const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

type ImageName = keyof typeof I

const nudge = (key: string, step: number) =>
  key === "ArrowUp" || key === "ArrowRight" ? step : key === "ArrowDown" || key === "ArrowLeft" ? -step : 0
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/** The blue outer frame of the playlist / vis / video windows: 131 px left corners, 83 px right. */
export const OUTER_FRAME = {
  topLeft: I["f_top_left.png"],
  top: I["f_top_tile.png"],
  topRight: I["f_top_right.png"],
  left: I["f_left_tile.png"],
  right: I["f_right_tile.png"],
  bottomLeft: I["f_bot_left.png"],
  bottom: I["f_bot_tile.png"],
  bottomRight: I["f_bot_right.png"],
}

/** Close button (top right) and resize grip shared by the playlist and vis windows. */
export function FrameControls({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const { w, h } = win
  return (
    <>
      <ImageButton
        x={w - 48}
        y={4}
        z={20}
        img={I["f_close_no.png"]}
        hover={I["f_close_hov.png"]}
        down={I["f_close_do.png"]}
        tooltip="Close"
        onClick={onClose}
      />
      <Layer x={w - 25} y={h - 17} z={20} img={I["f_resize.png"]} passThrough />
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
          left: w - 25,
          top: h - 17,
          width: 25,
          height: 17,
          zIndex: 21,
          cursor: "nwse-resize",
          pointerEvents: "auto",
          touchAction: "none",
          clipPath: I["f_resize.png"].region ? `path('${I["f_resize.png"].region}')` : undefined,
        }}
      />
    </>
  )
}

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
  const [srsFade, setSrsFade] = useState(0)
  const click = () => playSound("button.wav")

  const presetIndex = EQ_PRESETS.findIndex((p) => p.name === eq.presetTitle)
  const presetImg = `eq_${presetIndex < 0 ? 21 : presetIndex}.png` as ImageName
  // setSrsOn() / setSrsOff(): the sliders vanish (alpha 0) and their labels nearly do (10).
  const on = eq.enhancedAudio
  const fade = (offAlpha: number) => ({ opacity: on ? 1 : offAlpha / 255, fadeMs: srsFade })

  return (
    <div style={{ position: "relative", width: 356, height: 193 }}>
      <Layer x={9} y={40} z={20} img={I["eq_glare.png"]} passThrough />
      <Layer img={I["eq_back.png"]} shaped>
        <ButtonGroup
          x={16}
          y={5}
          img={I["eq_set_no.png"]}
          hover={I["eq_set_hov.png"]}
          down={I["eq_set_do.png"]}
          map={M["eq_set_map.png"]}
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
              // Skin sounds (down = off). The click is checked before the toggle: it sounds on
              // the way off and stays silent on the way on.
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
              down: eq.crossFade,
              tooltip: eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading",
              onClick: () => {
                click()
                eq.setCrossFade(!eq.crossFade)
              },
            },
          ]}
        />
        <ImageButton
          x={308}
          y={4}
          img={I["f_close_no.png"]}
          hover={I["f_close_hov.png"]}
          down={I["f_close_do.png"]}
          tooltip="Close"
          onClick={onClose}
        />
        <ImageButton
          x={30}
          y={46}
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
          x={165}
          y={46}
          img={I["eq_next_no.png"]}
          hover={I["eq_next_hov.png"]}
          down={I["eq_next_do.png"]}
          tooltip="Next Equalizer Preset"
          onClick={() => {
            click()
            eq.nextPreset()
          }}
        />

        {eq.gains.map((g, i) => (
          <CustomSlider
            key={i}
            x={31 + i * 15}
            y={62}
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

        <Slider
          x={215}
          y={62}
          w={93}
          h={10}
          thumb={I["bal_thumb.png"]}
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

        <ImageButton
          x={191}
          y={88}
          img={I["eq_srs_no.png"]}
          hover={I["eq_srs_hov.png"]}
          down={I["eq_srs_do.png"]}
          isDown={on}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="Turn Off SRS WOW Effects"
          onClick={() => {
            click()
            setSrsFade(300)
            eq.setEnhancedAudio(!on)
          }}
        />
        <ImageButton
          x={191}
          y={118}
          img={I["eq_speaker_no.png"]}
          hover={I["eq_speaker_hov.png"]}
          down={I["eq_speaker_do.png"]}
          disabledImg={I["eq_speaker_dis.png"]}
          enabled={on}
          tooltip="Next Speaker Size"
          onClick={() => {
            click()
            eq.nextSpeaker()
          }}
        />

        <Layer x={77} y={153} w={88} h={12} {...fade(0)}>
          <CustomSlider
            layout="vertical"
            img={I["srs_slider.png"]}
            pos={P["srs_slider_map.png"]}
            max={100}
            value={eq.truBassLevel}
            onChange={eq.setTruBassLevel}
            enabled={on}
            tooltip="TruBass"
            onKeyDown={(e) => {
              const d = nudge(e.key, 9)
              if (d && on) eq.setTruBassLevel(clamp(eq.truBassLevel + d, 0, 100))
            }}
          />
        </Layer>
        <Layer x={241} y={153} w={88} h={12} {...fade(0)}>
          <CustomSlider
            layout="vertical"
            img={I["srs_slider.png"]}
            pos={P["srs_slider_map.png"]}
            max={100}
            value={eq.wowLevel}
            onChange={eq.setWowLevel}
            enabled={on}
            tooltip="WOW Effect"
            onKeyDown={(e) => {
              const d = nudge(e.key, 9)
              if (d && on) eq.setWowLevel(clamp(eq.wowLevel + d, 0, 100))
            }}
          />
        </Layer>

        <Layer
          x={224}
          y={123}
          img={I[`speaker_${eq.speakerSize}.png` as ImageName] ?? I["speaker_1.png"]}
          title={eq.speakerName}
          passThrough
          {...fade(100)}
        />
        <Layer x={225} y={93} img={I["srs_text.png"]} title="SRS WOW Effect" passThrough />
        <Layer x={26} y={153} img={I["trubass_text.png"]} title="TruBass" passThrough {...fade(10)} />
        <Layer x={171} y={153} img={I["wow_text.png"]} title="WOW Effect" passThrough {...fade(10)} />
      </Layer>

      {/* zIndex 40: the bitmap captions */}
      <Layer x={65} y={46} z={40} img={I[presetImg]} title={eq.presetTitle} />
      <Layer x={236} y={48} z={40} img={I["balance_text.png"]} title="Balance" passThrough />
    </div>
  )
}

/** rateSong('10' | '40' | '60' | '80' | '99'); stars = round(rating * 0.05). */
const RATINGS = ["10", "40", "60", "80", "99"]

export function VisView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: (name: SoundName) => void }) {
  const player = usePlayer()
  const vis = useVisPreset()
  const { w, h } = win
  const fw = w - 46
  const fh = h - 66
  const [elements, setElements] = useState({ alpha: 1, ms: 0 })
  const [nameBar, setNameBar] = useState({ alpha: 0, ms: 0 })
  const songId = player.current?.song.id ?? "none"
  const [rating, setRating] = usePref(ID, `rating:${songId}`, "0")
  const [ratedId, setRatedId] = useState<string | null>(null)

  const hasList = !!player.playlist
  const stars = Math.round(Number(rating) * 0.05)
  const rateText = !hasList ? "" : ratedId === songId ? "Rated" : stars ? "Rating" : "Rate Song"
  const step = (dir: 1 | -1) => {
    playSound("button.wav")
    if (dir > 0) vis.next()
    else vis.previous()
    setNameBar({ alpha: 1, ms: 200 })
  }

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <CornerFrame w={w} h={h} p={OUTER_FRAME} />

      {/* onMouseOut: the effect-name bar fades out (500 ms) when the pointer leaves either button. */}
      <ButtonGroup
        x={15}
        y={4}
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

      <div
        onPointerMove={() => setElements({ alpha: 1, ms: 200 })}
        onPointerLeave={() => player.mediaOpen && setElements({ alpha: 0, ms: 400 })}
        style={{ position: "absolute", left: 23, top: 43, width: fw, height: fh, zIndex: 22, background: "#000", pointerEvents: "auto" }}
      >
        <Visualizer w={fw} h={fh} preset={vis.index} playing={player.playState === "playing"} />

        <Layer w={fw - 100} h={44} z={26} img={I["vis_star_back.png"]} tiled opacity={elements.alpha} fadeMs={elements.ms} passThrough>
          {hasList ? (
            <>
              <SkinText x={5} y={0} w={fw - 104} value={player.current?.song.title ?? ""} font="Tahoma" sizePt={14} bold color={YELLOW} passThrough />
              <SkinText x={5} y={21} w={fw - 104} value={player.current?.artist.name ?? ""} font="Tahoma" sizePt={12} color={YELLOW} passThrough />
            </>
          ) : (
            <SkinText x={5} y={0} w={fw - 104} value="There are no items in playlist" font="Tahoma" sizePt={12} color={YELLOW} passThrough />
          )}
        </Layer>

        <Layer x={fw - 100} w={100} h={44} z={28} img={I["vis_star_back.png"]} tiled opacity={elements.alpha} fadeMs={elements.ms}>
          {hasList ? (
            [0, 1, 2, 3, 4].map((i) => (
              <ImageButton
                key={i}
                x={i * 20}
                img={I[i < stars ? "vis_star_on.png" : "vis_star_off.png"]}
                hover={I[i < stars ? "vis_star_hov.png" : "vis_star_on.png"]}
                tooltip={i === 0 ? "1 Star" : `${i + 1} Stars`}
                onClick={() => {
                  setRating(RATINGS[i])
                  setRatedId(songId)
                }}
              />
            ))
          ) : (
            <Layer x={10} img={I["vis_star_big.png"]} passThrough />
          )}
          <SkinText y={21} w={95} value={rateText} font="Tahoma" sizePt={12} color={YELLOW} align="right" passThrough />
        </Layer>

        <Layer y={fh - 20} w={fw} h={20} z={28} img={I["vis_star_back2.png"]} tiled opacity={nameBar.alpha} fadeMs={nameBar.ms} passThrough>
          <SkinText w={fw} value={`${vis.current.effect} - ${vis.current.preset}`} font="Tahoma" sizePt={12} color={YELLOW} align="center" passThrough />
        </Layer>
      </div>

      <ScreenGlare w={w} h={h} />
    </div>
  )
}

/** visView's glareLayer: the glass highlight over the screen (also over the album window's). */
function ScreenGlare({ w, h }: { w: number; h: number }) {
  // resizeVisGlare() gives the bottom tile (named glareTopTile) width - 322 and the top tile
  // (glareBotTile) width - 319, swapping the corner widths: a 3 px seam in the bottom glare.
  const gw = w - 29
  const gh = h - 50
  return (
    <Layer x={9} y={40} z={40} w={gw} h={gh}>
      <Layer z={45} img={I["g_top_left.png"]} passThrough />
      <Layer y={90} z={44} w={219} h={Math.max(0, gh - 138)} img={I["g_left_tile.png"]} tiled passThrough />
      <Layer y={gh - 48} z={45} img={I["g_bot_left.png"]} passThrough />
      <Layer x={242} y={gh - 48} z={44} w={Math.max(0, gw - 322)} h={48} img={I["g_bot_tile.png"]} tiled passThrough />
      <Layer x={gw - 77} y={gh - 48} z={45} img={I["g_bot_right.png"]} passThrough />
      <Layer x={gw - 103} y={90} z={44} w={103} h={Math.max(0, gh - 138)} img={I["g_right_tile.png"]} tiled passThrough />
      <Layer x={gw - 103} z={45} img={I["g_top_right.png"]} passThrough />
      <Layer x={219} z={44} w={Math.max(0, gw - 319)} h={90} img={I["g_top_tile.png"]} tiled passThrough />
    </Layer>
  )
}

export const ALBUM_SIZE = { w: 360, h: 290 }
export const VIS_MIN = { w: 356, h: 192 }

/**
 * The album window: the visualization window's blue frame, ◀ ▶ pair, close button, resize grip and
 * screen glare. The ◀ ▶ pair flips between the album info page (first) and the zoomed cover.
 */
export function AlbumView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: (name: SoundName) => void }) {
  const { w, h } = win
  const fw = w - 46
  const fh = h - 66
  const [page, setPage] = useState<AlbumPage>("info")
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => {
    playSound("button.wav")
    setPage((p) => (p === "art" ? "info" : "art"))
  }

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <CornerFrame w={w} h={h} p={OUTER_FRAME} />
      <ButtonGroup
        x={15}
        y={4}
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

      <div style={{ position: "absolute", left: 23, top: 43, width: fw, height: fh, zIndex: 22, background: "#000", overflow: "hidden", pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={fw}
          h={fh}
          page={page}
          onPage={setPage}
          look={{
            // The skin's yellow over the visualization screen's black; the playlist's dark red rules.
            background: "#000000",
            color: "#FFF6CC",
            accent: YELLOW,
            muted: "#C9B46A",
            border: "#7a0c0e",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>

      <ScreenGlare w={w} h={h} />
    </div>
  )
}
