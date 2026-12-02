"use client"

// Transformers visualization and playlist windows (skreooo.wms visView / plView), both in the
// template's nine-slice frame (extras.tsx Frame), plus the album window (not in the original: the
// playing album's info and art), dressed as the vis window.

import { useEffect, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { useVisPreset, VIS_PRESETS, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { useSaveViewSize } from "@/components/wmp/tsf"
import { assets } from "./assets.gen"
import { Frame } from "./extras"

const I = assets.images
const ID = assets.id

type SideProps = { win: WindowApi; onClose: () => void; click: () => void }

/** visView (wms:249-335): the visualization in a 1-px #0254e8 border, ◀ ▶ below it. */
export function VisView({ win, onClose, click }: SideProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  useSaveViewSize(ID, "visWidth", "visHeight", win) // onCloseVis(): saveViewSize
  const { w, h } = win
  const fw = w - 24
  const fh = h - 64 - 28

  // visEffectsText: onChangeVis() shows "Effect - Preset" (alphaBlendTo(255, 500)) and sets the
  // view timer to 6 s; hideVisText() fades it out (500 ms) and stops the timer. The timer also
  // fires once 6 s after the window opens. onLoadVis() died in getVisMeta() (the rating overlay
  // is commented out of the wms) before setVisEffectsText(), so the caption starts empty.
  const [caption, setCaption] = useState({ text: "", shown: true, key: 0 })
  useEffect(() => {
    const id = window.setTimeout(() => setCaption((c) => (c.key === caption.key ? { ...c, shown: false } : c)), 6000)
    return () => window.clearTimeout(id)
  }, [caption.key])
  const onChangeVis = (step: () => void, index: number) => {
    step()
    const p = VIS_PRESETS[index]
    setCaption((c) => ({ text: `${p.effect} - ${p.preset}`, shown: true, key: c.key + 1 }))
  }
  const count = VIS_PRESETS.length

  return (
    <Frame win={win} onClose={onClose}>
      {/* visOutline and the bottom bar */}
      <Layer x={12} y={h - 28} z={10} w={fw} h={16} style={{ background: "#000" }} />
      <Layer x={12} y={h - 28} z={20} w={fw} h={20} style={{ background: "#000", pointerEvents: "auto" }}>
        <ImageButton
          img={I["pr-no.jpg"]}
          hover={I["pr-on.jpg"]}
          down={I["pr-do.jpg"]}
          tooltip="上一个"
          onClick={() => {
            click()
            onChangeVis(vis.previous, (vis.index - 1 + count) % count)
          }}
        />
        <ImageButton
          x={40}
          img={I["next-no.jpg"]}
          hover={I["next-on.jpg"]}
          down={I["next-do.jpg"]}
          tooltip="下一个"
          onClick={() => {
            click()
            onChangeVis(vis.next, (vis.index + 1) % count)
          }}
        />
      </Layer>

      {/* visFrame: #0254e8 with the effects 1 px inside */}
      <Layer x={12} y={64} z={22} w={fw} h={fh} style={{ background: "#0254e8", pointerEvents: "auto" }}>
        <div style={{ position: "absolute", left: 1, top: 1 }}>
          <Visualizer w={Math.max(1, fw - 2)} h={Math.max(1, fh - 2)} preset={vis.index} playing={player.playState === "playing"} />
        </div>
        <Layer y={fh - 20} w={fw} h={20} opacity={caption.shown ? 1 : 0} fadeMs={500}>
          <SkinText value={caption.text} font="Verdana" sizePt={8} bold color="#ffffff" passThrough />
        </Layer>
      </Layer>
    </Frame>
  )
}

/**
 * The album window: visView's frame, #0254e8 border and bottom bar, with the album info (first)
 * or the zoomed cover in the border and the bar's ◀ ▶ flipping between them.
 */
export function AlbumView({ win, onClose, click }: SideProps) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  const fw = w - 24
  const fh = h - 64 - 28
  const flip = () => {
    click()
    setPage((p) => (p === "art" ? "info" : "art"))
  }
  const tip = page === "art" ? "Album Info" : "Album Art"

  return (
    <Frame win={win} onClose={onClose}>
      <Layer x={12} y={h - 28} z={10} w={fw} h={16} style={{ background: "#000" }} />
      <Layer x={12} y={h - 28} z={20} w={fw} h={20} style={{ background: "#000", pointerEvents: "auto" }}>
        <ImageButton img={I["pr-no.jpg"]} hover={I["pr-on.jpg"]} down={I["pr-do.jpg"]} tooltip={tip} onClick={flip} />
        <ImageButton x={40} img={I["next-no.jpg"]} hover={I["next-on.jpg"]} down={I["next-do.jpg"]} tooltip={tip} onClick={flip} />
      </Layer>

      <Layer x={12} y={64} z={22} w={fw} h={fh} style={{ background: "#0254e8", pointerEvents: "auto" }}>
        <div style={{ position: "absolute", left: 1, top: 1 }}>
          <AlbumInfoPanel
            w={Math.max(1, fw - 2)}
            h={Math.max(1, fh - 2)}
            page={page}
            onPage={setPage}
            look={{
              background: "#000000",
              color: "#c3c3c3",
              accent: "#0095FF",
              muted: "#8a8a8a",
              border: "#1d3a66",
              font: "Tahoma",
              titleFont: "Arial",
              sizePt: 8,
            }}
          />
        </div>
      </Layer>
    </Frame>
  )
}

/** plView (wms:339-378). Its shuffle/repeat group (pl_set_*.png) is missing from the archive. */
export function PlaylistView({ win, onClose }: Omit<SideProps, "click">) {
  useSaveViewSize(ID, "plWidth", "plHeight", win) // savePlPrefs()
  const { w, h } = win
  return (
    <Frame win={win} onClose={onClose}>
      <Layer x={12} y={64} z={10} w={w - 24} h={h - 76} style={{ background: "#000", pointerEvents: "auto" }}>
        <PlaylistControl
          w={w - 24}
          h={h - 76}
          columns={w > 520 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "artist", "length"]}
          look={{
            background: "#000000",
            color: "#c3c3c3",
            playingColor: "#ffffff",
            playingBackground: "#0095FF",
            selectedBackground: "rgba(0,149,255,0.25)",
            border: "#1d3a66",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </Layer>
    </Frame>
  )
}
