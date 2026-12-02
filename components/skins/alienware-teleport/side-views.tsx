"use client"

// Alienware Teleport playlist, visualization and equalizer windows (alienware_dl.wms plView /
// visView / eqView), plus the album window (not in the original: the playing album's info and
// cover). They share the white rounded bezel, laid out around a 389x247 design size: "stretch"
// slices grow with the window and the blue-lit centre pieces stay centred.

import { useEffect, useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { useVisPreset, VIS_PRESETS, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets, type ImageName, type SoundName } from "./assets.gen"

const I = assets.images
const M = assets.maps

const DESIGN_W = 389
const DESIGN_H = 247

export const PL_SIZE = { w: 389, h: 247 }
export const VIS_MIN = { w: 300, h: 247 }
export const EQ_SIZE = { w: 389, h: 247 }
export const ALBUM_SIZE = { w: 389, h: 300 }

type Size = { w: number; h: number }

/** The bezel shared by every side window; `endcap` closes the top-left button cluster. */
export function Bezel({
  size,
  endcap,
  onClose,
  win,
  children,
}: {
  size: Size
  endcap?: number
  onClose: () => void
  /** Resizable windows get the bottom-right grip. */
  win?: WindowApi
  children: ReactNode
}) {
  const { w, h } = size
  const gw = w - DESIGN_W
  const gh = h - DESIGN_H
  const midTop = Math.round((h - 92) / 2)
  // onPlResize() / onVisResize() / onEqResize() / onInfoResize(): the lower tiles run h/2 + 30.
  const tile2H = Math.min(h / 2 + 30, h - midTop)
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["f_top_left.png"]} shaped />
      <Layer y={76} z={4} w={175} h={Math.max(0, 100 + gh)} img={I["f_left_tile1.png"]} tiled />
      <Layer y={midTop} z={5} img={I["f_left_center.png"]} />
      <Layer y={midTop} z={4} w={175} h={tile2H} img={I["f_left_tile2.png"]} tiled />
      <Layer y={h - 77} z={5} img={I["f_bot_left.png"]} shaped />
      <Layer x={175} y={h - 77} z={4} w={100 + gw} h={77} img={I["f_bot_tile.png"]} tiled />
      <Layer x={w - 175} y={h - 77} z={7} img={I["f_bot_right.png"]} shaped />
      <Layer x={w - 175} y={midTop} z={6} w={175} h={tile2H} img={I["f_right_tile2.png"]} tiled />
      <Layer x={w - 175} y={midTop} z={7} img={I["f_right_center.png"]} />
      <Layer x={w - 175} y={76} z={4} w={175} h={Math.max(0, 100 + gh)} img={I["f_right_tile1.png"]} tiled />
      <Layer x={w - 175} z={5} img={I["f_top_right.png"]} shaped />
      <Layer x={175} z={4} w={100 + gw} h={170} img={I["f_top_tile.png"]} tiled />

      {endcap !== undefined && <Layer x={endcap} z={20} img={I["f_left_endcap.png"]} />}
      <Layer x={w - 38} z={20} w={28} h={23}>
        <ImageButton img={I["f_close_no.png"]} hover={I["f_close_hov.png"]} down={I["f_close_do.png"]} tooltip="Close" onClick={onClose} />
      </Layer>

      {children}

      {win && (
        <>
          <Layer x={w - 35} y={h - 26} z={40} img={I["f_resize.png"]} passThrough />
          <div
            title="Resize"
            tabIndex={0}
            className="wmp-focus"
            onPointerDown={win.startResize}
            onKeyDown={(e) => {
              // onViewResize(): arrow keys resize by 20 px.
              if (e.key === "ArrowLeft") win.resizeBy(-20, 0)
              if (e.key === "ArrowRight") win.resizeBy(20, 0)
              if (e.key === "ArrowUp") win.resizeBy(0, -20)
              if (e.key === "ArrowDown") win.resizeBy(0, 20)
            }}
            style={{
              position: "absolute",
              left: w - 35,
              top: h - 26,
              width: 35,
              height: 26,
              zIndex: 41,
              clipPath: I["f_resize.png"].region ? `path('${I["f_resize.png"].region}')` : undefined,
              cursor: "nwse-resize",
              pointerEvents: "auto",
              touchAction: "none",
            }}
          />
        </>
      )}
    </div>
  )
}

/** A two-state button that swaps to its "_on" image set while on (toggleShuffle, setSrsEffect, ...). */
function OnOffButton({
  x,
  y,
  base,
  on,
  offTip,
  onTip,
  onClick,
  hoverDown,
}: {
  x: number
  y?: number
  base: string
  on: boolean
  /** Tooltip while off ("Turn ... On") and while on ("Turn ... Off"). */
  offTip: string
  onTip: string
  onClick: () => void
  hoverDown?: ImageName
}) {
  const set = on ? `${base}_on` : base
  return (
    <ImageButton
      x={x}
      y={y}
      img={I[`${set}_no.png` as ImageName]}
      hover={I[`${set}_hov.png` as ImageName]}
      down={I[`${set}_do.png` as ImageName]}
      hoverDown={hoverDown ? I[hoverDown] : undefined}
      tooltip={on ? onTip : offTip}
      onClick={onClick}
    />
  )
}

// ---------------------------------------------------------------------------------------------
// Playlist

export function PlaylistView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: (s: SoundName) => void }) {
  const player = usePlayer()
  return (
    <Bezel size={win} win={win} endcap={66} onClose={onClose}>
      <Layer x={10} z={20} img={I["pl_set_no.png"]}>
        <OnOffButton
          x={0}
          base="pl_shuff"
          on={player.shuffle}
          offTip="Turn Shuffle On"
          onTip="Turn Shuffle Off"
          onClick={() => {
            playSound("button.wav")
            player.setShuffle(!player.shuffle)
          }}
        />
        <OnOffButton
          x={28}
          base="pl_rep"
          on={player.repeat}
          offTip="Turn Repeat On"
          onTip="Turn Repeat Off"
          onClick={() => {
            playSound("button.wav")
            player.setRepeat(!player.repeat)
          }}
        />
      </Layer>

      {/* plFrame: WMP's playlist is a child window, so it sits above the bezel slices. Its drop-down
          (dropDownVisible="true") is the library's album picker. */}
      <div style={{ position: "absolute", left: 30, top: 42, zIndex: 30, pointerEvents: "auto" }}>
        <PlaylistControl
          w={win.w - 60}
          h={win.h - 68}
          columns={win.w > 520 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "artist", "length"]}
          look={{
            // onLoadPl()
            background: "#000000",
            color: "#ffffff",
            playingColor: "#ffffff",
            playingBackground: "#1da0fe",
            selectedBackground: "rgba(29,160,254,0.3)",
            border: "#333333",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </Bezel>
  )
}

// ---------------------------------------------------------------------------------------------
// Visualization

/** The preset a prev/next click lands on (the shared pref updates after this render). */
const presetAfter = (index: number, step: number) => VIS_PRESETS[(index + step + VIS_PRESETS.length) % VIS_PRESETS.length]

export function VisView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: (s: SoundName) => void }) {
  const player = usePlayer()
  const vis = useVisPreset()
  // visEffectsText starts as the effect's title and hides after the view's 6 s timer
  // (hideVisText); onChangeVis() shows "Effect: Preset" and restarts the timer.
  const [caption, setCaption] = useState<{ text: string; key: number } | null>({ text: vis.current.effect, key: 0 })
  useEffect(() => {
    if (!caption) return
    const id = window.setTimeout(() => setCaption(null), 6000)
    return () => window.clearTimeout(id)
  }, [caption])
  const change = (step: () => void, next: number) => {
    playSound("button.wav") // the group's onClick
    step()
    const p = presetAfter(vis.index, next)
    setCaption((c) => ({ text: `${p.effect}: ${p.preset}`, key: (c?.key ?? 0) + 1 }))
  }
  const fw = win.w - 60
  const fh = win.h - 68

  return (
    <Bezel size={win} win={win} endcap={66} onClose={onClose}>
      <Layer x={10} z={20} w={56} h={23}>
        <ButtonGroup
          img={I["vis_set_no.png"]}
          hover={I["vis_set_hov.png"]}
          down={I["vis_set_do.png"]}
          map={M["pl_shuff_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Previous Visualization", onClick: () => change(vis.previous, -1) },
            { color: "0033ff", tooltip: "Next Visualization", onClick: () => change(vis.next, 1) },
          ]}
        />
      </Layer>
      <div
        style={{
          position: "absolute",
          left: 30,
          top: 42,
          width: fw,
          height: fh,
          zIndex: 15,
          background: "#000",
          overflow: "hidden",
          pointerEvents: "auto",
        }}
      >
        <Visualizer w={fw} h={fh} preset={vis.index} playing={player.playState === "playing"} />
        {caption && (
          <SkinText
            y={fh - 20}
            w={fw}
            h={20}
            value={caption.text}
            font="Verdana"
            sizePt={8}
            bold
            color="#ffffff"
            align="center"
            passThrough
          />
        )}
      </div>
    </Bezel>
  )
}

// ---------------------------------------------------------------------------------------------
// Album

/**
 * The album window: the visualization window's bezel, close button and ◀ ▶ pair, which here flip
 * between the album info page (first) and the zoomed cover. The panel sits where visFrame does.
 */
export function AlbumView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: (s: SoundName) => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => {
    playSound("button.wav")
    setPage((p) => (p === "art" ? "info" : "art"))
  }
  const fw = win.w - 60
  const fh = win.h - 68

  return (
    <Bezel size={win} win={win} endcap={66} onClose={onClose}>
      <Layer x={10} z={20} w={56} h={23}>
        <ButtonGroup
          img={I["vis_set_no.png"]}
          hover={I["vis_set_hov.png"]}
          down={I["vis_set_do.png"]}
          map={M["pl_shuff_map.png"]}
          elements={[
            { color: "0000ff", tooltip: tip, onClick: flip },
            { color: "0033ff", tooltip: tip, onClick: flip },
          ]}
        />
      </Layer>
      <div
        style={{
          position: "absolute",
          left: 30,
          top: 42,
          width: fw,
          height: fh,
          zIndex: 15,
          background: "#000",
          overflow: "hidden",
          pointerEvents: "auto",
        }}
      >
        <AlbumInfoPanel
          w={fw}
          h={fh}
          page={page}
          onPage={setPage}
          look={{
            // onLoadPl()'s playlist colours: white on black, the skin's blue, grey rules.
            background: "#000000",
            color: "#ffffff",
            accent: "#1da0fe",
            muted: "#9aa4ae",
            border: "#333333",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </Bezel>
  )
}

// ---------------------------------------------------------------------------------------------
// Equalizer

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
  playSound: (s: SoundName) => void
  soundFx: boolean
  setSoundFx: (on: boolean) => void
}) {
  const eq = useEqualizer()
  const srs = eq.enhancedAudio
  const click = (fn: () => void) => () => {
    playSound("button.wav")
    fn()
  }
  // setSrsEffect(): the speaker / TruBass / WOW labels fade to alpha 100 while SRS is off.
  const srsAlpha = { opacity: srs ? 1 : 100 / 255, transition: "opacity 300ms linear" }
  const label = (x: number, y: number, img: ImageName, tip: string, dim = false) => (
    <div title={tip} style={{ position: "absolute", left: x, top: y, pointerEvents: "auto", ...(dim ? srsAlpha : null) }}>
      <Layer img={I[img]} passThrough />
    </div>
  )
  const thumbs = { thumb: I["balance_thumb_no.png"], thumbHover: I["balance_thumb_hov.png"] }

  return (
    <Bezel size={EQ_SIZE} endcap={94} onClose={onClose}>
      <Layer x={10} z={20} img={I["eq_set_no.png"]}>
        <ButtonGroup
          img={I["eq_set_no.png"]}
          hover={I["eq_set_hov.png"]}
          down={I["eq_set_do.png"]}
          hoverDown={I["eq_set_do_hov.png"]}
          map={M["eq_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Reset Equalizer",
              onClick: click(() => {
                eq.reset()
                eq.setBalance(0)
              }),
            },
          ]}
        />
        {/* toggleSkinFx(): the "_on" image set means skin sounds are OFF. */}
        <OnOffButton
          x={28}
          base="eq_fx"
          on={!soundFx}
          offTip="Turn Off Skin Sounds"
          onTip="Turn On Skin Sounds"
          onClick={click(() => setSoundFx(!soundFx))}
        />
        <OnOffButton
          x={56}
          base="eq_xfade"
          on={eq.crossFade}
          offTip="Turn On Crossfading"
          onTip="Turn Off Crossfading"
          onClick={click(() => eq.setCrossFade(!eq.crossFade))}
        />
      </Layer>

      <Layer x={24} y={36} z={20} img={I["eq_back.png"]}>
        <ImageButton
          x={6}
          y={5}
          img={I["eq_prev_no.png"]}
          hover={I["eq_prev_hov.png"]}
          down={I["eq_prev_do.png"]}
          tooltip="Previous Equalizer Preset"
          onClick={click(eq.previousPreset)}
        />
        <ImageButton
          x={189}
          y={5}
          img={I["eq_next_no.png"]}
          hover={I["eq_next_hov.png"]}
          down={I["eq_next_do.png"]}
          tooltip="Next Equalizer Preset"
          onClick={click(eq.nextPreset)}
        />

        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={18 + i * 18}
            y={32}
            w={18}
            h={113}
            direction="vertical"
            thumb={I["eq_thumb_no.png"]}
            thumbHover={I["eq_thumb_hov.png"]}
            borderSize={15}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={BANDS[i]}
          />
        ))}

        <Slider
          x={240}
          y={21}
          w={83}
          h={18}
          {...thumbs}
          borderSize={14}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={eq.setBalance}
          tooltip={(v) => (Math.round(v) === 0 ? "Balance" : String(Math.round(v)))}
        />

        <OnOffButton
          x={228}
          y={70}
          base="eq_srs"
          on={srs}
          offTip="Turn On SRS WOW Effects"
          onTip="Turn Off SRS WOW Effects"
          hoverDown="eq_srs_do_hov.png"
          onClick={click(() => eq.setEnhancedAudio(!srs))}
        />
        <ImageButton
          x={228}
          y={120}
          img={I["eq_speaker_no.png"]}
          hover={I["eq_speaker_hov.png"]}
          down={I["eq_speaker_do.png"]}
          enabled={srs}
          tooltip="Next Speaker Size"
          onClick={click(eq.nextSpeaker)}
        />

        {/* truBass.visible = wowEffect.visible = eq.enhancedAudio */}
        {srs && (
          <>
            <Slider
              x={49}
              y={176}
              w={102}
              h={18}
              {...thumbs}
              borderSize={14}
              min={0}
              max={100}
              value={eq.truBassLevel}
              onChange={eq.setTruBassLevel}
              tooltip="TruBass"
            />
            <Slider
              x={232}
              y={176}
              w={102}
              h={18}
              {...thumbs}
              borderSize={14}
              min={0}
              max={100}
              value={eq.wowLevel}
              onChange={eq.setWowLevel}
              tooltip="WOW Effect"
            />
          </>
        )}

        <SkinText
          x={53}
          y={8}
          w={115}
          value={eq.presetTitle}
          font="Verdana"
          sizePt={8}
          bold
          color="#000000"
          align="center"
          passThrough
        />

        {label(260, 8, "balance_text.png", "Balance")}
        {label(276, 77, "srs_text.png", "SRS WOW Effects")}
        {label(275, 123, `speaker_${eq.speakerSize}.png` as ImageName, SPEAKERS[eq.speakerSize] ?? SPEAKERS[1], true)}
        {label(3, 179, "trubass_text.png", "TruBass", true)}
        {label(171, 179, "wow_text.png", "WOW Effect", true)}
      </Layer>
    </Bezel>
  )
}
