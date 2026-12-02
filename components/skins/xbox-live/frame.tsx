"use client"

// The frame all Xbox: Live Remix side windows share (xlive.wms plView / visView / eqView /
// infoView): big silver-and-black corners, tiled edges, and a lower layer of outer tiles
// (z 1) that shows through the corners' keyed notches. Designed at 423x343: tiles stretch by
// the difference from that size.

import type { ReactNode } from "react"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images

export function Frame({ w, h, topLeftZ = 5, children }: { w: number; h: number; topLeftZ?: number; children?: ReactNode }) {
  const dw = w - 423
  const dh = h - 343
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={topLeftZ} img={I["f_top_left.png"]} shaped />
      <Layer y={145} z={4} w={207} h={Math.max(0, 17 + dh)} img={I["f_left_s.png"]} tiled />
      <Layer y={h - 181} z={5} img={I["f_bot_left.png"]} shaped />
      <Layer x={207} y={h - 181} z={4} w={Math.max(0, 22 + dw)} h={181} img={I["f_bot_s.png"]} tiled />
      <Layer x={w - 203} y={h - 181} z={5} img={I["f_bot_right.png"]} shaped />
      <Layer x={w - 203} y={145} z={4} w={203} h={Math.max(0, 17 + dh)} img={I["f_right_s.png"]} tiled />
      <Layer x={w - 203} z={5} img={I["f_top_right.png"]} shaped />
      <Layer x={207} z={4} w={Math.max(0, 22 + dw)} h={162} img={I["f_top_s.png"]} tiled />

      <Layer y={75} z={1} w={26} h={Math.max(0, 200 + dh)} img={I["f_left_tile.png"]} tiled />
      <Layer x={75} y={h - 22} z={1} w={Math.max(0, 280 + dw)} h={22} img={I["f_bot_tile.png"]} tiled />
      <Layer x={w - 26} y={75} z={1} w={26} h={Math.max(0, 200 + dh)} img={I["f_right_tile.png"]} tiled />
      <Layer x={75} z={1} w={Math.max(0, 280 + dw)} h={22} img={I["f_top_tile.png"]} tiled />
      {children}
    </div>
  )
}

/** closeView(): the button at (width - 44, 5). */
export function CloseButton({ w, onClick }: { w: number; onClick: () => void }) {
  return (
    <ImageButton
      x={w - 44}
      y={5}
      z={20}
      img={I["f_close_no.gif"]}
      hover={I["f_close_hov.gif"]}
      down={I["f_close_do.gif"]}
      tooltip="Close"
      onClick={onClick}
    />
  )
}

/** The grip: view.size('bottomright'), or viewResizer() ±20 px with the arrow keys. */
export function ResizeGrip({ win }: { win: WindowApi }) {
  return (
    <>
      <Layer x={win.w - 26} y={win.h - 25} z={20} img={I["f_resize.png"]} passThrough />
      <div
        title="Resize - Use Mouse or Arrow Keys"
        tabIndex={0}
        className="wmp-focus"
        onPointerDown={win.startResize}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") win.resizeBy(-20, 0)
          if (e.key === "ArrowUp") win.resizeBy(0, -20)
          if (e.key === "ArrowRight") win.resizeBy(20, 0)
          if (e.key === "ArrowDown") win.resizeBy(0, 20)
        }}
        style={{
          position: "absolute",
          left: win.w - 26,
          top: win.h - 25,
          width: 26,
          height: 25,
          zIndex: 21,
          clipPath: I["f_resize.png"].region ? `path('${I["f_resize.png"].region}')` : undefined,
          cursor: "nwse-resize",
          pointerEvents: "auto",
          touchAction: "none",
        }}
      />
    </>
  )
}
