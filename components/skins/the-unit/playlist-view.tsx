"use client"

// The Unit playlist window (unit.wms <view id="playlist">, 364x323, resizable, min 364x323): a
// frame of chrome slices with a swooping wing at the bottom left carrying the spinning E logo.
// It resizes from the top-right corner (view.size('topright')) by three grips with the skin's own
// sizetopright.cur cursor. The album window (not in the original: the playing album's info and
// art) wears the same frame.

import { useState, type PointerEvent, type ReactNode } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import type { SkinImage } from "@/components/wmp/types"
import { useTopRightResize, type WindowApi } from "@/components/wmp/window"
import { I } from "./art"
import { assets } from "./assets.gen"

export const PL_W = 364
export const PL_H = 323

const GRIP_CURSOR = `url(${assets.cursors["sizetopright.cur"]}), nesw-resize`

/** A frame slice that is also a button: onmousedown="view.size('topright')". */
function Grip({ x, y, img, onPointerDown }: { x: number; y: number; img: SkinImage; onPointerDown: (e: PointerEvent) => void }) {
  return (
    <Layer x={x} y={y} z={3} img={img} shaped>
      <div
        title="Resize Screen - Top Right"
        onPointerDown={onPointerDown}
        style={{
          position: "absolute",
          inset: 0,
          clipPath: img.region ? `path('${img.region}')` : undefined,
          cursor: GRIP_CURSOR,
          pointerEvents: "auto",
          touchAction: "none",
        }}
      />
    </Layer>
  )
}

/** The playlist's frame: chrome slices, the × on the left wing, the top-right resize grips. */
function PlFrame({ win, closeTip, onClose, children }: { win: WindowApi; closeTip: string; onClose: () => void; children: ReactNode }) {
  const { lift, onPointerDown } = useTopRightResize(win, PL_W, PL_H)
  const { w, h } = win
  return (
    <div style={{ position: "relative", width: w, height: h, transform: lift ? `translateY(${-lift}px)` : undefined }}>
      {/* top */}
      <Layer z={2} img={I["top_left_pl.png"]} shaped />
      <Layer x={37} z={2} img={I["top_pl.png"]} shaped />
      <Layer x={312} z={2} w={w - 49 - 312} h={11} img={I["top_stretch_pl.png"]} tiled />
      <Grip x={w - 49} y={0} img={I["top2_pl.png"]} onPointerDown={onPointerDown} />
      <Grip x={w - 7} y={0} img={I["top_right_pl.png"]} onPointerDown={onPointerDown} />

      {/* left */}
      <Layer y={11} z={2} img={I["left2_pl.png"]} shaped />
      {/* left_stretch_pl.png is transparent in its first 13 columns: tile only the opaque part. */}
      <div
        style={{
          position: "absolute",
          left: 13,
          top: 41,
          zIndex: 2,
          width: 24,
          height: h - 280 - 41,
          backgroundImage: `url(${I["left_stretch_pl.png"].src})`,
          backgroundPosition: "-13px 0",
          pointerEvents: "auto",
        }}
      />
      <Layer y={h - 280} z={2} img={I["left_pl.png"]} shaped>
        <ImageButton
          x={16}
          y={113}
          img={I["close_view2_n.gif"]}
          hover={I["close_view2_h.gif"]}
          down={I["close_d2.gif"]}
          tooltip={closeTip}
          onClick={onClose}
        />
      </Layer>
      <Layer y={h - 101} z={2} img={I["bottom_left.png"]} shaped />

      {children}

      {/* right */}
      <Grip x={w - 7} y={11} img={I["right2_pl.png"]} onPointerDown={onPointerDown} />
      <Layer x={w - 7} y={31} z={2} w={7} h={h - 280 - 31} img={I["right_stretch.png"]} tiled />
      <Layer x={w - 7} y={h - 280} z={2} img={I["right_pl.png"]} shaped />
      <Layer x={w - 7} y={h - 101} z={2} img={I["bottom_right.png"]} shaped />

      {/* bottom: the wing with the spinning E */}
      <Layer x={37} y={h - 101} z={2} img={I["bottom_pl.png"]} shaped>
        <Layer x={10} y={29} z={10} img={I["e_link_rotate.gif"]} passThrough />
      </Layer>
      {/* Only the top 18 rows of bottom_stretch.png are opaque. */}
      <Layer x={312} y={h - 101} z={2} w={w - 35 - 312} h={18} img={I["bottom_stretch.png"]} tiled />
      <Layer x={w - 35} y={h - 101} z={2} img={I["bottom2_pl.png"]} shaped />
    </div>
  )
}

export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const { w, h } = win
  return (
    <PlFrame win={win} closeTip="Close Playlist" onClose={onClose}>
      {/* the playlist (also the music library) */}
      <div
        style={{
          position: "absolute",
          left: 37,
          top: 11,
          width: w - 44,
          height: h - 112,
          zIndex: 4,
          background: "#333333",
          pointerEvents: "auto",
        }}
      >
        <PlaylistControl
          w={w - 44}
          h={h - 112}
          columns={["artist", "album", "title", "length"]}
          look={{
            background: "#323f4f",
            color: "#95c8fb",
            playingColor: "#1d4692",
            playingBackground: "#8bb9f1",
            selectedBackground: "rgba(149,200,251,0.18)",
            border: "#5a7fae",
            font: "Verdana",
            sizePt: 7,
          }}
        />
      </div>
    </PlFrame>
  )
}

/** The album window: the playlist's frame, with the album info (first) or the zoomed cover. */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  return (
    <PlFrame win={win} closeTip="Close Album" onClose={onClose}>
      <div style={{ position: "absolute", left: 37, top: 11, zIndex: 4, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={win.w - 44}
          h={win.h - 112}
          page={page}
          onPage={setPage}
          look={{
            background: "#323f4f",
            color: "#c9def5",
            accent: "#95c8fb",
            muted: "#7f9bbd",
            border: "#5a7fae",
            font: "Verdana",
            sizePt: 7,
          }}
        />
      </div>
    </PlFrame>
  )
}
