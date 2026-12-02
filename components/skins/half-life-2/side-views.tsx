"use client"

// Half-Life 2 playlist, visualization and equalizer windows (hl2_se.wms plView / visView / eqView),
// plus the album window (not in the original: the playing album's art and info). They share one
// resizable frame built from nine bitmap slices.

import { useEffect, useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup, type GroupElement } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps

type SetButtons = "pl" | "vis" | "vid"

/** The shared window frame: nine slices, a three-button set top-right, a resize grip. */
function Frame({
  win,
  set,
  elements,
  children,
}: {
  win: WindowApi
  set: SetButtons
  elements: GroupElement[]
  children: ReactNode
}) {
  const { w, h } = win
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["f_top_left.png"]} shaped />
      <Layer y={77} z={4} w={78} h={h - 77 - 89} img={I["f_left_s.png"]} tiled />
      <Layer y={h - 89} z={5} img={I["f_bot_left.png"]} shaped />
      <Layer x={78} y={h - 121} z={4} w={w - 78 - 98} h={121} img={I["f_bot_s.png"]} tiled />
      <Layer x={w - 98} y={h - 121} z={5} img={I["f_bot_right.png"]} shaped />
      <Layer x={w - 315} y={77} z={4} w={315} h={h - 77 - 121} img={I["f_right_s.png"]} tiled />
      <Layer x={w - 296} z={5} img={I["f_top_right.png"]} shaped />
      <Layer x={86} z={4} w={w - 296 - 86} h={77} img={I["f_top_s.png"]} tiled />

      <ButtonGroup
        x={w - 78}
        y={5}
        z={20}
        img={I[`${set}_set_no.png`]}
        hover={I[`${set}_set_hov.gif`]}
        down={I[`${set}_set_do.png`]}
        map={M["pl_set_map.png"]}
        elements={elements}
      />

      <div
        style={{
          position: "absolute",
          left: 33,
          top: 46,
          width: w - 65,
          height: h - 83,
          zIndex: 10,
          background: "#000",
          pointerEvents: "auto",
        }}
      >
        {children}
      </div>

      <Layer x={w - 34} y={h - 30} z={20} img={I["f_resize.png"]} passThrough />
      <div
        title="Resize - Use Mouse or Arrow Keys"
        tabIndex={0}
        className="wmp-focus"
        onPointerDown={win.startResize}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") win.resizeBy(-20, 0)
          if (e.key === "ArrowRight") win.resizeBy(20, 0)
          if (e.key === "ArrowUp") win.resizeBy(0, -20)
          if (e.key === "ArrowDown") win.resizeBy(0, 20)
        }}
        style={{
          position: "absolute",
          left: w - 34,
          top: h - 30,
          width: 34,
          height: 30,
          zIndex: 21,
          cursor: "nwse-resize",
          pointerEvents: "auto",
          touchAction: "none",
        }}
      />
    </div>
  )
}

export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  return (
    <Frame
      win={win}
      set="pl"
      elements={[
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
        { color: "0066ff", tooltip: "Close", onClick: onClose },
      ]}
    >
      <PlaylistControl
        w={win.w - 65}
        h={win.h - 83}
        columns={win.w > 520 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
        look={{
          background: "#000000",
          color: "#FF7A22",
          playingColor: "#ffffff",
          playingBackground: "#FF7A22",
          selectedBackground: "rgba(255,122,34,0.22)",
          border: "#5a2a0c",
          font: "Tahoma",
          sizePt: 8,
        }}
      />
    </Frame>
  )
}

/**
 * The album window: the visualization window's frame and its ◀ ▶ ✕ strip, which here flip
 * between the album info page (first) and the zoomed cover.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const flip = () => setPage((p) => (p === "art" ? "info" : "art"))
  return (
    <Frame
      win={win}
      set="vis"
      elements={[
        { color: "0000ff", tooltip: page === "art" ? "Album Info" : "Album Art", onClick: flip },
        { color: "0033ff", tooltip: page === "art" ? "Album Info" : "Album Art", onClick: flip },
        { color: "0066ff", tooltip: "Close", onClick: onClose },
      ]}
    >
      <AlbumInfoPanel
        w={win.w - 65}
        h={win.h - 83}
        page={page}
        onPage={setPage}
        look={{
          background: "#000000",
          color: "#f0d2b8",
          accent: "#FF7A22",
          muted: "#b0683a",
          border: "#5a2a0c",
          font: "Tahoma",
          titleFont: "Trebuchet MS",
          sizePt: 8,
        }}
      />
    </Frame>
  )
}

export function VisView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const vis = useVisPreset()
  const [titleKey, setTitleKey] = useState(0)
  const [hiddenKey, setHiddenKey] = useState(-1)

  // displayVisText() / hideVisText(): the preset name shows for 6 s after a change.
  useEffect(() => {
    const id = window.setTimeout(() => setHiddenKey(titleKey), 6000)
    return () => window.clearTimeout(id)
  }, [titleKey])
  const showTitle = hiddenKey !== titleKey

  return (
    <Frame
      win={win}
      set="vis"
      elements={[
        {
          color: "0000ff",
          tooltip: "Previous Visualization",
          onClick: () => {
            vis.previous()
            setTitleKey((k) => k + 1)
          },
        },
        {
          color: "0033ff",
          tooltip: "Next Visualization",
          onClick: () => {
            vis.next()
            setTitleKey((k) => k + 1)
          },
        },
        { color: "0066ff", tooltip: "Close", onClick: onClose },
      ]}
    >
      <Visualizer w={win.w - 65} h={win.h - 83} preset={vis.index} playing={player.playState === "playing"} />
      <SkinText
        y={win.h - 83 - 20}
        w={win.w - 65}
        h={20}
        value={`${vis.current.effect}: ${vis.current.preset}`}
        font="Verdana"
        sizePt={8}
        bold
        color="#ffffff"
        align="center"
        visible={showTitle}
        passThrough
      />
    </Frame>
  )
}

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

export function EqView({
  win,
  onClose,
  skinSounds,
  setSkinSounds,
}: {
  win: WindowApi
  onClose: () => void
  skinSounds: boolean
  setSkinSounds: (on: boolean) => void
}) {
  const eq = useEqualizer()
  const label = (x: number, y: number, value: string, w?: number, align?: "left" | "right" | "center") => (
    <SkinText x={x} y={y} w={w} value={value} font="Arial" sizePt={8} bold color="#000000" shadow="#adadad" align={align} passThrough />
  )

  return (
    <Frame
      win={win}
      set="vis"
      elements={[
        { color: "0000ff", tooltip: "Previous Equalizer Preset", onClick: eq.previousPreset },
        { color: "0033ff", tooltip: "Next Equalizer Preset", onClick: eq.nextPreset },
        { color: "0066ff", tooltip: "Close", onClick: onClose },
      ]}
    >
      {/* eq_back sits at (32,45) in the view, i.e. (-1,-1) inside the content area. */}
      <Layer x={-1} y={-1} z={20} img={I["eq_back.png"]}>
        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={23 + i * 17}
            y={19}
            w={11}
            h={107}
            direction="vertical"
            track={I["eq_slider.png"]}
            thumb={I["eq_thumb.png"]}
            borderSize={6}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
          />
        ))}

        <ImageButton
          x={226}
          y={5}
          img={I["eq_reset_no.png"]}
          hover={I["eq_reset_hov.gif"]}
          down={I["eq_reset_do.png"]}
          tooltip="Reset Equalizer"
          onClick={() => {
            eq.reset()
            eq.setBalance(0)
          }}
        />
        <ImageButton
          x={276}
          y={5}
          img={I["eq_fx_no.png"]}
          hover={I["eq_fx_hov.gif"]}
          down={I["eq_fx_do.png"]}
          isDown={!skinSounds}
          tooltip="Turn Off Skin Sounds"
          downTooltip="Turn On Skin Sounds"
          onClick={() => setSkinSounds(!skinSounds)}
        />
        <ImageButton
          x={326}
          y={5}
          img={I["eq_xfade_no.png"]}
          hover={I["eq_xfade_hov.gif"]}
          down={I["eq_xfade_do.png"]}
          isDown={eq.crossFade}
          tooltip="Turn On Crossfading"
          downTooltip="Turn Off Crossfading"
          onClick={() => eq.setCrossFade(!eq.crossFade)}
        />

        <Slider
          x={237}
          y={44}
          w={103}
          h={11}
          track={I["eq_slider_2.png"]}
          thumb={I["eq_thumb_2.png"]}
          borderSize={10}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={eq.setBalance}
          tooltip={(v) => (Math.round(v) === 0 ? "Balance" : String(Math.round(v)))}
        />

        <ImageButton
          x={218}
          y={78}
          img={I["eq_srs_no.png"]}
          hover={I["eq_srs_hov.gif"]}
          down={I["eq_srs_do.png"]}
          isDown={eq.enhancedAudio}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="Turn Off SRS WOW Effects"
          onClick={() => eq.setEnhancedAudio(!eq.enhancedAudio)}
        />
        <ImageButton
          x={218}
          y={109}
          img={I["eq_speaker_no.png"]}
          hover={I["eq_speaker_hov.gif"]}
          down={I["eq_speaker_do.png"]}
          enabled={eq.enhancedAudio}
          tooltip="Next Speaker Size"
          onClick={eq.nextSpeaker}
        />

        <Slider
          x={65}
          y={139}
          w={99}
          h={11}
          track={I["eq_slider_3.png"]}
          thumb={I["eq_thumb_2.png"]}
          borderSize={10}
          min={0}
          max={100}
          value={eq.truBassLevel}
          onChange={eq.setTruBassLevel}
          enabled={eq.enhancedAudio}
          tooltip="TruBass"
        />
        <Slider
          x={258}
          y={139}
          w={99}
          h={11}
          track={I["eq_slider_3.png"]}
          thumb={I["eq_thumb_2.png"]}
          borderSize={10}
          min={0}
          max={100}
          value={eq.wowLevel}
          onChange={eq.setWowLevel}
          enabled={eq.enhancedAudio}
          tooltip="WOW Effect"
        />

        {label(49, 4, eq.presetTitle, 109, "center")}
        {label(267, 30, "Balance")}
        {label(252, 80, "SRS WOW Effects")}
        {label(252, 112, eq.speakerName)}
        {label(12, 138, "TruBass")}
        {label(187, 138, "WOW Effect")}
      </Layer>
    </Frame>
  )
}
