"use client"

// S.T.A.L.K.E.R. playlist, visualization, equalizer and (unreachable) information windows
// (stalker_pl.wms plView, visView, eqView, infoView), plus the album window (not in the
// original). The window code is TheSkinsFactory's 2005 template, shared with World of Warcraft
// (the kit's components/wmp/tsf.tsx).

import { useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup, type GroupElement } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useAlphaBlend } from "@/components/wmp/motion"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { LibraryPanel, useSaveViewSize, VisScreen } from "@/components/wmp/tsf"
import { useVisPreset } from "@/components/wmp/visualizer"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets, type ImageName } from "./assets.gen"
import { StripSlider } from "./extras"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

type SoundName = keyof typeof assets.sounds
type PlaySound = (name: SoundName) => void

/* ------------------------------------------------------------------------------------------ */
/* Frames                                                                                     */
/* ------------------------------------------------------------------------------------------ */

type Piece = { name: ImageName; x: number; y: number; w?: number; h?: number; z?: number; tiled?: boolean }

/** The playlist's pieces (all zIndex 0, so later ones draw on top). */
const plPieces = (W: number, H: number): Piece[] => [
  { name: "pl_top_left.png", x: 0, y: 0 },
  { name: "pl_left_tile.png", x: 0, y: 121, w: 128, h: H - 242, tiled: true },
  { name: "pl_bot_left.png", x: 0, y: H - 121 },
  { name: "pl_bot_tile.png", x: 128, y: H - 121, w: W - 331, h: 121, tiled: true },
  { name: "pl_bot_right.png", x: W - 203, y: H - 121 },
  { name: "pl_right_tile.png", x: W - 203, y: 121, w: 203, h: H - 242, tiled: true },
  { name: "pl_top_right.png", x: W - 203, y: 0 },
  { name: "pl_top_tile.png", x: 128, y: 0, w: W - 331, h: 129, tiled: true },
]

/** The vis/video/info pieces: corners zIndex 5, tiles 4. At the 218 px minimum height the
 *  corners overlap and the side tiles vanish, as in WMP. */
const fPieces = (W: number, H: number, info: boolean): Piece[] => [
  { name: info ? "i_top_left.png" : "f_top_left.png", x: 0, y: 0, z: 5 },
  { name: "f_left_tile.png", x: 0, y: 121, w: 128, h: H - 242, z: 4, tiled: true },
  { name: "f_bot_left.png", x: 0, y: H - 121, z: 5 },
  { name: "f_bot_tile.png", x: 128, y: H - 121, w: W - 332, h: 121, z: 4, tiled: true },
  { name: "f_bot_right.png", x: W - 204, y: H - 121, z: 5 },
  { name: "f_right_tile.png", x: W - 204, y: 121, w: 204, h: H - 242, z: 4, tiled: true },
  { name: "f_top_right.png", x: W - 204, y: 0, z: 5 },
  { name: "f_top_tile.png", x: 128, y: 0, w: W - 332, h: 129, z: 4, tiled: true },
]

/** An olive military-panel window: frame, the centred "DGU-R1" nameplate (f_mid), close. */
function Frame({
  w,
  h,
  pieces,
  onClose,
  children,
}: {
  w: number
  h: number
  pieces: Piece[]
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {pieces
        .filter((p) => (p.w ?? 1) > 0 && (p.h ?? 1) > 0)
        .map((p) => (
          <Layer key={p.name} x={p.x} y={p.y} z={p.z} w={p.w} h={p.h} img={I[p.name]} tiled={p.tiled} shaped={!p.tiled} />
        ))}
      <Layer x={Math.round((w - 117) / 2)} y={h - 29} z={20} img={I["f_mid.png"]} />
      <ImageButton
        x={w - 39}
        y={8}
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

/**
 * A buttongroup whose own onClick (`checkSoundPref('button.wav')`) fires after any element's,
 * as WMP raised the element's handler and then the group's.
 */
const withGroupClick = (elements: GroupElement[], groupClick: () => void): GroupElement[] =>
  elements.map((el) => ({
    ...el,
    onClick: () => {
      el.onClick?.()
      groupClick()
    },
  }))

/* ------------------------------------------------------------------------------------------ */
/* Playlist                                                                                   */
/* ------------------------------------------------------------------------------------------ */

/**
 * plView (407x250 minimum, resizable, size remembered, at most 500 px tall on load). The CD-rip
 * pill (#0066ff) is left without a handler.
 */
export function PlaylistView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: PlaySound }) {
  const player = usePlayer()
  const [plKey, setPlKey] = useState(0)
  useSaveViewSize(ID, "plWidth", "plHeight", win)
  const { w: W, h: H } = win
  const count = player.playlist?.album.songs.length ?? 0

  return (
    <Frame w={W} h={H} pieces={plPieces(W, H)} onClose={onClose}>
      {/* Shuffle and Repeat each play button.wav twice: once in their own onClick, once in the
          group's. */}
      <ButtonGroup
        x={12}
        y={8}
        z={20}
        img={I["pl_set_no.png"]}
        hover={I["pl_set_hov.png"]}
        down={I["pl_set_do.png"]}
        map={M["eq_set_map.png"]}
        elements={withGroupClick(
          [
            {
              color: "0000ff",
              down: player.shuffle,
              tooltip: player.shuffle ? "Turn Shuffle Off" : "Turn Shuffle On",
              onClick: () => {
                playSound("button.wav")
                player.setShuffle(!player.shuffle)
              },
            },
            {
              color: "0033ff",
              down: player.repeat,
              tooltip: player.repeat ? "Turn Repeat Off" : "Turn Repeat On",
              onClick: () => {
                playSound("button.wav")
                player.setRepeat(!player.repeat)
              },
            },
          ],
          () => playSound("button.wav"),
        )}
      />

      {/* plFrame: playlist1, with formatPlColors() over the striped pl_background.png */}
      <div style={{ position: "absolute", left: 16, top: 42, zIndex: 22, width: W - 165, height: H - 103, background: "#000" }}>
        <PlaylistControl
          key={plKey}
          w={W - 165}
          h={H - 103}
          columns={W - 165 > 420 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
          look={{
            background: "#0b0b0b",
            color: "#C7DAA2",
            playingColor: "#FFD224",
            playingBackground: "#65530E",
            selectedBackground: "#2E2E2E",
            headerBackground: "#1d1a08",
            headerColor: "#C7DAA2",
            border: "#41432E",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>

      <SkinText
        x={W - 133}
        y={66}
        z={25}
        w={109}
        value="Media Library"
        font="Tahoma"
        sizePt={8}
        bold
        color="#C7DAA2"
        align="center"
        passThrough
      />
      <LibraryPanel
        search={{ x: W - 136, y: 44, w: 96, h: 14 }}
        button={{ x: W - 37, y: 44, img: I["pl_search_no.png"], hover: I["pl_search_hov.png"], down: I["pl_search_do.png"] }}
        list={{ x: W - 137, y: 83, w: 121, h: H - 145 }}
        look={{
          background: "#000000",
          color: "#C7DAA2",
          selectedBackground: "#C7DAA2",
          selectedColor: "#000000",
          font: "Arial",
          sizePt: 8,
          searchBackground: "#000000",
          searchColor: "#C7DAA2",
          searchFont: "Verdana",
        }}
        onPlayed={() => setPlKey((k) => k + 1)}
      />

      {/* updatePlInfo(): "N Items in <list>", and calcPlSize(), the total FileSize. Streams have no
          file size, so the sum is NaN and the script's own fallback prints "CD Drive". */}
      <SkinText x={20} y={H - 49} z={20} value={`${count} Items in Now Playing`} font="Verdana" sizePt={8} color="#C7DAA2" passThrough />
      <SkinText
        x={W - 79}
        y={H - 49}
        z={20}
        w={62}
        value={player.playlist ? "CD Drive" : ""}
        font="Verdana"
        sizePt={8}
        color="#C7DAA2"
        align="center"
        passThrough
      />

      <ResizeGrip win={win} x={W - 28} y={H - 29} img={I["pl_resize.png"]} />
    </Frame>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Visualization                                                                              */
/* ------------------------------------------------------------------------------------------ */

/** visView (355x218 minimum, resizable, size remembered). */
export function VisView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: PlaySound }) {
  const vis = useVisPreset()
  const visName = useAlphaBlend(0)
  const showVisEffectsText = () => visName.alphaBlendTo(255, 200)
  const hideVisEffectsText = () => visName.alphaBlendTo(0, 500)
  useSaveViewSize(ID, "visWidth", "visHeight", win)
  const { w: W, h: H } = win

  return (
    <Frame w={W} h={H} pieces={fPieces(W, H, false)} onClose={onClose}>
      {/* Each arrow's onMouseMove / onFocus shows the effect name, its onMouseOut / onBlur hides it. */}
      <ButtonGroup
        x={12}
        y={8}
        z={20}
        img={I["vis_set_no.png"]}
        hover={I["vis_set_hov.png"]}
        down={I["vis_set_do.png"]}
        map={M["vis_set_map.png"]}
        elements={withGroupClick(
          [
            {
              color: "0000ff",
              tooltip: "Previous Visualization",
              onHover: showVisEffectsText,
              onLeave: hideVisEffectsText,
              onFocus: showVisEffectsText,
              onBlur: hideVisEffectsText,
              onClick: () => {
                vis.previous()
                showVisEffectsText()
              },
            },
            {
              color: "0033ff",
              tooltip: "Next Visualization",
              onHover: showVisEffectsText,
              onLeave: hideVisEffectsText,
              onFocus: showVisEffectsText,
              onBlur: hideVisEffectsText,
              onClick: () => {
                vis.next()
                showVisEffectsText()
              },
            },
          ],
          () => playSound("button.wav"),
        )}
      />

      <div style={{ position: "absolute", left: 13, top: 38, zIndex: 22, width: W - 26, height: H - 69, background: "#000" }}>
        <VisScreen
          w={W - 26}
          h={H - 69}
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
      </div>

      <ResizeGrip win={win} x={W - 29} y={H - 29} img={I["f_resize.png"]} />
    </Frame>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Album                                                                                      */
/* ------------------------------------------------------------------------------------------ */

/**
 * The album window (the playing album's art and info) on the visualization window's olive
 * frame, nameplate and close, its vis_set ◀ ▶ (with the group's button.wav) flipping between
 * the info page (first) and the zoomed cover. The info page takes the playlist's colours.
 */
export function AlbumView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: PlaySound }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w: W, h: H } = win
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => setPage((p) => (p === "art" ? "info" : "art"))

  return (
    <Frame w={W} h={H} pieces={fPieces(W, H, false)} onClose={onClose}>
      <ButtonGroup
        x={12}
        y={8}
        z={20}
        img={I["vis_set_no.png"]}
        hover={I["vis_set_hov.png"]}
        down={I["vis_set_do.png"]}
        map={M["vis_set_map.png"]}
        elements={withGroupClick(
          [
            { color: "0000ff", tooltip: tip, onClick: flip },
            { color: "0033ff", tooltip: tip, onClick: flip },
          ],
          () => playSound("button.wav"),
        )}
      />

      <div style={{ position: "absolute", left: 13, top: 38, zIndex: 22, width: W - 26, height: H - 69, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={W - 26}
          h={H - 69}
          page={page}
          onPage={setPage}
          look={{
            background: "#0b0b0b",
            color: "#C7DAA2",
            accent: "#FFD224",
            muted: "#8c9872",
            border: "#41432E",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>

      <ResizeGrip win={win} x={W - 29} y={H - 29} img={I["f_resize.png"]} />
    </Frame>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Equalizer                                                                                  */
/* ------------------------------------------------------------------------------------------ */

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
/** The names painted on speaker_N.png (eq.currentSpeakerName). */
const SPEAKER_NAMES = ["Headphones", "Normal Speakers", "Large Speakers"]

/**
 * eqView (332x250): LED-bar sliders, SRS WOW, balance, and the skin-sound switch hidden in the
 * top-left pill group.
 */
export function EqView({
  onClose,
  playSound,
  soundFx,
  setSoundFx,
}: {
  onClose: () => void
  playSound: PlaySound
  soundFx: boolean
  setSoundFx: (on: boolean) => void
}) {
  const eq = useEqualizer()
  // onLoadEq(): setSrsOn() or setSrsOff('0'). Off dims the labels and both SRS sliders to 100.
  const srsAlpha = useAlphaBlend(eq.enhancedAudio ? 255 : 100)
  const [balanceTip, setBalanceTip] = useState("Balance")
  const srs = eq.enhancedAudio

  // setSrsEffect() -> setSrsOn() / setSrsOff('300')
  const setSrsEffect = () => {
    if (!srs) {
      eq.setEnhancedAudio(true)
      srsAlpha.alphaBlendTo(255, 300)
    } else {
      eq.setEnhancedAudio(false)
      srsAlpha.alphaBlendTo(100, 300)
    }
  }
  const buttonSound = () => playSound("button.wav")

  /** eqKey(event, n) and sliderKey(event, id, step): Up/Right raise, Down/Left lower. */
  const arrows = (step: number, apply: (delta: number) => void) => (e: { key: string }) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") apply(step)
    if (e.key === "ArrowDown" || e.key === "ArrowLeft") apply(-step)
  }

  return (
    <div style={{ position: "relative", width: 332, height: 250 }}>
      <Layer x={15} y={38} z={20} img={I["eq_glare.png"]} passThrough />
      <Layer img={I["eq_back.png"]} shaped>
        {/* #0033ff is the skin-sound switch (toggleSkinFx); the group's button.wav plays after
            it, so turning sounds off is silent and turning them on clicks. */}
        <ButtonGroup
          x={12}
          y={8}
          img={I["eq_set_no.png"]}
          hover={I["eq_set_hov.png"]}
          down={I["eq_set_do.png"]}
          map={M["eq_set_map.png"]}
          elements={withGroupClick(
            [
              {
                color: "0000ff",
                down: eq.crossFade,
                tooltip: eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading",
                onClick: () => eq.setCrossFade(!eq.crossFade),
              },
              {
                color: "0033ff",
                down: !soundFx,
                tooltip: soundFx ? "Turn Off Skin Sounds" : "Turn On Skin Sounds",
                onClick: () => setSoundFx(!soundFx),
              },
              {
                color: "0066ff",
                tooltip: "Reset Equalizer",
                onClick: () => {
                  eq.reset()
                  eq.setBalance(0)
                  setBalanceTip("Balance")
                },
              },
            ],
            buttonSound,
          )}
        />
        <ImageButton
          x={294}
          y={8}
          img={I["f_close_no.png"]}
          hover={I["f_close_hov.png"]}
          down={I["f_close_do.png"]}
          tooltip="Close"
          onClick={onClose}
        />
        <ButtonGroup
          x={33}
          y={50}
          img={I["eq_nav_no.png"]}
          hover={I["eq_nav_hov.png"]}
          down={I["eq_nav_do.png"]}
          map={M["eq_nav_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Previous Equalizer Preset",
              onClick: () => {
                eq.previousPreset()
                buttonSound()
              },
            },
            {
              color: "0033ff",
              tooltip: "Next Equalizer Preset",
              onClick: () => {
                eq.nextPreset()
                buttonSound()
              },
            },
          ]}
        />

        {eq.gains.map((g, i) => (
          <StripSlider
            key={i}
            x={42 + i * 15}
            y={76}
            img={I["eq_slider.png"]}
            pos={P["eq_slider_map.png"]}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
            onKeyDown={arrows(1, (d) => eq.setGain(i, Math.max(-14, Math.min(14, g + d))))}
          />
        ))}

        <StripSlider
          x={226}
          y={72}
          img={I["balance_slider.png"]}
          pos={P["srs_slider_map.png"]}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={(v) => {
            eq.setBalance(v)
            setBalanceTip(String(Math.round(v))) // updateBalToolTip()
          }}
          onCommit={() => setBalanceTip("Balance")}
          tooltip={balanceTip}
          onKeyDown={arrows(10, (d) => eq.setBalance(Math.max(-100, Math.min(100, eq.balance + d))))}
        />

        <ButtonGroup
          x={245}
          y={119}
          img={I["eq_srs_no.png"]}
          hover={I["eq_srs_hov.png"]}
          down={I["eq_srs_do.png"]}
          disabledImg={I["eq_srs_dis.png"]}
          map={M["eq_srs_map.png"]}
          elements={withGroupClick(
            [
              {
                color: "0000ff",
                down: srs,
                tooltip: srs ? "Turn Off SRS WOW Effects" : "Turn On SRS WOW Effects",
                onClick: setSrsEffect,
              },
              // toggleSpeaker() -> setSpeaker(): speaker_N.png
              { color: "0033ff", enabled: srs, tooltip: "Next Speaker Size", onClick: eq.nextSpeaker },
            ],
            buttonSound,
          )}
        />

        {/* Disabled buttons used as labels; the SRS ones fade with setSrsOn/Off */}
        <Layer
          x={218}
          y={142}
          img={I[`speaker_${eq.speakerSize}.png` as ImageName]}
          opacity={srsAlpha.opacity}
          fadeMs={srsAlpha.fadeMs}
          title={SPEAKER_NAMES[eq.speakerSize]}
        />
        <Layer x={218} y={106} img={I["srs_text.png"]} title="SRS WOW Effect" />
        <Layer x={27} y={190} img={I["trubass_text.png"]} opacity={srsAlpha.opacity} fadeMs={srsAlpha.fadeMs} title="TruBass" />
        <Layer x={164} y={190} img={I["wow_text.png"]} opacity={srsAlpha.opacity} fadeMs={srsAlpha.fadeMs} title="WOW Effect" />

        <StripSlider
          x={78}
          y={189}
          img={I["srs_slider.png"]}
          pos={P["srs_slider_map.png"]}
          max={100}
          value={eq.truBassLevel}
          onChange={eq.setTruBassLevel}
          enabled={srs}
          tooltip="TruBass"
          opacity={srsAlpha.opacity}
          fadeMs={srsAlpha.fadeMs}
          onKeyDown={arrows(9, (d) => eq.setTruBassLevel(Math.max(0, Math.min(100, eq.truBassLevel + d))))}
        />
        <StripSlider
          x={227}
          y={189}
          img={I["srs_slider.png"]}
          pos={P["srs_slider_map.png"]}
          max={100}
          value={eq.wowLevel}
          onChange={eq.setWowLevel}
          enabled={srs}
          tooltip="WOW Effect"
          opacity={srsAlpha.opacity}
          fadeMs={srsAlpha.fadeMs}
          onKeyDown={arrows(9, (d) => eq.setWowLevel(Math.max(0, Math.min(100, eq.wowLevel + d))))}
        />

        <SkinText x={70} y={50} w={90} value={eq.presetTitle} font="Tahoma" sizePt={8} bold color="#C7DAA2" align="center" passThrough />
      </Layer>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Information (unreachable)                                                                  */
/* ------------------------------------------------------------------------------------------ */

/**
 * infoView: an empty framed window (355x215) left over from the template. Nothing in the skin
 * opens it; it only appears when the `infoViewer` preference is "true" at load.
 */
export function InfoView({ onClose }: { onClose: () => void }) {
  return (
    <Frame w={355} h={215} pieces={fPieces(355, 215, true)} onClose={onClose}>
      {null}
    </Frame>
  )
}
