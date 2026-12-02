"use client"

// XBOX Music Mixer playlist, visualization and equalizer windows (mmixer.wms plView / visView /
// eqView), plus the album window (not in the original: the playing album's info and art, in the
// vis window's frame). Each follows the main window's colour theme on its own 500 ms timer.

import { useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup, type GroupElement } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { ResizeGrip, useSaveViewSize } from "@/components/wmp/tsf"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { ID, REVEAL_SLIDER, revealKeys, textColor, themed, useThemeFollower, type Color } from "./extras"

const I = assets.images
const M = assets.maps

/**
 * The purple window frame (wms:91-98). The bottom pieces start at H-265 and are 149 tall, so the
 * bottom 116 px of the view stay empty (room for the video window's drawer).
 */
function Frame({
  win,
  color,
  set,
  setImages,
  onClose,
  children,
}: {
  win: WindowApi
  color: Color
  /** The top-left two-button set (map pl_set_map.png). */
  set: GroupElement[]
  setImages: "pl_set" | "vis_set"
  onClose: () => void
  children: ReactNode
}) {
  const { w, h } = win
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["f_top_left.png"]} shaped />
      <Layer y={91} z={4} w={193} h={Math.max(0, h - 265 - 91)} img={I["f_left_s.png"]} tiled />
      <Layer y={h - 265} z={5} img={I["f_bot_left.png"]} shaped />
      <Layer x={131} y={h - 265} z={4} w={Math.max(0, w - 150 - 131)} h={149} img={I["f_bot_s.png"]} tiled />
      <Layer x={w - 150} y={h - 265} z={5} img={I["f_bot_right.png"]} shaped />
      <Layer x={w - 150} y={91} z={4} w={150} h={Math.max(0, h - 265 - 91)} img={I["f_right_s.png"]} tiled />
      <Layer x={w - 150} z={5} img={I["f_top_right.png"]} shaped />
      <Layer x={131} z={4} w={Math.max(0, w - 150 - 131)} h={91} img={I["f_top_s.png"]} tiled />

      {/* The subview behind both sets is pl_set_no_1.png. */}
      <Layer x={7} y={4} z={20} img={I["pl_set_no_1.png"]}>
        <ButtonGroup
          img={themed(`${setImages}_no`, color)}
          hover={themed(`${setImages}_hov`, color)}
          down={themed(`${setImages}_do`, color)}
          map={M["pl_set_map.png"]}
          elements={set}
        />
      </Layer>
      <ImageButton
        x={w - 30}
        y={4}
        z={20}
        img={themed("f_close_no", color)}
        hover={themed("f_close_hov", color)}
        down={themed("f_close_do", color)}
        tooltip="Close"
        onClick={onClose}
      />

      {/* plOutline / visOutline: the black screen */}
      <div
        style={{
          position: "absolute",
          left: 12,
          top: 39,
          zIndex: 10,
          width: w - 23,
          height: h - 200,
          background: "#000000",
          pointerEvents: "auto",
        }}
      >
        {children}
      </div>

      <ResizeGrip win={win} x={w - 31} y={h - 149} img={I["f_resize.png"]} />
    </div>
  )
}

/** plView: onLoad loadPlPrefs() (autoSizeView plWidth/plHeight), onClose savePlPrefs(). */
export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const color = useThemeFollower()
  useSaveViewSize(ID, "plWidth", "plHeight", win)
  const fg = textColor(color)
  return (
    <Frame
      win={win}
      color={color}
      setImages="pl_set"
      onClose={onClose}
      set={[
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
      ]}
    >
      <PlaylistControl
        w={win.w - 23}
        h={win.h - 200}
        columns={win.w > 420 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
        look={{
          background: "#000000",
          color: fg,
          playingColor: "#000000",
          playingBackground: fg,
          selectedBackground: color === 2 ? "rgba(255,255,255,0.2)" : "rgba(153,255,0,0.2)",
          border: color === 2 ? "#6a5a78" : "#3d6600",
          font: "Tahoma",
          sizePt: 8,
        }}
      />
    </Frame>
  )
}

/** visView: onLoad loadVisPrefs() (autoSizeView visWidth/visHeight), onClose saveVisPrefs(). */
export function VisView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const vis = useVisPreset()
  const color = useThemeFollower()
  useSaveViewSize(ID, "visWidth", "visHeight", win)
  return (
    <Frame
      win={win}
      color={color}
      setImages="vis_set"
      onClose={onClose}
      set={[
        { color: "0000ff", tooltip: "Previous Visualization", onClick: vis.previous },
        { color: "0033ff", tooltip: "Next Visualization", onClick: vis.next },
      ]}
    >
      <Visualizer w={win.w - 23} h={win.h - 200} preset={vis.index} playing={player.playState === "playing"} />
    </Frame>
  )
}

/**
 * The album window: visView's frame, whose ◀ ▶ set flips between the album info (first) and
 * the zoomed cover. Not resized from saved prefs: it has none of its own.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const color = useThemeFollower()
  const [page, setPage] = useState<AlbumPage>("info")
  const flip = () => setPage((p) => (p === "art" ? "info" : "art"))
  const tip = page === "art" ? "Album Info" : "Album Art"
  const fg = textColor(color)
  return (
    <Frame
      win={win}
      color={color}
      setImages="vis_set"
      onClose={onClose}
      set={[
        { color: "0000ff", tooltip: tip, onClick: flip },
        { color: "0033ff", tooltip: tip, onClick: flip },
      ]}
    >
      <AlbumInfoPanel
        w={win.w - 23}
        h={win.h - 200}
        page={page}
        onPage={setPage}
        look={{
          background: "#000000",
          color: color === 2 ? "#e6e0ec" : "#d4f0a8",
          accent: fg,
          muted: color === 2 ? "#a99bb8" : "#77a83a",
          border: color === 2 ? "#6a5a78" : "#3d6600",
          font: "Tahoma",
          titleFont: "Arial",
          sizePt: 8,
        }}
      />
    </Frame>
  )
}

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
const EQ_X = [21, 44, 66, 89, 112, 135, 158, 180, 203, 226]

/** Three stacked texts: a dark shadow up-left, a magenta one down-right, the label on top. */
function Embossed({ x, y, w, value, color, align }: { x: number; y: number; w?: number; value: string; color: string; align?: "center" }) {
  const t = (dx: number, dy: number, c: string) => (
    <SkinText x={x + dx} y={y + dy} w={w} value={value} font="Verdana" sizePt={7} bold color={c} align={align} passThrough />
  )
  return (
    <>
      {t(-1, -1, "#300c2c")}
      {t(1, 1, "#c232b4")}
      {t(0, 0, color)}
    </>
  )
}

/** eqView (wms:168-223), 265x207. loadEQPrefs() / checkEqColor() recolour it. */
export function EqView({ onClose }: { onClose: () => void }) {
  const eq = useEqualizer()
  const color = useThemeFollower()
  const [balanceTip, setBalanceTip] = useState("Balance")
  const text = textColor(color)
  const bar = themed("eq_slider_3", color)
  const changeBalance = (v: number) => {
    eq.setBalance(v)
    setBalanceTip(String(Math.round(v)))
  }

  return (
    <div style={{ position: "relative", width: 265, height: 207 }}>
      <Layer img={I["eq_back.png"]} shaped>
        <ButtonGroup
          x={5}
          y={3}
          img={themed("eq_set_no", color)}
          hover={themed("eq_set_hov", color)}
          down={themed("eq_set_do", color)}
          map={M["eq_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Reset Equalizer",
              onClick: () => {
                eq.reset()
                eq.setBalance(0)
                setBalanceTip("Balance")
              },
            },
            {
              color: "0033ff",
              down: eq.crossFade,
              tooltip: eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading",
              onClick: () => eq.setCrossFade(!eq.crossFade),
            },
            {
              color: "0066ff",
              down: eq.enhancedAudio,
              tooltip: eq.enhancedAudio ? "Turn Off SRS WOW Effects" : "Turn On SRS WOW Effects",
              onClick: () => eq.setEnhancedAudio(!eq.enhancedAudio),
            },
            { color: "0099ff", tooltip: "Close", onClick: onClose },
            { color: "00ccff", tooltip: "Previous Equalizer Preset", onClick: eq.previousPreset },
            { color: "00ffff", tooltip: "Next Equalizer Preset", onClick: eq.nextPreset },
          ]}
        />

        {eq.gains.map((g, i) => (
          <WmpSlider
            {...REVEAL_SLIDER}
            key={i}
            x={EQ_X[i]}
            y={54}
            w={13}
            h={67}
            direction="vertical"
            foreground={themed("eq_slider", color)}
            thumb={I["eq_thumb.png"]}
            thumbHover={I["eq_thumb_hov.png"]}
            borderSize={8}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            onKeyDown={revealKeys(-14, 14, g, (v) => eq.setGain(i, v))}
            tooltip={EQ_BANDS[i]}
          />
        ))}

        <WmpSlider
          {...REVEAL_SLIDER}
          x={16}
          y={147}
          w={76}
          h={12}
          foreground={bar}
          thumb={I["eq_thumb_2.png"]}
          thumbHover={I["eq_thumb_2_hov.png"]}
          borderSize={8}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={changeBalance}
          onCommit={() => setBalanceTip("Balance")}
          onKeyDown={revealKeys(-100, 100, eq.balance, changeBalance)}
          tooltip={balanceTip}
        />
        <WmpSlider
          {...REVEAL_SLIDER}
          x={16}
          y={162}
          w={76}
          h={12}
          foreground={bar}
          thumb={I["eq_thumb_2.png"]}
          thumbHover={I["eq_thumb_2_hov.png"]}
          borderSize={8}
          min={0}
          max={100}
          value={eq.truBassLevel}
          onChange={eq.setTruBassLevel}
          onKeyDown={revealKeys(0, 100, eq.truBassLevel, eq.setTruBassLevel)}
          enabled={eq.enhancedAudio}
          tooltip="TruBass"
        />
        <WmpSlider
          {...REVEAL_SLIDER}
          x={16}
          y={177}
          w={76}
          h={12}
          foreground={bar}
          thumb={I["eq_thumb_2.png"]}
          thumbHover={I["eq_thumb_2_hov.png"]}
          borderSize={8}
          min={0}
          max={100}
          value={eq.wowLevel}
          onChange={eq.setWowLevel}
          onKeyDown={revealKeys(0, 100, eq.wowLevel, eq.setWowLevel)}
          enabled={eq.enhancedAudio}
          tooltip="WOW Effect"
        />

        <ImageButton
          x={198}
          y={145}
          img={themed("eq_speaker_no", color)}
          hover={themed("eq_speaker_hov", color)}
          down={themed("eq_speaker_do", color)}
          disabledImg={I["eq_speaker_dis.png"]}
          enabled={eq.enhancedAudio}
          tooltip="Next Speaker Size"
          onClick={eq.nextSpeaker}
        />

        <SkinText x={78} y={38} w={109} value={eq.presetTitle} font="Arial" sizePt={8} bold color={text} align="center" passThrough />
        {eq.enhancedAudio && <Embossed x={172} y={176} w={87} value={eq.speakerName} color={text} align="center" />}
        <Embossed x={98} y={145} value="Balance" color={text} />
        <Embossed x={98} y={160} value="TruBass" color={text} />
        <Embossed x={98} y={176} value="WOW Effect" color={text} />
      </Layer>
    </div>
  )
}
