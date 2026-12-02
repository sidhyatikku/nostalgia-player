"use client"

// Xbox: Live Remix playlist, visualization and equalizer windows (xlive.wms plView / visView /
// eqView), plus the album window (not in the original: the playing album's info and art, dressed
// as the vis window). The video window and its settings "remote" aren't ported: they only opened
// for video.

import { useEffect, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { useVisPreset, VIS_PRESETS, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { CloseButton, Frame, ResizeGrip } from "./frame"
import type { SoundName } from "./main-view"

const I = assets.images
const ID = assets.id

type ViewProps = { win: WindowApi; onClose: () => void; playSound: (name: SoundName) => void }

/**
 * slide="false" sliders: the tiled foreground is revealed in place from the min end up to the
 * thumb's centre (rounded from the left / top), following the bound value rather than the drag.
 */
const REVEAL = { slide: false, fillSnap: "start", fillFollows: "value" } as const

const gif = (name: string) => ({
  img: I[`${name}_no.gif` as "f_close_no.gif"],
  hover: I[`${name}_hov.gif` as "f_close_no.gif"],
  down: I[`${name}_do.gif` as "f_close_no.gif"],
})

/** saveViewSize() on close, here on every resize: autoSizeView() restores it. */
function useSavedSize(win: WindowApi, key: "pl" | "vis") {
  const [, setW] = usePref(ID, `${key}Width`, "--")
  const [, setH] = usePref(ID, `${key}Height`, "--")
  useEffect(() => {
    setW(String(win.w))
    setH(String(win.h))
  }, [win.w, win.h, setW, setH])
}

// ---------------------------------------------------------------------------------------------

export function PlaylistView({ win, onClose, playSound }: ViewProps) {
  const player = usePlayer()
  useSavedSize(win, "pl")
  return (
    <Frame w={win.w} h={win.h}>
      {/* Shuffle / repeat: the sound comes after the toggle here. */}
      <ImageButton
        x={22}
        y={5}
        z={20}
        {...gif("pl_shuff")}
        isDown={player.shuffle}
        tooltip="Turn Shuffle On"
        downTooltip="Turn Shuffle Off"
        onClick={() => {
          player.setShuffle(!player.shuffle)
          playSound("button.wav")
        }}
      />
      <ImageButton
        x={44}
        y={5}
        z={20}
        {...gif("pl_repeat")}
        isDown={player.repeat}
        tooltip="Turn Repeat On"
        downTooltip="Turn Repeat Off"
        onClick={() => {
          player.setRepeat(!player.repeat)
          playSound("button.wav")
        }}
      />
      <CloseButton w={win.w} onClick={onClose} />

      <div style={{ position: "absolute", left: 64, top: 64, zIndex: 10, background: "#000", pointerEvents: "auto" }}>
        <PlaylistControl
          w={win.w - 128}
          h={win.h - 128}
          columns={win.w > 520 ? ["title", "artist", "album", "length"] : ["title", "artist", "length"]}
          look={{
            background: "#000000",
            color: "#aeaeae",
            playingColor: "#ffffff",
            playingBackground: "#D27538",
            selectedBackground: "rgba(210,117,56,0.25)",
            border: "#4a3020",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>

      {/* Add / Delete opened a file dialog and removed the selection. The list here is the
          music library, so they only click. */}
      <ImageButton
        x={22}
        y={win.h - 24}
        z={20}
        {...gif("pl_add")}
        tooltip="Add to Playlist"
        onClick={() => playSound("button.wav")}
      />
      <ImageButton
        x={44}
        y={win.h - 24}
        z={20}
        {...gif("pl_del")}
        tooltip="Delete from Playlist"
        onClick={() => playSound("button.wav")}
      />
      <ResizeGrip win={win} />
    </Frame>
  )
}

// ---------------------------------------------------------------------------------------------

const VIS_AT = (i: number) => VIS_PRESETS[((i % VIS_PRESETS.length) + VIS_PRESETS.length) % VIS_PRESETS.length]

export function VisView({ win, onClose, playSound }: ViewProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  useSavedSize(win, "vis")
  const maskW = win.w - 128
  const maskH = win.h - 128

  // The name overlay: the view's own 6 s timer hides it after opening (it shows the effect
  // title until then); displayVisText() shows "Effect: Preset" for another 6 s.
  const [text, setText] = useState<{ value: string; key: number; shown: boolean }>({
    value: vis.current.effect,
    key: 0,
    shown: true,
  })
  useEffect(() => {
    const id = window.setTimeout(() => setText((t) => ({ ...t, shown: false })), 6000)
    return () => window.clearTimeout(id)
  }, [text.key])
  const displayVisText = (next: { effect: string; preset: string }) =>
    setText((t) => ({ value: `${next.effect}: ${next.preset}`, key: t.key + 1, shown: true }))

  return (
    <Frame w={win.w} h={win.h}>
      <ImageButton
        x={22}
        y={5}
        z={20}
        {...gif("vis_prev")}
        tooltip="Previous Visualization"
        onClick={() => {
          playSound("button.wav")
          vis.previous()
          displayVisText(VIS_AT(vis.index - 1))
        }}
      />
      <ImageButton
        x={44}
        y={5}
        z={20}
        {...gif("vis_next")}
        tooltip="Next Visualization"
        onClick={() => {
          playSound("button.wav")
          vis.next()
          displayVisText(VIS_AT(vis.index + 1))
        }}
      />
      <CloseButton w={win.w} onClick={onClose} />

      {/* visMask (z 20) */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: "absolute",
          left: 64,
          top: 64,
          width: maskW,
          height: maskH,
          zIndex: 20,
          background: "#000",
          overflow: "hidden",
          pointerEvents: "auto",
        }}
      >
        <Visualizer w={maskW} h={maskH} preset={vis.index} playing={player.playState === "playing"} />
        <SkinText
          y={maskH - 20}
          w={maskW}
          h={20}
          value={text.value}
          font="Verdana"
          sizePt={8}
          bold
          color="#ffffff"
          align="center"
          visible={text.shown}
          passThrough
        />
      </div>
      <ResizeGrip win={win} />
    </Frame>
  )
}

// ---------------------------------------------------------------------------------------------

/**
 * The album window: visView's frame, ◀ ▶ (here flipping between the album info, first, and the
 * zoomed cover), × and grip.
 */
export function AlbumView({ win, onClose, playSound }: ViewProps) {
  const [page, setPage] = useState<AlbumPage>("info")
  const flip = () => {
    playSound("button.wav")
    setPage((p) => (p === "art" ? "info" : "art"))
  }
  const tip = page === "art" ? "Album Info" : "Album Art"
  return (
    <Frame w={win.w} h={win.h}>
      <ImageButton x={22} y={5} z={20} {...gif("vis_prev")} tooltip={tip} onClick={flip} />
      <ImageButton x={44} y={5} z={20} {...gif("vis_next")} tooltip={tip} onClick={flip} />
      <CloseButton w={win.w} onClick={onClose} />

      <div style={{ position: "absolute", left: 64, top: 64, zIndex: 20, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={win.w - 128}
          h={win.h - 128}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#c8c8c8",
            accent: "#FFE633",
            muted: "#8c8c8c",
            border: "#4a3020",
            font: "Tahoma",
            titleFont: "Arial",
            sizePt: 8,
          }}
        />
      </div>
      <ResizeGrip win={win} />
    </Frame>
  )
}

// ---------------------------------------------------------------------------------------------

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

export function EqView({
  win,
  onClose,
  playSound,
  soundFx,
  toggleSkinFx,
}: ViewProps & { soundFx: boolean; toggleSkinFx: () => void }) {
  const eq = useEqualizer()
  const [balanceTip, setBalanceTip] = useState("Balance")
  const label = (x: number, y: number, value: string, sizePt = 7, bold = false, shadow?: string) => (
    <SkinText x={x} y={y} value={value} font="Tahoma" sizePt={sizePt} bold={bold} color="#000000" shadow={shadow} passThrough />
  )
  const hSlider = (y: number, min: number, max: number, value: number, onChange: (v: number) => void, tooltip: string, enabled = true, onCommit?: () => void) => (
    <Slider
      {...REVEAL}
      // A disabled slider draws no foreground.
      foregroundWhenDisabled={false}
      x={270}
      y={y}
      w={94}
      h={8}
      foreground={I["vid_slider.png"]}
      thumb={I["vid_thumb.png"]}
      borderSize={7}
      min={min}
      max={max}
      value={value}
      enabled={enabled}
      tooltip={tooltip}
      onChange={onChange}
      onCommit={onCommit}
    />
  )

  return (
    <Frame w={win.w} h={win.h} topLeftZ={6}>
      <CloseButton w={win.w} onClick={onClose} />
      <Layer x={25} y={24} z={20} img={I["eq_back.png"]} />

      {/* eqSliders (z 20) */}
      <Layer z={20} w={win.w} h={win.h}>
        <ImageButton
          x={22}
          y={5}
          {...gif("eq_reset")}
          tooltip="Reset Equalizer"
          onClick={() => {
            playSound("button.wav")
            eq.reset()
            eq.setBalance(0)
          }}
        />

        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            {...REVEAL}
            x={47 + i * 18}
            y={36}
            w={9}
            h={95}
            direction="vertical"
            foreground={I["eq_slider.png"]}
            thumb={I["eq_thumb.png"]}
            borderSize={7}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
          />
        ))}

        <ImageButton
          x={39}
          y={142}
          {...gif("eq_prev")}
          tooltip="Previous Equalizer Preset"
          onClick={() => {
            playSound("button.wav")
            eq.previousPreset()
          }}
        />
        <ImageButton
          x={207}
          y={142}
          {...gif("eq_next")}
          tooltip="Next Equalizer Preset"
          onClick={() => {
            playSound("button.wav")
            eq.nextPreset()
          }}
        />

        {/* SRS and crossfade make no sound; the speaker button does. */}
        <ImageButton
          x={247}
          y={76}
          {...gif("eq_srs")}
          isDown={eq.enhancedAudio}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="Turn Off SRS WOW Effects"
          onClick={() => eq.setEnhancedAudio(!eq.enhancedAudio)}
        />
        <ImageButton
          x={247}
          y={97}
          {...gif("eq_speaker")}
          enabled={eq.enhancedAudio}
          tooltip="Next Speaker Size"
          onClick={() => {
            playSound("button.wav")
            eq.nextSpeaker()
          }}
        />

        {/* fxButton: skin sounds, down = on (the opposite of Halo 2's). Its click plays before
            the toggle, so turning sounds off clicks and turning them on is silent. */}
        <ImageButton
          x={22}
          y={172}
          {...gif("eq_fx")}
          isDown={soundFx}
          tooltip="Turn Skin Sounds On"
          downTooltip="Turn Skin Sounds Off"
          onClick={() => {
            playSound("button.wav")
            toggleSkinFx()
          }}
        />
        <ImageButton
          x={386}
          y={172}
          {...gif("eq_xfade")}
          isDown={eq.crossFade}
          tooltip="Turn On Crossfading"
          downTooltip="Turn Off Crossfading"
          onClick={() => eq.setCrossFade(!eq.crossFade)}
        />

        <SkinText x={92} y={145} w={80} value={eq.presetTitle} font="Tahoma" sizePt={8} bold color="#000000" align="center" passThrough />
        {label(303, 35, "Balance")}
        {label(282, 80, "SRS WOW Effects", 7, true, "#949494")}
        {label(275, 99, eq.speakerName, 8)}
        {label(300, 117, "TruBass")}
        {label(293, 139, "WOW Effect")}

        {hSlider(
          48,
          -100,
          100,
          eq.balance,
          (v) => {
            eq.setBalance(v)
            setBalanceTip(String(Math.round(v)))
          },
          balanceTip,
          true,
          () => setBalanceTip("Balance"),
        )}
        {hSlider(129, 0, 100, eq.truBassLevel, eq.setTruBassLevel, "TruBass", eq.enhancedAudio)}
        {hSlider(150, 0, 100, eq.wowLevel, eq.setWowLevel, "WOW Effect", eq.enhancedAudio)}
      </Layer>
    </Frame>
  )
}
