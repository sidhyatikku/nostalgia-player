"use client"

// Catwoman playlist, visualization and equalizer windows (catwoman.wms plView / visView /
// eqView), plus the album window (not in the original: the playing album's info and cover): one
// black-leather frame of eight keyed pieces, chrome tabs at the top right.

import { useEffect, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup, type GroupElement } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { savePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import { useVisPreset, VIS_PRESETS, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets, type ImageName } from "./assets.gen"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

type SetStrip = { art: "pl" | "vis"; elements: GroupElement[] }

/**
 * The shared frame. Edge tiles use verticalAlignment/horizontalAlignment="stretch" with the
 * tile's own size at the declared 297x201, so they span exactly the gap between the corners.
 */
export function Frame({
  w,
  h,
  win,
  topRight = "f_top_right.png",
  strip,
  onClose,
  children,
}: {
  w: number
  h: number
  /** Resizable windows get the bottom-right grip (pl / vis). */
  win?: WindowApi
  topRight?: ImageName
  strip?: SetStrip
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["f_top_left.png"]} shaped />
      <Layer x={6} y={104} z={4} w={121} h={h - 83 - 104} img={I["f_left_tile.png"]} tiled />
      <Layer y={h - 83} z={5} img={I["f_bot_left.png"]} shaped />
      <Layer x={117} y={h - 77} z={4} w={w - 119 - 117} h={75} img={I["f_bot_tile.png"]} tiled />
      <Layer x={w - 119} y={h - 77} z={5} img={I["f_bot_right.png"]} shaped />
      <Layer x={w - 162} y={77} z={4} w={162} h={h - 77 - 77} img={I["f_right_tile.png"]} tiled />
      <Layer x={w - 162} y={5} z={5} img={I[topRight]} shaped />
      <Layer x={127} y={5} z={4} w={w - 162 - 127} h={119} img={I["f_top_tile.png"]} tiled />

      {strip && (
        <Layer x={w - 99} y={5} z={20} img={I[`${strip.art}_set_do.png`]} shaped>
          <ButtonGroup
            img={I[`${strip.art}_set_no.gif`]}
            hover={I[`${strip.art}_set_hov.gif`]}
            down={I[`${strip.art}_set_do.png`]}
            map={M["pl_set_map.png"]}
            elements={strip.elements}
          />
        </Layer>
      )}
      <Layer x={w - 34} y={5} z={20} img={I["f_close_do.png"]} shaped>
        <ImageButton img={I["f_close_no.gif"]} hover={I["f_close_hov.gif"]} down={I["f_close_do.png"]} tooltip="Close" onClick={onClose} />
      </Layer>

      {children}

      {win && (
        <>
          <Layer x={w - 22} y={h - 27} z={20} img={I["f_resize.png"]} passThrough />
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
              left: w - 22,
              top: h - 27,
              width: 22,
              height: 25,
              zIndex: 21,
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

/** autoSizeView() / saveViewSize(): pl and vis sizes persist. */
function useSavedSize(win: WindowApi, wKey: string, hKey: string) {
  useEffect(() => {
    savePref(ID, wKey, String(win.w))
    savePref(ID, hKey, String(win.h))
  }, [win.w, win.h, wKey, hKey])
}

/** Content pane: plFrame / visFrame (28,33, w-49 x h-59). */
const pane = (w: number, h: number, z: number) =>
  ({ position: "absolute", left: 28, top: 33, width: w - 49, height: h - 59, zIndex: z, background: "#000", pointerEvents: "auto" }) as const

export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const { w, h } = win
  useSavedSize(win, "plWidth", "plHeight")
  return (
    <Frame
      w={w}
      h={h}
      win={win}
      onClose={onClose}
      strip={{
        art: "pl",
        elements: [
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
      }}
    >
      {/* playlist1 with dropDownVisible="true": the drop-down is the music library's album chooser. */}
      <div style={pane(w, h, 15)}>
        <PlaylistControl
          w={w - 49}
          h={h - 59}
          columns={w - 49 > 420 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
          look={{
            background: "#1b1a21",
            color: "#fbfbfb",
            playingColor: "#fbfbfb",
            playingBackground: "#375a82",
            selectedBackground: "rgba(55,90,130,0.45)",
            border: "#3b4250",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </Frame>
  )
}

export function VisView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const vis = useVisPreset()
  const { w, h } = win
  useSavedSize(win, "visWidth", "visHeight")
  // The caption starts as the bound effect title; onChangeVis() shows "Effect: Preset". The
  // view's free-running 6 s timer (hideVisText) hides it, so it lasts 0-6 s after a change.
  const [caption, setCaption] = useState<string | null>(vis.current.effect)
  useViewTimer(6000, () => setCaption(null))
  const onChangeVis = (step: () => void, index: number) => {
    step()
    const next = VIS_PRESETS_AT(index)
    setCaption(`${next.effect}: ${next.preset}`)
  }

  return (
    <Frame
      w={w}
      h={h}
      win={win}
      onClose={onClose}
      strip={{
        art: "vis",
        elements: [
          { color: "0000ff", tooltip: "Previous Visualization", onClick: () => onChangeVis(vis.previous, vis.index - 1) },
          { color: "0033ff", tooltip: "Next Visualization", onClick: () => onChangeVis(vis.next, vis.index + 1) },
        ],
      }}
    >
      <div style={{ ...pane(w, h, 15), overflow: "hidden" }}>
        <Visualizer w={w - 49} h={h - 59} preset={vis.index} playing={player.playState === "playing"} />
        <SkinText
          y={h - 59 - 20}
          value={caption ?? ""}
          visible={caption !== null}
          font="Verdana"
          sizePt={8}
          bold
          color="#ffffff"
          passThrough
        />
      </div>
    </Frame>
  )
}

export const ALBUM_SIZE = { w: 360, h: 290 }

/**
 * The album window: the visualization window's frame, with its ◀ ▶ tab flipping between the album
 * info page (first) and the zoomed cover. The panel fills the same content pane.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const { w, h } = win
  const [page, setPage] = useState<AlbumPage>("info")
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => setPage((p) => (p === "art" ? "info" : "art"))

  return (
    <Frame
      w={w}
      h={h}
      win={win}
      onClose={onClose}
      strip={{
        art: "vis",
        elements: [
          { color: "0000ff", tooltip: tip, onClick: flip },
          { color: "0033ff", tooltip: tip, onClick: flip },
        ],
      }}
    >
      <div style={{ ...pane(w, h, 15), background: "#1b1a21", overflow: "hidden" }}>
        <AlbumInfoPanel
          w={w - 49}
          h={h - 59}
          page={page}
          onPage={setPage}
          look={{
            // The playlist's colours, the display's Georgia title and the LEDs' blue.
            background: "#1b1a21",
            color: "#fbfbfb",
            accent: "#4d8ef5",
            muted: "#9aa1ad",
            border: "#3b4250",
            font: "Tahoma",
            titleFont: "Georgia",
            sizePt: 8,
          }}
        />
      </div>
    </Frame>
  )
}

/** The preset useVisPreset() lands on after previous()/next() (same wrap-around). */
const VIS_PRESETS_AT = (i: number) => VIS_PRESETS[((i % VIS_PRESETS.length) + VIS_PRESETS.length) % VIS_PRESETS.length]

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
const EQ_X = [25, 42, 60, 77, 94, 111, 127, 144, 162, 179]
export const EQ_W = 414
export const EQ_H = 211

export function EqView({
  onClose,
  skinSounds,
  setSkinSounds,
}: {
  onClose: () => void
  skinSounds: boolean
  setSkinSounds: (on: boolean) => void
}) {
  const eq = useEqualizer()
  const srs = eq.enhancedAudio
  // onLoadEq dims the SRS labels instantly; setSrsEffect() fades them over 300 ms.
  const [fadeMs, setFadeMs] = useState(0)
  const dim = srs ? 1 : 100 / 255
  const sliderKey = (get: number, set: (v: number) => void, step: number, lo: number, hi: number) => (e: ReactKeyboardEvent) => {
    // onSliderKeyPress(): right/up +step, down/left -step.
    if (e.key === "ArrowRight" || e.key === "ArrowUp") set(Math.min(hi, get + step))
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") set(Math.max(lo, get - step))
  }
  const [balDrag, setBalDrag] = useState(false)

  return (
    <Frame
      w={EQ_W}
      h={EQ_H}
      onClose={onClose}
      strip={{
        art: "vis",
        elements: [
          { color: "0000ff", tooltip: "Previous Equalizer Preset", onClick: eq.previousPreset },
          { color: "0033ff", tooltip: "Next Equalizer Preset", onClick: eq.nextPreset },
        ],
      }}
    >
      <Layer x={22} y={26} z={10} img={I["eq_back.png"]}>
        {eq.gains.map((g, i) => (
          <CustomSlider
            key={i}
            x={EQ_X[i]}
            y={20}
            img={I["eq_slider.png"]}
            pos={P["eq_slider_map.png"]}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
            onKeyDown={sliderKey(g, (v) => eq.setGain(i, v), 1, -14, 14)}
          />
        ))}

        <ButtonGroup
          x={228}
          y={9}
          img={I["eq_set_no.gif"]}
          hover={I["eq_set_hov.gif"]}
          down={I["eq_set_do.png"]}
          map={M["eq_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Reset Equalizer",
              onClick: () => {
                eq.reset()
                eq.setBalance(0)
              },
            },
            // Hidden skin-sound switch (the heartbeat).
            {
              color: "0033ff",
              down: !skinSounds,
              tooltip: skinSounds ? "Turn Off Skin Sounds" : "Turn On Skin Sounds",
              onClick: () => setSkinSounds(!skinSounds),
            },
            {
              color: "0066ff",
              down: eq.crossFade,
              tooltip: eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading",
              onClick: () => eq.setCrossFade(!eq.crossFade),
            },
          ]}
        />

        <CustomSlider
          x={228}
          y={46}
          img={I["bal_slider.png"]}
          pos={P["bal_slider_map.png"]}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={(v) => {
            setBalDrag(true)
            eq.setBalance(v)
          }}
          onCommit={() => setBalDrag(false)}
          tooltip={(v) => (balDrag ? String(Math.round(v)) : "Balance")}
          onKeyDown={sliderKey(eq.balance, eq.setBalance, 10, -100, 100)}
        />

        <ImageButton
          x={220}
          y={83}
          img={I["eq_srs_no.gif"]}
          hover={I["eq_srs_hov.gif"]}
          down={I["eq_srs_do.png"]}
          isDown={srs}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="Turn Off SRS WOW Effects"
          onClick={() => {
            setFadeMs(300)
            eq.setEnhancedAudio(!srs)
          }}
        />
        <ImageButton
          x={220}
          y={111}
          img={I["eq_speaker_no.gif"]}
          hover={I["eq_speaker_hov.gif"]}
          down={I["eq_speaker_do.png"]}
          enabled={srs}
          tooltip="Next Speaker Size"
          onClick={eq.nextSpeaker}
        />

        <CustomSlider
          x={71}
          y={140}
          img={I["srs_slider.png"]}
          pos={P["srs_slider_map.png"]}
          max={100}
          value={eq.truBassLevel}
          onChange={eq.setTruBassLevel}
          visible={srs}
          tooltip="TruBass"
          onKeyDown={sliderKey(eq.truBassLevel, eq.setTruBassLevel, 6, 0, 100)}
        />
        <CustomSlider
          x={264}
          y={140}
          img={I["srs_slider.png"]}
          pos={P["srs_slider_map.png"]}
          max={100}
          value={eq.wowLevel}
          onChange={eq.setWowLevel}
          visible={srs}
          tooltip="WOW Effect"
          onKeyDown={sliderKey(eq.wowLevel, eq.setWowLevel, 6, 0, 100)}
        />

        <SkinText x={69} y={6} w={92} value={eq.presetTitle} font="Impact" sizePt={8} bold color="#6D7175" align="center" passThrough />

        {/* Labels are disabled buttons in the original: pictures with tooltips. The speaker
            name is a picture too (speaker_0/1/2.png), swapped by toggleSpeaker(). */}
        <Layer
          x={259}
          y={113}
          img={I[`speaker_${eq.speakerSize}.png` as ImageName] ?? I["speaker_1.png"]}
          title={eq.speakerName}
          opacity={dim}
          fadeMs={fadeMs}
        />
        <Layer x={34} y={143} img={I["trubass_text.png"]} title="TruBass" opacity={dim} fadeMs={fadeMs} />
        <Layer x={215} y={143} img={I["wow_text.png"]} title="WOW Effect" opacity={dim} fadeMs={fadeMs} />
        <Layer x={278} y={33} img={I["balance_text.png"]} title="Balance" />
        <Layer x={260} y={89} img={I["srs_text.png"]} title="SRS WOW Effects" />
      </Layer>
    </Frame>
  )
}

