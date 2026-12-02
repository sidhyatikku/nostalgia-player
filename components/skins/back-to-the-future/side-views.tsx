"use client"

// Back to the Future Trilogy playlist and visualization windows (bttf.wms plView / visView), and
// the chrome frame they share with the info and album windows: eight slices, a grey side drawer
// holding the close button and the resize grip, and the BACK TO THE FUTURE logo plate on the
// bottom edge.

import { useEffect, useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { useSaveViewSize } from "@/components/wmp/tsf"
import { useVisPreset, VIS_PRESETS, Visualizer } from "@/components/wmp/visualizer"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { visitBttf } from "./main-view"

const I = assets.images
const M = assets.maps
const ID = assets.id

/** loadPlPrefs(): the declared 515 is below minWidth, so WMP opens it at 560x308. */
export const PL_DEFAULT = { w: 560, h: 308 }
export const PL_MIN = { w: 560, h: 260 }
export const VIS_DEFAULT = { w: 515, h: 308 }
export const VIS_MIN = { w: 430, h: 270 }
/** The album window: its chrome is 370x310 (the view is 130 px wider, for the drawer). */
export const ALBUM_SIZE = { w: 500, h: 310 }
/** The smallest size at which every frame tile is still drawn. */
export const ALBUM_MIN = { w: 485, h: 301 }

type FrameProps = {
  w: number
  h: number
  onClose: () => void
  /** The drawer's resize grip (the info window has none). */
  win?: WindowApi
  /** Extra controls on the logo plate (vis prev/next), in plate coordinates. */
  logoExtras?: ReactNode
  children: ReactNode
}

/**
 * The frame. The view is 130 px wider than its chrome: the side drawer (zIndex 3, under the
 * frame) only peeks out 28 px, leaving room for the video window's drawer to slide out.
 */
export function Frame({ w, h, onClose, win, logoExtras, children }: FrameProps) {
  // horizontalAlignment="center": the plate keeps its place relative to the view's centre.
  const logoX = Math.round((w - 223) / 2)
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["f_top_left.png"]} shaped />
      <Layer y={215} z={4} w={138} h={h - 215 - 86} img={I["f_left_s.png"]} tiled />
      <Layer y={h - 86} z={5} img={I["f_bot_left.png"]} shaped />
      <Layer x={138} y={h - 93} z={4} w={w - 312 - 138} h={93} img={I["f_bot_s.png"]} tiled />
      <Layer x={w - 312} y={h - 173} z={5} img={I["f_bot_right.png"]} shaped />
      <Layer x={w - 312} y={128} z={4} w={154} h={h - 173 - 128} img={I["f_right_s.png"]} tiled />
      <Layer x={w - 282} z={5} img={I["f_top_right.png"]} shaped />
      <Layer x={203} z={4} w={w - 282 - 203} h={128} img={I["f_top_s.png"]} tiled />

      {/* leftPlDrawer / leftVisDrawer */}
      <Layer x={w - 288} z={3} w={158} h={h}>
        <Layer z={3} img={I["f_drawer_top.png"]} shaped />
        <Layer y={194} z={2} w={158} h={h - 194 - 102} img={I["f_drawer_s.png"]} tiled />
        <Layer y={h - 102} z={3} img={I["f_drawer_bot.png"]} shaped />
        <ImageButton
          x={131}
          y={16}
          z={20}
          img={I["f_close_no.png"]}
          hover={I["f_close_hov.png"]}
          down={I["f_close_do.png"]}
          tooltip="Close"
          onClick={onClose}
        />
        {win && <ResizeGrip win={win} x={133} y={h - 25} img={I["f_resize.png"]} />}
      </Layer>

      <Layer x={logoX} y={h - 57} z={20} img={I["f_logo.png"]} shaped>
        <ImageButton
          x={8}
          img={I["f_logo_no.png"]}
          hover={I["f_logo_hov.png"]}
          down={I["f_logo_do.png"]}
          tooltip="Back To The Future"
          onClick={visitBttf}
        />
        {logoExtras}
      </Layer>

      {/* The black screen behind the content: 44,26 · (w-218) x (h-93) */}
      <div
        style={{
          position: "absolute",
          left: 44,
          top: 26,
          zIndex: 1,
          width: w - 218,
          height: h - 93,
          background: "#000",
        }}
      />
      {children}
    </div>
  )
}

/** The content box (plcenterBox / visMask), zIndex 20. */
function Center({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 44,
        top: 26,
        zIndex: 20,
        width: w - 218,
        height: h - 93,
        background: "#000",
        pointerEvents: "auto",
      }}
    >
      {children}
    </div>
  )
}

export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  // loadPlPrefs() / savePlPrefs()
  useSaveViewSize(ID, "PlaylistWidth", "PlaylistHeight", win)
  const { w, h } = win

  return (
    <Frame w={w} h={h} onClose={onClose} win={win}>
      <ButtonGroup
        x={4}
        y={16}
        z={20}
        img={I["pl_shuff_no.png"]}
        hover={I["pl_shuff_hov.png"]}
        down={I["pl_shuff_do.png"]}
        map={M["pl_shuff_map.png"]}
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
      <Center w={w} h={h}>
        <PlaylistControl
          w={w - 218}
          h={h - 93}
          columns={w > 640 ? ["title", "artist", "album", "length"] : ["title", "artist", "length"]}
          look={{
            background: "#111733",
            color: "#a3a5b4",
            playingColor: "#f9e600",
            playingBackground: "#df4a00",
            selectedBackground: "rgba(223,74,0,0.25)",
            border: "#2c3466",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </Center>
    </Frame>
  )
}

export function VisView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const vis = useVisPreset()
  // loadVisPrefs() / saveVisPrefs()
  useSaveViewSize(ID, "visWidth", "visHeight", win)
  const { w, h } = win

  // visEffectsText shows the effect title at load and "Effect: Preset" after prev/next
  // (displayVisText sets visView.timerInterval = 6000); the 6 s view timer runs hideVisText(),
  // which hides it and stops the timer. Each change restarts the countdown.
  const [caption, setCaption] = useState<{ text: string; key: number }>({ text: vis.current.effect, key: 0 })
  const [hiddenKey, setHiddenKey] = useState(-1)
  useEffect(() => {
    const id = window.setTimeout(() => setHiddenKey(caption.key), 6000)
    return () => window.clearTimeout(id)
  }, [caption.key])

  const step = (dir: 1 | -1) => {
    if (dir > 0) vis.next()
    else vis.previous()
    const next = VIS_PRESETS[(vis.index + dir + VIS_PRESETS.length) % VIS_PRESETS.length]
    setCaption((c) => ({ text: `${next.effect}: ${next.preset}`, key: c.key + 1 }))
  }

  return (
    <Frame
      w={w}
      h={h}
      onClose={onClose}
      win={win}
      logoExtras={
        <>
          <ImageButton
            x={-25}
            y={12}
            z={22}
            img={I["vis_prev_no.png"]}
            hover={I["vis_prev_hov.png"]}
            down={I["vis_prev_do.png"]}
            tooltip="Previous Visualization"
            onClick={() => step(-1)}
          />
          <ImageButton
            x={99}
            y={12}
            z={22}
            img={I["vis_next_no.png"]}
            hover={I["vis_next_hov.png"]}
            down={I["vis_next_do.png"]}
            tooltip="Next Visualization"
            onClick={() => step(1)}
          />
        </>
      }
    >
      <Center w={w} h={h}>
        <Visualizer w={w - 218} h={h - 93} preset={vis.index} playing={player.playState === "playing"} />
        <SkinText
          y={h - 93 - 20}
          w={w - 218}
          h={20}
          value={caption.text}
          font="Verdana"
          sizePt={8}
          bold
          color="#ffffff"
          align="center"
          visible={hiddenKey !== caption.key}
          passThrough
        />
      </Center>
    </Frame>
  )
}


/**
 * The album window (not in the original: the playing album's art and info) on the
 * visualization window's frame, with its ◀ ▶ on the logo plate flipping between the info page
 * (first) and the zoomed cover.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const flip = () => setPage((p) => (p === "art" ? "info" : "art"))
  const tip = page === "art" ? "Album Info" : "Album Art"
  const { w, h } = win

  return (
    <Frame
      w={w}
      h={h}
      onClose={onClose}
      win={win}
      logoExtras={
        <>
          <ImageButton
            x={-25}
            y={12}
            z={22}
            img={I["vis_prev_no.png"]}
            hover={I["vis_prev_hov.png"]}
            down={I["vis_prev_do.png"]}
            tooltip={tip}
            onClick={flip}
          />
          <ImageButton
            x={99}
            y={12}
            z={22}
            img={I["vis_next_no.png"]}
            hover={I["vis_next_hov.png"]}
            down={I["vis_next_do.png"]}
            tooltip={tip}
            onClick={flip}
          />
        </>
      }
    >
      <Center w={w} h={h}>
        <AlbumInfoPanel
          w={w - 218}
          h={h - 93}
          page={page}
          onPage={setPage}
          look={{
            background: "#111733",
            color: "#a3a5b4",
            accent: "#f9e600",
            muted: "#7c8099",
            border: "#2c3466",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </Center>
    </Frame>
  )
}
