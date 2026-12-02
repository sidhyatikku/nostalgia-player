"use client"

// Frostbite playlist and visualization windows (frostbite.wms plView / visView), plus the album
// window (not in the original: the playing album's info and cover). They share a
// frosted frame: a bevelled tab top left for the window's buttons, × top right, a black screen,
// a pale-blue pill bar along the bottom and a resize grip. Every view is 77 px taller than its
// art: that strip is where the video window's settings drawer slides out. It's empty (and
// click-through) here, so the windows' boxes leave it out and the frame overhangs them by 77 px;
// that keeps window placement from reserving the dead space.

import { useEffect, useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup, type GroupElement } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { I } from "./art"
import { assets } from "./assets.gen"

const M = assets.maps

/** The empty strip under every frame (the video drawer's slide-out room). */
const DRAWER_ROOM = 77
/** Window boxes: plView min 300x290 and visView min 194x259, less the empty strip. */
export const PL_MIN = { w: 300, h: 290 - DRAWER_ROOM }
export const VIS_MIN = { w: 194, h: 259 - DRAWER_ROOM }
/** The album window (content 302x210 at its opening size). */
export const ALBUM_SIZE = { w: 330, h: 280 }
export const ALBUM_MIN = { w: 250, h: VIS_MIN.h }

function Frame({
  win,
  topLeft,
  set,
  onClose,
  children,
}: {
  win: WindowApi
  topLeft: "pl_top_left.png" | "vis_top_left.png"
  set: { img: "pl_set" | "vis_set"; elements: GroupElement[] }
  onClose: () => void
  children: ReactNode
}) {
  const w = win.w
  const h = win.h + DRAWER_ROOM
  // The pill bar's centre piece snaps to the window's centre; f_bot_s3 runs on from its left
  // edge for W/2 + 48 px (checkPlViewSize / checkVisViewSize), meeting the right corner.
  const centre = Math.round((w - 130) / 2)
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer y={93} z={4} w={127} h={h - 164 - 93} img={I["f_left_s.png"]} tiled />
      <Layer x={117} z={4} w={w - 67 - 117} h={93} img={I["f_top_s.png"]} tiled />
      <Layer x={69} y={h - 164} z={4} w={w - 117 - 69} h={68} img={I["f_bot_s1.png"]} tiled />
      <Layer x={w - 67} y={93} z={4} w={67} h={h - 164 - 93} img={I["f_right_s.png"]} tiled />
      <Layer z={5} img={I[topLeft]} shaped />
      <Layer y={h - 164} z={5} img={I["f_bot_left.png"]} shaped />
      <Layer x={w - 117} y={h - 164} z={5} img={I["f_bot_right.png"]} shaped />
      <Layer x={w - 67} z={5} img={I["f_top_right.png"]} shaped />

      <Layer x={29} y={h - 96} z={10} w={3 + w - 194} h={19} img={I["f_bot_s2.png"]} tiled />
      <Layer x={centre} y={h - 96} z={10} w={w / 2 + 48} h={19} img={I["f_bot_s3.png"]} tiled />
      <Layer x={centre} y={h - 96} z={11} img={I["f_bot_mid.png"]} />

      <div
        style={{
          position: "absolute",
          left: 14,
          top: 35,
          width: w - 28,
          height: h - 147,
          zIndex: 15,
          background: "#000000",
          overflow: "hidden",
          pointerEvents: "auto",
        }}
      >
        {children}
      </div>

      <Layer x={27} y={14} z={20} img={I[`${set.img}_no.png`]}>
        <ButtonGroup
          img={I[`${set.img}_no.png`]}
          hover={I[`${set.img}_hov.png`]}
          down={I[`${set.img}_do.png`]}
          map={M[`${set.img}_map.png`]}
          elements={set.elements}
        />
      </Layer>
      <ImageButton
        x={w - 48}
        y={14}
        z={20}
        img={I["f_close_no.png"]}
        hover={I["f_close_hov.png"]}
        down={I["f_close_do.png"]}
        tooltip="Close"
        onClick={onClose}
      />

      <Layer x={w - 25} y={h - 102} z={20} img={I["f_resize.png"]} passThrough />
      <div
        title="Resize - Use Mouse or Arrow Keys"
        tabIndex={0}
        className="wmp-focus"
        onPointerDown={win.startResize}
        onKeyDown={(e) => {
          // viewResizer() (js:275-292)
          if (e.key === "ArrowLeft") win.resizeBy(-20, 0)
          else if (e.key === "ArrowUp") win.resizeBy(0, -20)
          else if (e.key === "ArrowRight") win.resizeBy(20, 0)
          else if (e.key === "ArrowDown") win.resizeBy(0, 20)
          else return
          e.preventDefault()
        }}
        style={{
          position: "absolute",
          left: w - 25,
          top: h - 102,
          width: 25,
          height: 25,
          zIndex: 21,
          clipPath: I["f_resize.png"].region ? `path('${I["f_resize.png"].region}')` : undefined,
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
  const eq = useEqualizer()
  return (
    <Frame
      win={win}
      topLeft="pl_top_left.png"
      onClose={onClose}
      set={{
        img: "pl_set",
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
          // Hidden in the tab: crossfading (eq2.crossFade, window 7000 ms).
          {
            color: "0066ff",
            down: eq.crossFade,
            tooltip: eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading",
            onClick: () => eq.setCrossFade(!eq.crossFade),
          },
        ],
      }}
    >
      <PlaylistControl
        w={win.w - 28}
        h={win.h + DRAWER_ROOM - 147}
        columns={win.w > 420 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
        look={{
          background: "#000000",
          color: "#647FA6",
          playingColor: "#ffffff",
          playingBackground: "#647FA6",
          selectedBackground: "rgba(100,127,166,0.25)",
          border: "#3a4a62",
          font: "Tahoma",
          sizePt: 8,
        }}
      />
    </Frame>
  )
}

/**
 * The album window (not in the original: the playing album's info and cover): the visualization
 * window's frame, whose ◀ ▶ tab flips between the info page (first) and the zoomed cover.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const flip = () => setPage((p) => (p === "art" ? "info" : "art"))
  const tooltip = page === "art" ? "Album Info" : "Album Art"
  return (
    <Frame
      win={win}
      topLeft="vis_top_left.png"
      onClose={onClose}
      set={{
        img: "vis_set",
        elements: [
          { color: "0000ff", tooltip, onClick: flip },
          { color: "0033ff", tooltip, onClick: flip },
        ],
      }}
    >
      <AlbumInfoPanel
        w={win.w - 28}
        h={win.h + DRAWER_ROOM - 147}
        page={page}
        onPage={setPage}
        look={{
          background: "#000000",
          color: "#C8D2E2",
          // The clock digits' ice blue (time.png).
          accent: "#99C2FF",
          muted: "#647FA6",
          border: "#3a4a62",
          font: "Tahoma",
          titleFont: "Arial",
          sizePt: 8,
        }}
      />
    </Frame>
  )
}

export function VisView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const vis = useVisPreset()
  const playing = player.playState === "playing"
  // displayVisText() / hideVisText(): the caption shows for 6 s after the window opens, after
  // prev / next, and when playback starts or pauses (checkVisualsPlayerState).
  const [captionKey, setCaptionKey] = useState(0)
  const [hiddenKey, setHiddenKey] = useState(-1)
  useEffect(() => {
    const id = window.setTimeout(() => setHiddenKey(captionKey), 6000)
    return () => window.clearTimeout(id)
  }, [captionKey])
  useEffect(() => {
    if (player.playState !== "playing" && player.playState !== "paused") return
    const id = window.setTimeout(() => setCaptionKey((k) => k + 1), 0)
    return () => window.clearTimeout(id)
  }, [player.playState])
  const showCaption = hiddenKey !== captionKey
  const caption = (y: number, value: string) => (
    <SkinText x={2} y={y} value={value} font="Arial" sizePt={10} bold color="#ffffff" visible={showCaption} passThrough />
  )

  return (
    <Frame
      win={win}
      topLeft="vis_top_left.png"
      onClose={onClose}
      set={{
        img: "vis_set",
        elements: [
          {
            color: "0000ff",
            tooltip: "Previous Visualization",
            onClick: () => {
              vis.previous()
              setCaptionKey((k) => k + 1)
            },
          },
          {
            color: "0033ff",
            tooltip: "Next Visualization",
            onClick: () => {
              vis.next()
              setCaptionKey((k) => k + 1)
            },
          },
        ],
      }}
    >
      <Visualizer w={win.w - 28} h={win.h + DRAWER_ROOM - 147} preset={vis.index} playing={playing} />
      {caption(win.h + DRAWER_ROOM - 147 - 30, vis.current.effect)}
      {caption(win.h + DRAWER_ROOM - 147 - 15, vis.current.preset)}
    </Frame>
  )
}
