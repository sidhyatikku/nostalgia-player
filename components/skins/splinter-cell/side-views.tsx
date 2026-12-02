"use client"

// Splinter Cell playlist, information, visualization and equalizer windows (sc.wms plView,
// infoView, visView, eqView), plus the album window (not in the original: the playing album's
// art and info), in the visualization window's frame. The playlist and info windows share the big nine-slice frame,
// whose art ends 133 px above the window's bottom edge: that transparent strip is where the
// video window's settings drawer slides out, and is just click-through space here.

import { useEffect, useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { savePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, VIS_PRESETS, Visualizer } from "@/components/wmp/visualizer"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps
const ID = assets.id

/**
 * The info window's link, a redirect set up for this skin. xbox.com's Splinter Cell pages are
 * long gone, so it goes to the Internet Archive.
 */
const INFO_URL = "https://web.archive.org/web/2003/http://www.xbox.com/tomclancysplintercell/redir-wmpskin"

/** saveViewSize() on close, here whenever the size changes. */
function useSavedSize(win: WindowApi, wKey: string, hKey: string) {
  useEffect(() => {
    savePref(ID, wKey, String(win.w))
    savePref(ID, hKey, String(win.h))
  }, [win.w, win.h, wKey, hKey])
}

/** The resize grips' tooltip: view.size('bottomright') with the mouse, viewResizer() (±20 px) with the arrow keys. */
const GRIP_TIP = "Resize - [use mouse or arrow keys]"

/** The f_* frame (pl / video / info views), with its close button. */
function BigFrame({ w, h, onClose, children }: { w: number; h: number; onClose: () => void; children?: ReactNode }) {
  const midW = Math.max(0, w - 320)
  const midH = Math.max(0, h - 391)
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["f_top_left.png"]} shaped />
      <Layer y={128} z={4} w={157} h={midH} img={I["f_left_s.png"]} tiled />
      <Layer y={h - 263} z={5} img={I["f_bot_left.png"]} shaped />
      <Layer x={157} y={h - 263} z={4} w={midW} h={130} img={I["f_bot_s.png"]} tiled />
      <Layer x={w - 163} y={h - 263} z={5} img={I["f_bot_right.png"]} shaped />
      <Layer x={w - 163} y={128} z={4} w={163} h={midH} img={I["f_right_s.png"]} tiled />
      <Layer x={w - 163} z={5} img={I["f_top_right.png"]} shaped />
      <Layer x={157} z={4} w={midW} h={136} img={I["f_top_s.png"]} tiled />
      <ImageButton
        x={w - 20}
        y={3}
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

/** The v_* frame (vis / eq views), with its close button. */
function SmallFrame({ w, h, onClose, children }: { w: number; h: number; onClose: () => void; children?: ReactNode }) {
  const midH = Math.max(0, h - 152)
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["v_top_left.png"]} shaped />
      <Layer y={76} z={4} w={109} h={midH} img={I["v_left_s.png"]} tiled />
      <Layer y={h - 76} z={5} img={I["v_bot_left.png"]} shaped />
      <Layer x={30} y={h - 76} z={4} w={Math.max(0, w - 73)} h={76} img={I["v_bot_s.png"]} tiled />
      <Layer x={w - 104} y={h - 76} z={5} img={I["v_bot_right.png"]} shaped />
      <Layer x={w - 104} y={76} z={4} w={104} h={midH} img={I["v_right_s.png"]} tiled />
      <Layer x={w - 104} z={5} img={I["v_top_right.png"]} shaped />
      <Layer x={109} z={4} w={Math.max(0, w - 213)} h={94} img={I["v_top_s.png"]} tiled />
      <ImageButton
        x={w - 14}
        z={20}
        img={I["v_close_no.png"]}
        hover={I["v_close_hov.png"]}
        down={I["v_close_do.png"]}
        tooltip="Close"
        onClick={onClose}
      />
      {children}
    </div>
  )
}

// ---------------------------------------------------------------------------------------------

export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const { w, h } = win
  useSavedSize(win, "plWidth", "plHeight")
  const boxW = Math.max(0, w - 67)
  const boxH = Math.max(0, h - 224)

  return (
    <BigFrame w={w} h={h} onClose={onClose}>
      <ButtonGroup
        x={w - 148}
        y={h - 181}
        z={20}
        img={I["pl_set_no.png"]}
        hover={I["pl_set_hov.png"]}
        down={I["pl_set_do.png"]}
        hoverDown={I["pl_set_hov.png"]}
        map={M["pl_set_map.png"]}
        elements={[
          {
            color: "0000ff",
            down: player.repeat,
            tooltip: player.repeat ? "Turn Repeat Off" : "Turn Repeat On",
            onClick: () => player.setRepeat(!player.repeat),
          },
          {
            color: "0033ff",
            down: player.shuffle,
            tooltip: player.shuffle ? "Turn Shuffle Off" : "Turn Shuffle On",
            onClick: () => player.setShuffle(!player.shuffle),
          },
        ]}
      />
      <ResizeGrip win={win} x={w - 21} y={h - 155} img={I["f_resize.png"]} tooltip={GRIP_TIP} />

      {/* plBox: the playlist, doubling as the music library (album drop-down). */}
      <div style={{ position: "absolute", left: 33, top: 43, width: boxW, height: boxH, zIndex: 20, background: "#000" }}>
        <PlaylistControl
          w={boxW}
          h={boxH}
          columns={boxW > 330 ? ["title", "artist", "album", "length"] : ["title", "artist", "length"]}
          look={{
            background: "#000000",
            color: "#66b610",
            playingColor: "#fcf1a6",
            playingBackground: "#399230",
            selectedBackground: "rgba(102,182,16,0.22)",
            border: "#2a5212",
            font: "Arial",
            sizePt: 8,
          }}
        />
      </div>
    </BigFrame>
  )
}

export function InfoView({ onClose }: { onClose: () => void }) {
  // loadInfoPrefs(): view.width/height = the 518x495 minimum.
  return (
    <BigFrame w={518} h={495} onClose={onClose}>
      <Layer x={33} y={43} z={1} w={451} h={269} style={{ background: "#000" }} />
      <Layer x={33} y={43} z={20} img={I["c_back.png"]}>
        <ImageButton
          x={248}
          y={203}
          img={I["c_link_no.png"]}
          hover={I["c_link_hov.png"]}
          down={I["c_link_do.png"]}
          tooltip="Click For More Information on Splinter Cell"
          onClick={() => openExternal(INFO_URL)}
        />
      </Layer>
    </BigFrame>
  )
}

export function VisView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const vis = useVisPreset()
  const { w, h } = win
  useSavedSize(win, "visWidth", "visHeight")
  // visEffectsText starts as the effect title; displayVisText() shows "Effect: Preset"; the view
  // timer hides it 6 s later (timerInterval="6000" onTimer="hideVisText()").
  const [text, setText] = useState<{ value: string; shown: number }>({ value: vis.current.effect, shown: 0 })
  const [hiddenAt, setHiddenAt] = useState(-1)
  useEffect(() => {
    const id = window.setTimeout(() => setHiddenAt(text.shown), 6000)
    return () => window.clearTimeout(id)
  }, [text.shown])
  const textVisible = hiddenAt !== text.shown
  /** displayVisText(): "currentEffectTitle: currentPresetTitle" of the preset just switched to. */
  const displayVisText = (index: number) => {
    const p = VIS_PRESETS[((index % VIS_PRESETS.length) + VIS_PRESETS.length) % VIS_PRESETS.length]
    setText((t) => ({ value: `${p.effect}: ${p.preset}`, shown: t.shown + 1 }))
  }

  const maskW = Math.max(1, w - 44)
  const maskH = Math.max(1, h - 40)

  return (
    <SmallFrame w={w} h={h} onClose={onClose}>
      <ResizeGrip win={win} x={w - 21} y={h - 22} img={I["v_resize.png"]} tooltip={GRIP_TIP} />

      {/* visHolder: centred at the bottom, prev / next */}
      <Layer x={(w - 101) / 2} y={h - 14} z={20} img={I["vis_holder.png"]}>
        <ButtonGroup
          x={28}
          img={I["vis_set_no.png"]}
          hover={I["vis_set_hov.png"]}
          down={I["vis_set_do.png"]}
          map={M["vis_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Previous Visualization",
              onClick: () => {
                vis.previous()
                displayVisText(vis.index - 1)
              },
            },
            {
              color: "0033ff",
              tooltip: "Next Visualization",
              onClick: () => {
                vis.next()
                displayVisText(vis.index + 1)
              },
            },
          ]}
        />
      </Layer>

      {/* visMask */}
      <div style={{ position: "absolute", left: 22, top: 20, width: maskW, height: maskH, zIndex: 20, background: "#000" }}>
        <Visualizer w={maskW} h={maskH} preset={vis.index} playing={player.playState === "playing"} />
        {/* The text keeps its load-time left and only follows the mask's centre as it grows. */}
        <SkinText
          x={(maskW - 179) / 2}
          y={maskH - 20}
          value={text.value}
          font="Verdana"
          sizePt={8}
          bold
          color="#ffffff"
          visible={textVisible}
          passThrough
        />
      </div>
    </SmallFrame>
  )
}

/**
 * The album window: the visualization window's v_* frame, grip and centred prev / next holder,
 * whose buttons here flip between the album info page (first) and the zoomed cover.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => setPage((p) => (p === "art" ? "info" : "art"))
  const boxW = Math.max(1, w - 44)
  const boxH = Math.max(1, h - 40)

  return (
    <SmallFrame w={w} h={h} onClose={onClose}>
      <ResizeGrip win={win} x={w - 21} y={h - 22} img={I["v_resize.png"]} tooltip={GRIP_TIP} />

      <Layer x={(w - 101) / 2} y={h - 14} z={20} img={I["vis_holder.png"]}>
        <ButtonGroup
          x={28}
          img={I["vis_set_no.png"]}
          hover={I["vis_set_hov.png"]}
          down={I["vis_set_do.png"]}
          map={M["vis_set_map.png"]}
          elements={[
            { color: "0000ff", tooltip: tip, onClick: flip },
            { color: "0033ff", tooltip: tip, onClick: flip },
          ]}
        />
      </Layer>

      <div style={{ position: "absolute", left: 22, top: 20, width: boxW, height: boxH, zIndex: 20, background: "#000" }}>
        <AlbumInfoPanel
          w={boxW}
          h={boxH}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#d3e9bd",
            accent: "#66b610",
            muted: "#7e9a6a",
            border: "#2a5212",
            font: "Arial",
            sizePt: 8,
          }}
        />
      </div>
    </SmallFrame>
  )
}

const BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
const BAND_X = [10, 28, 46, 64, 81, 99, 117, 135, 151, 169]

export function EqView({ onClose }: { onClose: () => void }) {
  const eq = useEqualizer()
  return (
    <SmallFrame w={223} h={170} onClose={onClose}>
      <Layer x={18} y={20} z={20} img={I["eq_back.png"]}>
        {eq.gains.map((g, i) => (
          <WmpSlider
            key={i}
            snap="none"
            keys="none"
            dragEmptyRange
            slide={false}
            x={BAND_X[i]}
            y={5}
            w={8}
            h={108}
            direction="vertical"
            foreground={I["eq_slider.png"]}
            thumb={I["eq_thumb.png"]}
            thumbHover={I["eq_thumb_hov.png"]}
            borderSize={10}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            onKeyDown={(e) => {
              // Arrow keys: a 28th of the range (1 dB), value change only (no preventDefault).
              if (e.key === "ArrowUp" || e.key === "ArrowRight") eq.setGain(i, Math.min(14, g + 1))
              else if (e.key === "ArrowDown" || e.key === "ArrowLeft") eq.setGain(i, Math.max(-14, g - 1))
            }}
            tooltip={BANDS[i]}
          />
        ))}
      </Layer>
      <Layer x={70} y={138} z={20} img={I["eq_set_no.png"]}>
        <ButtonGroup
          img={I["eq_set_no.png"]}
          hover={I["eq_set_hov.png"]}
          down={I["eq_set_do.png"]}
          map={M["eq_set_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Previous Equalizer Preset", onClick: eq.previousPreset },
            { color: "0033ff", tooltip: "Next Equalizer Preset", onClick: eq.nextPreset },
            { color: "0066ff", tooltip: "Reset Equalizer", onClick: eq.reset },
          ]}
        />
        <SkinText
          x={21}
          y={-2}
          w={42}
          value={eq.presetTitle}
          font="Arial"
          sizePt={8}
          color="#47d00d"
          align="center"
          passThrough
        />
      </Layer>
    </SmallFrame>
  )
}
