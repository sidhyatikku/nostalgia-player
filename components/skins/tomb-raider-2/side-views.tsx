"use client"

// Tomb Raider's playlist, visualization and equalizer windows (tombraider.wms viewPL,
// viewEffects, viewEQ), plus the album window (not in the original: the playing album's art and
// info). The playlist, visualization and album windows share one resizable chrome frame of eight
// slices.

import { useEffect, useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { loadPref, savePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps
const ID = assets.id

/** The frame's authored size; the stretching slices grow by the difference. */
const W0 = 325
const H0 = 296
export const FRAME_MIN = { w: 309, h: 174 }

/** loadPlPrefs() / loadVisPrefs(): the saved size, else the authored 325x296. */
export function loadFrameSize(wKey: string, hKey: string) {
  const w = Number(loadPref(ID, wKey, "--"))
  const h = Number(loadPref(ID, hKey, "--"))
  return {
    w: Number.isFinite(w) && w > 0 ? Math.max(FRAME_MIN.w, w) : W0,
    h: Number.isFinite(h) && h > 0 ? Math.max(FRAME_MIN.h, h) : H0,
  }
}

/** The close button: a subview showing closebutton(reg).gif with the button on top. */
function CloseButton({ x, y, bg, onClose }: { x: number; y: number; bg: "closebutton.gif" | "closebuttonreg.gif"; onClose: () => void }) {
  return (
    <Layer x={x} y={y} z={20} img={I[bg]}>
      <ImageButton
        img={I["closebuttonreg.gif"]}
        hover={I["closebuttonhov.gif"]}
        down={I["closebutton.gif"]}
        tooltip="Close"
        onClick={onClose}
      />
    </Layer>
  )
}

function Frame({
  win,
  sizeKeys,
  onClose,
  box,
  children,
}: {
  win: WindowApi
  /** savePlPrefs() / saveVisPrefs() keys, written on close (here: on every change). */
  sizeKeys?: [string, string]
  onClose: () => void
  /** The black content box: left, top and the margins taken off the window size. */
  box: { x: number; y: number; dw: number; dh: number }
  children: ReactNode
}) {
  const { w, h } = win
  const dw = w - W0
  const dh = h - H0
  const [wKey, hKey] = sizeKeys ?? []
  useEffect(() => {
    if (!wKey || !hKey) return
    savePref(ID, wKey, String(w))
    savePref(ID, hKey, String(h))
  }, [wKey, hKey, w, h])

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["f_top_left.png"]} shaped />
      <Layer y={138} z={4} w={40} h={Math.max(0, 106 + dh)} img={I["f_left_s.png"]} tiled />
      <Layer y={h - 140} z={5} img={I["f_bot_left.png"]} shaped />
      <Layer x={112} y={h - 49} z={4} w={Math.max(0, 100 + dw)} h={49} img={I["f_bot_s.png"]} tiled />
      <Layer x={w - 155} y={h - 140} z={5} img={I["f_bot_right.png"]} shaped />
      <Layer x={w - 41} y={131} z={4} w={41} h={Math.max(0, 101 + dh)} img={I["f_right_s.png"]} tiled />
      <Layer x={w - 152} z={5} img={I["f_top_right.png"]} shaped />
      <Layer x={154} z={4} w={Math.max(0, 35 + dw)} h={40} img={I["f_top_s.png"]} tiled />

      <CloseButton x={w - 42} y={2} bg="closebuttonreg.gif" onClose={onClose} />

      {/* The resizer: view.size('bottomright'). Its keyboard handler (viewResizer) and cursor
          (resize.cur) don't exist, so only the mouse resizes, whatever the tooltip says. */}
      <Layer x={w - 30} y={h - 29} z={20} img={I["f_resizer.png"]}>
        <div
          title="Resize - [use mouse or arrow keys]"
          onPointerDown={win.startResize}
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "auto",
            touchAction: "none",
            clipPath: I["f_resizer.png"].region ? `path('${I["f_resizer.png"].region}')` : undefined,
          }}
        />
      </Layer>

      <div
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: w - box.dw,
          height: h - box.dh,
          zIndex: 20,
          background: "#000000",
          pointerEvents: "auto",
        }}
      >
        {children}
      </div>
    </div>
  )
}

export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  return (
    <Frame win={win} sizeKeys={["PlaylistWidth", "PlaylistHeight"]} onClose={onClose} box={{ x: 34, y: 39, dw: 67, dh: 84 }}>
      <PlaylistControl
        w={win.w - 67 - 3}
        h={win.h - 84}
        columns={win.w > 420 ? ["title", "artist", "album", "length"] : ["title", "artist", "length"]}
        look={{
          background: "#000000",
          color: "#ffe988",
          playingColor: "#ffffff",
          playingBackground: "#461919",
          selectedBackground: "rgba(255,233,136,0.16)",
          border: "#5a4f2a",
          font: "Tahoma",
          sizePt: 8,
        }}
      />
    </Frame>
  )
}

/**
 * The album window: the playlist's chrome frame and close button. The frame has no other
 * buttons, so the cover itself flips between the info page and the zoomed art.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  return (
    <Frame win={win} onClose={onClose} box={{ x: 34, y: 39, dw: 67, dh: 84 }}>
      <AlbumInfoPanel
        w={win.w - 67}
        h={win.h - 84}
        page={page}
        onPage={setPage}
        look={{
          background: "#000000",
          color: "#ece3c4",
          accent: "#ffe988",
          muted: "#a8996a",
          border: "#5a4f2a",
          font: "Tahoma",
          titleFont: "Arial",
          sizePt: 8,
        }}
      />
    </Frame>
  )
}

/** viewEffects: an EFFECTS with no click handler and no preset buttons. */
export function VisView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const vis = useVisPreset()
  return (
    <Frame win={win} sizeKeys={["visWidth", "visHeight"]} onClose={onClose} box={{ x: 31, y: 38, dw: 64, dh: 85 }}>
      <Visualizer w={Math.max(1, win.w - 64 - 3)} h={Math.max(1, win.h - 85)} preset={vis.index} playing={player.playState === "playing"} />
    </Frame>
  )
}

const EQ_X = [62, 80, 96, 112, 128, 144, 162, 178, 195, 211]

/** viewEQ (414x230). */
export function EqView({ onClose }: { onClose: () => void }) {
  const eq = useEqualizer()
  const srs = eq.enhancedAudio
  return (
    <div style={{ position: "relative", width: 414, height: 230 }}>
      <Layer img={I["eq.bmp"]} shaped />
      <CloseButton x={354} y={12} bg="closebutton.gif" onClose={onClose} />

      {/* Ten bars: the bright eqbarfull.bmp rises from the bottom; the thumb is a 1x1 key-red
          pixel, so it is invisible. Spacing as authored (16 to 18 px). */}
      <Layer x={6} y={15} w={250} h={200}>
        {EQ_X.map((x, i) => (
          <WmpSlider
            key={i}
            x={x}
            y={45}
            w={14}
            h={106}
            direction="vertical"
            slide={false}
            borderSize={10}
            foreground={I["eqbarfull.bmp"]}
            thumb={I["thumb.bmp"]}
            min={-20}
            max={20}
            value={eq.gains[i] ?? 0}
            onChange={(v) => eq.setGain(i, v)}
            step={2}
          />
        ))}
      </Layer>

      <WmpSlider
        x={264}
        y={107}
        w={103}
        h={20}
        borderSize={4}
        thumb={I["thumb2.bmp"]}
        min={-100}
        max={100}
        value={eq.balance}
        onChange={eq.setBalance}
        tooltip="Balance"
      />

      <ButtonGroup
        hover={I["eqhov.bmp"]}
        down={I["eqdown.bmp"]}
        map={M["eqmap.bmp"]}
        elements={[
          { color: "ff0000", tooltip: "Previous Equalizer Preset", onClick: eq.previousPreset },
          { color: "f6ff00", tooltip: "Next Equalizer Preset", onClick: eq.nextPreset },
          {
            color: "ffcc00",
            down: srs,
            tooltip: srs ? "Turn Off SRS WOW Effects" : "Turn On SRS WOW Effects",
            onClick: () => eq.setEnhancedAudio(!srs),
          },
          {
            color: "002aff",
            tooltip: "Reset Equalizer",
            onClick: () => {
              eq.reset()
              eq.setBalance(0)
            },
          },
        ]}
      />

      <SkinText x={116} y={172} w={73} h={12} value={eq.presetTitle} font="Arial" bold sizePt={8} color="#7C7C7C" align="center" passThrough />

      {/* WOW and TruBass: enabled only with SRS on, and a disabled slider draws no foreground. */}
      <WmpSlider
        x={263}
        y={37}
        w={106}
        h={14}
        slide={false}
        tiled={false}
        borderSize={4}
        foreground={srs ? I["eqbarfull2.bmp"] : undefined}
        thumb={I["thumb.bmp"]}
        max={100}
        value={eq.wowLevel}
        onChange={eq.setWowLevel}
        enabled={srs}
        tooltip="WOW Effect"
      />
      <WmpSlider
        x={263}
        y={69}
        w={106}
        h={14}
        slide={false}
        tiled={false}
        borderSize={4}
        foreground={srs ? I["eqbarfull2.bmp"] : undefined}
        thumb={I["thumb.bmp"]}
        max={100}
        value={eq.truBassLevel}
        onChange={eq.setTruBassLevel}
        enabled={srs}
        tooltip="TruBass"
      />
    </div>
  )
}
