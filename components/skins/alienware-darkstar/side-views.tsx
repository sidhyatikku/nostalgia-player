"use client"

// Alienware Darkstar playlist, visualization and equalizer windows (aw_dark.wms plView / visView /
// eqView), plus the album window (not in the original). They share one frame built from eight
// bitmap slices (TSF's 2005 template).

import { useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup, type GroupElement } from "@/components/wmp/button-group"
import { EQ_PRESETS, useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useAlphaBlend } from "@/components/wmp/motion"
import { Picture } from "@/components/wmp/picture"
import { PlaylistControl } from "@/components/wmp/playlist"
import { CustomSlider } from "@/components/wmp/sliders"
import { useSaveViewSize, VisScreen } from "@/components/wmp/tsf"
import { useVisPreset } from "@/components/wmp/visualizer"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets, type ImageName } from "./assets.gen"
import type { SoundName } from "./main-view"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

type PlaySound = (name: SoundName) => void

export const PL_MIN = { w: 380, h: 220 }
export const VIS_MIN = { w: 340, h: 181 }
export const ALBUM_SIZE = { w: 360, h: 300 }
export const ALBUM_MIN = { w: 340, h: 220 }
/** loadEQPrefs() forces the EQ window to its minimum size; it has no resize grip. */
export const EQ_SIZE = { w: 325, h: 235 }

/** Adds the click sound in front of every element's own handler (checkSoundPref('click.wav')). */
const withClick = (elements: GroupElement[], playSound: PlaySound): GroupElement[] =>
  elements.map((el) => ({
    ...el,
    onClick: () => {
      playSound("click.wav")
      el.onClick?.()
    },
  }))

/**
 * The eight slices, laid out for a w x h window. At the declared 278x181 the stretchy pieces are
 * exactly 11 px (7 for the top), and they grow with the window.
 */
function Frame({ w, h, onClose, children }: { w: number; h: number; onClose: () => void; children: ReactNode }) {
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["f_top_left.png"]} />
      <Layer y={90} z={4} w={94} h={h - 170} img={I["f_left_s.png"]} tiled />
      <Layer y={h - 80} z={5} img={I["f_bot_left.png"]} />
      <Layer x={90} y={h - 80} z={4} w={w - 177 - 90} h={80} img={I["f_bot_s.png"]} tiled />
      <Layer x={w - 177} y={h - 80} z={5} img={I["f_bot_right.png"]} />
      <Layer x={w - 177} y={90} z={4} w={177} h={h - 170} img={I["f_right_s.png"]} tiled />
      <Layer x={w - 177} z={5} img={I["f_top_right.png"]} />
      <Layer x={94} z={4} w={w - 177 - 94} h={101} img={I["f_top_s.png"]} tiled />

      <ImageButton
        x={w - 40}
        z={20}
        img={I["f_close_no.png"]}
        hover={I["f_close_hov.png"]}
        down={I["f_close_do.png"]}
        tooltip="Close"
        onClick={onClose}
      />
      {children}
    </div>
  )
}

/** plOutline / visFrame: the black area inside the frame, 13,25 · (w-26) x (h-50). */
function Inner({ w, h, z, children }: { w: number; h: number; z: number; children: ReactNode }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 13,
        top: 25,
        zIndex: z,
        width: w - 26,
        height: h - 50,
        background: "#000",
        pointerEvents: "auto",
      }}
    >
      {children}
    </div>
  )
}

export function PlaylistView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: PlaySound }) {
  const player = usePlayer()
  // loadPlPrefs() / savePlPrefs()
  useSaveViewSize(ID, "plWidth", "plHeight", win)
  const { w, h } = win

  return (
    <Frame w={w} h={h} onClose={onClose}>
      <ButtonGroup
        x={12}
        z={20}
        img={I["pl_set_no.png"]}
        hover={I["pl_set_hov.png"]}
        down={I["pl_set_do.png"]}
        map={M["pl_set_map.png"]}
        elements={withClick(
          [
            {
              color: "0000ff",
              down: player.shuffle,
              tooltip: player.shuffle ? "Turn Shuffle Off" : "Turn Shuffle On",
              onClick: () => player.setShuffle(!player.shuffle),
            },
            {
              color: "0033ff",
              down: player.repeat,
              tooltip: player.repeat ? "Turn Repeat Off" : "Turn Repeat On",
              onClick: () => player.setRepeat(!player.repeat),
            },
          ],
          playSound,
        )}
      />

      <Inner w={w} h={h} z={10}>
        <PlaylistControl
          w={w - 26}
          h={h - 50}
          columns={w > 480 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
          look={{
            background: "#000000",
            color: "#c3c3c3",
            playingColor: "#ffffff",
            playingBackground: "#FF1425",
            selectedBackground: "rgba(255,20,37,0.25)",
            border: "#3a3a3a",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </Inner>

      <ResizeGrip win={win} x={w - 30} y={h - 22} img={I["f_resize.png"]} />
    </Frame>
  )
}

export function VisView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: PlaySound }) {
  const vis = useVisPreset()
  // visName: showVisEffectsText() / hideVisEffectsText()
  const visName = useAlphaBlend(0)
  const showVisEffectsText = () => visName.alphaBlendTo(255, 200)
  const hideVisEffectsText = () => visName.alphaBlendTo(0, 500)
  // onLoadVis() / onCloseVis()
  useSaveViewSize(ID, "visWidth", "visHeight", win)
  const { w, h } = win

  return (
    <Frame w={w} h={h} onClose={onClose}>
      <div onPointerLeave={hideVisEffectsText} onFocus={showVisEffectsText} onBlur={hideVisEffectsText}>
        <ButtonGroup
          x={12}
          z={20}
          img={I["vis_nav_no.png"]}
          hover={I["vis_nav_hov.png"]}
          down={I["vis_nav_do.png"]}
          map={M["pl_set_map.png"]}
          elements={withClick(
            [
              { color: "0000ff", tooltip: "Previous Visualization", onHover: showVisEffectsText, onClick: vis.previous },
              { color: "0033ff", tooltip: "Next Visualization", onHover: showVisEffectsText, onClick: vis.next },
            ],
            playSound,
          )}
        />
      </div>

      <Inner w={w} h={h} z={22}>
        <VisScreen
          w={w - 26}
          h={h - 50}
          name={visName}
          look={{
            back: I["vis_star_back.png"],
            back2: I["vis_star_back2.png"],
            starOn: I["vis_star_on.png"],
            starOff: I["vis_star_off.png"],
            starHov: I["vis_star_hov.png"],
            starAuto: I["vis_star_auto.png"],
            starBig: I["vis_star_big.png"],
          }}
        />
      </Inner>

      <ResizeGrip win={win} x={w - 30} y={h - 22} img={I["f_resize.png"]} />
    </Frame>
  )
}

/**
 * The album window (the playing album's art and info): the visualization window's frame, × and
 * resize grip, with its ◀ ▶ strip flipping between the info page (first) and the zoomed cover.
 */
export function AlbumView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: PlaySound }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const flip = () => setPage((p) => (p === "art" ? "info" : "art"))
  const tip = page === "art" ? "Album Info" : "Album Art"
  const { w, h } = win

  return (
    <Frame w={w} h={h} onClose={onClose}>
      <ButtonGroup
        x={12}
        z={20}
        img={I["vis_nav_no.png"]}
        hover={I["vis_nav_hov.png"]}
        down={I["vis_nav_do.png"]}
        map={M["pl_set_map.png"]}
        elements={withClick(
          [
            { color: "0000ff", tooltip: tip, onClick: flip },
            { color: "0033ff", tooltip: tip, onClick: flip },
          ],
          playSound,
        )}
      />

      <Inner w={w} h={h} z={22}>
        <AlbumInfoPanel
          w={w - 26}
          h={h - 50}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#c3c3c3",
            accent: "#FF1425",
            muted: "#808080",
            border: "#3a3a3a",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </Inner>

      <ResizeGrip win={win} x={w - 30} y={h - 22} img={I["f_resize.png"]} />
    </Frame>
  )
}

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
/** Arrow keys: Right/Up raise, Left/Down lower. */
const arrowStep = (key: string) => (key === "ArrowRight" || key === "ArrowUp" ? 1 : key === "ArrowLeft" || key === "ArrowDown" ? -1 : 0)

export function EqView({
  onClose,
  playSound,
  soundFx,
  toggleSkinFx,
}: {
  onClose: () => void
  playSound: PlaySound
  soundFx: boolean
  toggleSkinFx: () => void
}) {
  const eq = useEqualizer()
  // setSrsOn() / setSrsOff(speed): the TruBass and WOW sliders fade to 255 / 100.
  // loadEQPrefs() applies the current state with no fade.
  const srsAlpha = useAlphaBlend(eq.enhancedAudio ? 255 : 100)

  // setPresetText(): presetText.image = "eq_" + eq.currentPreset + ".png" (21 = Custom).
  const presetIndex = EQ_PRESETS.findIndex((p) => p.name === eq.presetTitle)
  const presetImage = `eq_${presetIndex < 0 ? 21 : presetIndex}.png` as ImageName
  const speakerImage = `speaker_${eq.speakerSize}.png` as ImageName

  // setSrsEffect()
  const setSrsEffect = () => {
    const on = !eq.enhancedAudio
    eq.setEnhancedAudio(on)
    srsAlpha.alphaBlendTo(on ? 255 : 100, 500)
  }

  return (
    <Frame w={EQ_SIZE.w} h={EQ_SIZE.h} onClose={onClose}>
      <Layer x={10} y={22} z={20} img={I["eq_back.png"]}>
        {eq.gains.map((g, i) => (
          <CustomSlider
            key={i}
            x={16 + i * 15}
            y={8}
            img={I["eq_slider.png"]}
            pos={P["eq_slider_map.png"]}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
            onKeyDown={(e) => {
              // eqKey(event, level): ±1 dB
              const d = arrowStep(e.key)
              if (d) eq.setGain(i, clamp(g + d, -14, 14))
            }}
          />
        ))}

        <ButtonGroup
          x={10}
          y={140}
          img={I["eq_nav_no.png"]}
          hover={I["eq_nav_hov.png"]}
          down={I["eq_nav_do.png"]}
          map={M["eq_nav_map.png"]}
          elements={withClick(
            [
              { color: "0000ff", tooltip: "Previous Equalizer Preset", onClick: eq.previousPreset },
              { color: "0033ff", tooltip: "Next Equalizer Preset", onClick: eq.nextPreset },
            ],
            playSound,
          )}
        />
        {/* presetText: the preset name is a picture, tooltip = eq.currentPresetTitle */}
        <div title={eq.presetTitle} style={{ position: "absolute", left: 49, top: 145, pointerEvents: "auto" }}>
          <Picture img={I[presetImage]} />
        </div>

        <ButtonGroup
          x={186}
          y={10}
          img={I["eq_buttons_no.png"]}
          hover={I["eq_buttons_hov.png"]}
          down={I["eq_buttons_do.png"]}
          map={M["eq_buttons_map.png"]}
          elements={withClick(
            [
              {
                color: "0000ff",
                tooltip: "Reset Equalizer",
                onClick: () => {
                  eq.reset()
                  eq.setBalance(0)
                },
              },
              // fxButton: the click plays before the toggle, so switching off clicks and
              // switching on is silent.
              {
                color: "0033ff",
                down: !soundFx,
                tooltip: soundFx ? "Turn Off Skin Sounds" : "Turn On Skin Sounds",
                onClick: toggleSkinFx,
              },
              {
                color: "0066ff",
                down: eq.crossFade,
                tooltip: eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading",
                onClick: () => eq.setCrossFade(!eq.crossFade),
              },
            ],
            playSound,
          )}
        />

        <CustomSlider
          x={193}
          y={59}
          img={I["eq_balance.png"]}
          pos={P["balance_map.png"]}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={eq.setBalance}
          tooltip="Balance"
          onKeyDown={(e) => {
            // sliderKey(event, 'player.settings.balance', '10')
            const d = arrowStep(e.key)
            if (d) eq.setBalance(clamp(eq.balance + d * 10, -100, 100))
          }}
        />

        <ButtonGroup
          x={186}
          y={96}
          img={I["eq_srs_no.png"]}
          hover={I["eq_srs_hov.png"]}
          down={I["eq_srs_do.png"]}
          disabledImg={I["eq_srs_dis.png"]}
          map={M["eq_srs_map.png"]}
          elements={withClick(
            [
              {
                color: "0000ff",
                down: eq.enhancedAudio,
                tooltip: eq.enhancedAudio ? "Turn Off SRS WOW Effects" : "Turn On SRS WOW Effects",
                onClick: setSrsEffect,
              },
              { color: "0033ff", tooltip: "Next Speaker Size", enabled: eq.enhancedAudio, onClick: eq.nextSpeaker },
            ],
            playSound,
          )}
        />
        {/* speakerText: speaker_<eq.speakerSize>.png, disabled, tooltip = eq.currentSpeakerName */}
        <div title={eq.speakerName} style={{ position: "absolute", left: 224, top: 139, pointerEvents: "auto" }}>
          <Picture img={I[speakerImage]} />
        </div>

        <Layer w={306} h={192} opacity={srsAlpha.opacity} fadeMs={srsAlpha.fadeMs}>
          <CustomSlider
            x={76}
            y={170}
            img={I["eq_slider2.png"]}
            pos={P["eq_slider2_map.png"]}
            min={0}
            max={100}
            value={eq.truBassLevel}
            onChange={eq.setTruBassLevel}
            enabled={eq.enhancedAudio}
            tooltip="TruBass"
            onKeyDown={(e) => {
              const d = arrowStep(e.key)
              if (d && eq.enhancedAudio) eq.setTruBassLevel(clamp(eq.truBassLevel + d * 9, 0, 100))
            }}
          />
          <CustomSlider
            x={227}
            y={170}
            img={I["eq_slider2.png"]}
            pos={P["eq_slider2_map.png"]}
            min={0}
            max={100}
            value={eq.wowLevel}
            onChange={eq.setWowLevel}
            enabled={eq.enhancedAudio}
            tooltip="WOW Effect"
            onKeyDown={(e) => {
              const d = arrowStep(e.key)
              if (d && eq.enhancedAudio) eq.setWowLevel(clamp(eq.wowLevel + d * 9, 0, 100))
            }}
          />
        </Layer>
      </Layer>
    </Frame>
  )
}
