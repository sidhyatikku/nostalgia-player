"use client"

// Need For Speed Underground playlist, visualization and equalizer windows (nfs.wms plView /
// visView / eqView), plus the album window (not in the original: the playing album's art and
// info). All secondary windows share one resizable 8-piece frame that exists in the seven HTCP
// colours and follows the main window's colour on a 500 ms poll.

import { useEffect, useRef, useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { fadeStyle } from "@/components/wmp/motion"
import { PlaylistControl } from "@/components/wmp/playlist"
import { savePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { getHtcpID, htcpFollow, htcpStartupFollower, htcpTimer, META_COLOR, PL_PLAYING, type FollowerState } from "./htcp"

const I = assets.images
const M = assets.maps

type ImageName = keyof typeof I
type SoundName = keyof typeof assets.sounds
export type PlaySound = (name: SoundName) => void

/**
 * htcpStartupX() on load, then htcpX() on the window's 500 ms view timer: the frame follows
 * the main window's colour, up to half a second late, on its own phase.
 */
export function useHtcpFollower(): FollowerState {
  const [state, setState] = useState(() => htcpStartupFollower(getHtcpID(), htcpTimer()))
  const live = useRef(state)
  useViewTimer(500, () => {
    const next = { ...live.current, layers: [...live.current.layers] }
    if (!htcpFollow(next, getHtcpID(), htcpTimer())) return
    live.current = next
    setState(next)
  })
  return state
}

/** saveViewSize(): pl and vis remember their size (plWidth/plHeight, visWidth/visHeight). */
function useSavedSize(win: WindowApi, wKey: string, hKey: string) {
  useEffect(() => {
    savePref(assets.id, wKey, String(win.w))
    savePref(assets.id, hKey, String(win.h + STRIP))
  }, [win.w, win.h, wKey, hKey])
}

type FrameProps = {
  win: WindowApi
  htcp: FollowerState
  /** pl_top_right = 3 sockets, eq_top_right = 2, f_top_right = 1. */
  topRight: "pl_top_right" | "eq_top_right" | "f_top_right"
  /** info_bot_right has no resize-grip notch. */
  botRight: "f_bot_right" | "info_bot_right"
  /** The black content box (plOutline / visOutline) at 34,37. */
  content?: ReactNode
  grip?: boolean
  children?: ReactNode
}

/**
 * Every secondary view is 72 px taller than its art: a transparent strip at the bottom, room
 * for the video window's settings drawer, copied into every view. The port leaves it out, so
 * windows are sized to their art (view height = window height + STRIP).
 */
export const STRIP = 72

/** Window height for a WMP view height. */
export const winH = (viewH: number) => viewH - STRIP

/**
 * The frame: 8 pieces per colour, colour N stacked over colour N-1 (wms:130-191), laid out
 * with the original view height `h`.
 */
export function Frame({ win, htcp, topRight, botRight, content, grip, children }: FrameProps) {
  const w = win.w
  const h = win.h + STRIP
  const piece = (name: string, n: number) => I[`${name}_${n}.png` as ImageName]
  return (
    <div style={{ position: "relative", width: w, height: win.h }}>
      {[1, 2, 3, 4, 5, 6, 7].map((n) => (
        <div key={n} style={{ position: "absolute", inset: 0, zIndex: n, pointerEvents: "none", ...fadeStyle(htcp.layers[n]) }}>
          <Layer img={piece("f_top_left", n)} shaped />
          <Layer y={61} w={177} h={h - 190} img={piece("f_left_s", n)} tiled />
          <Layer y={h - 129} img={piece("f_bot_left", n)} shaped />
          <Layer x={177} y={h - 132} w={Math.max(0, w - 341)} h={60} img={piece("f_bot_s", n)} tiled />
          <Layer x={w - 164} y={h - 129} img={piece(botRight, n)} shaped />
          <Layer x={w - 164} y={61} w={164} h={h - 190} img={piece("f_right_s", n)} tiled />
          <Layer x={w - 164} img={piece(topRight, n)} shaped />
          <Layer x={177} w={Math.max(0, w - 341)} h={61} img={piece("f_top_s", n)} tiled />
        </div>
      ))}

      {content && (
        <div
          style={{
            position: "absolute",
            left: 34,
            top: 37,
            width: w - 68,
            height: h - 139,
            zIndex: 15,
            background: "#000",
            pointerEvents: "auto",
          }}
        >
          {content}
        </div>
      )}

      {children}

      {grip && (
        <>
          <Layer x={w - 36} y={h - 96} z={20} img={I["f_resize.png"]} passThrough />
          <div
            title="Resize - Use Mouse or Arrow Keys"
            tabIndex={0}
            className="wmp-focus"
            onPointerDown={win.startResize}
            onKeyDown={(e) => {
              // viewResizer(): arrow keys resize by 20 px.
              if (e.key === "ArrowLeft") win.resizeBy(-20, 0)
              if (e.key === "ArrowRight") win.resizeBy(20, 0)
              if (e.key === "ArrowUp") win.resizeBy(0, -20)
              if (e.key === "ArrowDown") win.resizeBy(0, 20)
            }}
            style={{
              position: "absolute",
              left: w - 36,
              top: h - 96,
              width: 23,
              height: 24,
              zIndex: 21,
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

/** A round 19x19 frame button in one of the top-right sockets. */
function SocketButton({
  x,
  name,
  ...props
}: { x: number; name: "m_close" | "pl_shuffle" | "pl_repeat" | "vis_prev" | "vis_next" | "eq_reset" } & Omit<
  Parameters<typeof ImageButton>[0],
  "img" | "hover" | "down" | "x"
>) {
  return (
    <ImageButton
      x={x}
      y={6}
      z={20}
      img={I[`${name}_no.png`]}
      hover={I[`${name}_hov.png`]}
      down={I[`${name}_do.png`]}
      {...props}
    />
  )
}

export function PlaylistView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: PlaySound }) {
  const player = usePlayer()
  const htcp = useHtcpFollower()
  useSavedSize(win, "plWidth", "plHeight")
  const playingColors = PL_PLAYING[htcp.id] ?? PL_PLAYING[7]
  return (
    <Frame
      win={win}
      htcp={htcp}
      topRight="pl_top_right"
      botRight="f_bot_right"
      grip
      content={
        <PlaylistControl
          w={win.w - 68}
          h={win.h + STRIP - 139}
          columns={win.w > 520 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
          look={{
            background: "#000000",
            color: "#9fa2b0",
            playingColor: playingColors.fg,
            playingBackground: playingColors.bg,
            selectedBackground: "rgba(159,162,176,0.18)",
            border: "#3a3d4a",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      }
    >
      <SocketButton
        x={win.w - 110}
        name="pl_shuffle"
        isDown={player.shuffle}
        tooltip="Turn Shuffle On"
        downTooltip="Turn Shuffle Off"
        onClick={() => {
          playSound("button.wav")
          player.setShuffle(!player.shuffle)
        }}
      />
      <SocketButton
        x={win.w - 89}
        name="pl_repeat"
        isDown={player.repeat}
        tooltip="Turn Repeat On"
        downTooltip="Turn Repeat Off"
        onClick={() => {
          playSound("button.wav")
          player.setRepeat(!player.repeat)
        }}
      />
      <SocketButton x={win.w - 68} name="m_close" tooltip="Close" onClick={onClose} />
    </Frame>
  )
}

export function VisView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: PlaySound }) {
  const player = usePlayer()
  const vis = useVisPreset()
  const htcp = useHtcpFollower()
  useSavedSize(win, "visWidth", "visHeight")
  return (
    <Frame
      win={win}
      htcp={htcp}
      topRight="pl_top_right"
      botRight="f_bot_right"
      grip
      content={<Visualizer w={win.w - 68} h={win.h + STRIP - 139} preset={vis.index} playing={player.playState === "playing"} />}
    >
      <SocketButton
        x={win.w - 110}
        name="vis_prev"
        tooltip="Previous Visualization"
        onClick={() => {
          playSound("button.wav")
          vis.previous()
        }}
      />
      <SocketButton
        x={win.w - 89}
        name="vis_next"
        tooltip="Next Visualization"
        onClick={() => {
          playSound("button.wav")
          vis.next()
        }}
      />
      <SocketButton x={win.w - 68} name="m_close" tooltip="Close" onClick={onClose} />
    </Frame>
  )
}

/**
 * The album window: the visualization window's frame and its previous / next sockets, which here
 * flip between the album info page (first) and the zoomed cover. Its highlights take the main
 * window's metadata colour, following the HTCP scheme like the frame.
 */
export function AlbumView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: PlaySound }) {
  const htcp = useHtcpFollower()
  const [page, setPage] = useState<AlbumPage>("info")
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => {
    playSound("button.wav")
    setPage((p) => (p === "art" ? "info" : "art"))
  }
  return (
    <Frame
      win={win}
      htcp={htcp}
      topRight="pl_top_right"
      botRight="f_bot_right"
      grip
      content={
        <AlbumInfoPanel
          w={win.w - 68}
          h={win.h + STRIP - 139}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#d1d1d1",
            accent: META_COLOR[htcp.id] ?? META_COLOR[7],
            muted: "#9fa2b0",
            border: "#3a3d4a",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      }
    >
      <SocketButton x={win.w - 110} name="vis_prev" tooltip={tip} onClick={flip} />
      <SocketButton x={win.w - 89} name="vis_next" tooltip={tip} onClick={flip} />
      <SocketButton x={win.w - 68} name="m_close" tooltip="Close" onClick={onClose} />
    </Frame>
  )
}

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
const EQ_X = [14, 27, 39, 52, 64, 77, 90, 102, 115, 128]

export function EqView({
  win,
  onClose,
  playSound,
  skinSounds,
  setSkinSounds,
}: {
  win: WindowApi
  onClose: () => void
  playSound: PlaySound
  skinSounds: boolean
  setSkinSounds: (on: boolean) => void
}) {
  const eq = useEqualizer()
  const htcp = useHtcpFollower()
  const [balanceTip, setBalanceTip] = useState("Balance")
  const label = (x: number, y: number, value: string) => (
    <SkinText x={x} y={y} value={value} font="Verdana" sizePt={6} bold color="#d1d1d1" passThrough />
  )
  const thumb = { thumb: I["eq_thumb2.png"], thumbDown: I["eq_thumb2_do.png"], borderSize: 6 } as const
  // The buttongroup's own onClick="checkSoundPref('button.wav')" runs after the element's, so
  // switching skin sounds back on is confirmed with a click and switching them off is silent.
  const group = (fn: () => void) => () => {
    fn()
    playSound("button.wav")
  }

  return (
    <Frame win={win} htcp={htcp} topRight="eq_top_right" botRight="info_bot_right">
      <SocketButton
        x={win.w - 89}
        name="eq_reset"
        tooltip="Reset Equalizer"
        onClick={() => {
          playSound("button.wav")
          eq.reset()
          eq.setBalance(0)
          setBalanceTip("Balance")
        }}
      />
      <SocketButton x={win.w - 68} name="m_close" tooltip="Close" onClick={onClose} />

      <Layer x={33} y={35} z={20} img={I["eq_back.png"]}>
        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={EQ_X[i]}
            y={19}
            w={16}
            h={72}
            direction="vertical"
            thumb={I["eq_thumb.png"]}
            thumbDown={I["eq_thumb_do.png"]}
            borderSize={6}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
          />
        ))}

        <ImageButton
          x={7}
          y={107}
          img={I["eq_prev_no.png"]}
          hover={I["eq_prev_hov.png"]}
          down={I["eq_prev_do.png"]}
          tooltip="Previous Equalizer Preset"
          onClick={() => {
            playSound("button.wav")
            eq.previousPreset()
          }}
        />
        <ImageButton
          x={134}
          y={107}
          img={I["eq_next_no.png"]}
          hover={I["eq_next_hov.png"]}
          down={I["eq_next_do.png"]}
          tooltip="Next Equalizer Preset"
          onClick={() => {
            playSound("button.wav")
            eq.nextPreset()
          }}
        />

        <Slider
          x={200}
          y={11}
          w={70}
          h={17}
          {...thumb}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={(v) => {
            eq.setBalance(v)
            setBalanceTip(String(Math.round(v)))
          }}
          onCommit={() => setBalanceTip("Balance")}
          tooltip={balanceTip}
        />
        <Slider
          x={200}
          y={30}
          w={70}
          h={17}
          {...thumb}
          min={0}
          max={100}
          value={eq.truBassLevel}
          onChange={eq.setTruBassLevel}
          enabled={eq.enhancedAudio}
          tooltip="TruBass"
        />
        <Slider
          x={200}
          y={47}
          w={70}
          h={17}
          {...thumb}
          min={0}
          max={100}
          value={eq.wowLevel}
          onChange={eq.setWowLevel}
          enabled={eq.enhancedAudio}
          tooltip="WOW Effect"
        />

        <ButtonGroup
          x={154}
          y={67}
          img={I["eq_set_no.png"]}
          hover={I["eq_set_hov.png"]}
          down={I["eq_set_do.png"]}
          map={M["eq_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Next Speaker Size",
              enabled: eq.enhancedAudio,
              onClick: group(eq.nextSpeaker),
            },
            {
              color: "0033ff",
              down: eq.enhancedAudio,
              tooltip: eq.enhancedAudio ? "Turn Off SRS WOW Effects" : "Turn On SRS WOW Effects",
              onClick: group(() => eq.setEnhancedAudio(!eq.enhancedAudio)),
            },
            {
              color: "0066ff",
              down: eq.crossFade,
              tooltip: eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading",
              onClick: group(() => eq.setCrossFade(!eq.crossFade)),
            },
            {
              // The hidden skin-sound switch (fxButton, toggleSkinFx()).
              color: "0099ff",
              down: !skinSounds,
              tooltip: skinSounds ? "Turn Off Skin Sounds" : "Turn On Skin Sounds",
              onClick: group(() => setSkinSounds(!skinSounds)),
            },
          ]}
        />

        <SkinText
          x={40}
          y={110}
          w={79}
          value={eq.presetTitle}
          font="Verdana"
          sizePt={7}
          bold
          color="#f8f8f8"
          align="center"
          passThrough
        />
        {/* justification="right" without a width does nothing in WMP: these sit at their left. */}
        {label(152, 15, "Balance")}
        {label(152, 35, "TruBass")}
        {label(156, 50, "WOW")}
        <SkinText
          x={190}
          y={70}
          w={90}
          value={eq.speakerName}
          font="Verdana"
          sizePt={7}
          bold
          color="#f8f8f8"
          align="center"
          passThrough
        />
      </Layer>
    </Frame>
  )
}
