"use client"

// The olive-green armour frame every Halo 2 side window shares (halo2.wms plView / eqView /
// visView / infoView): eight slices plus the "2" badge centred at the bottom. The slices are
// sized so they meet exactly at the design width of 406, and the tiles stretch from there.
// The visualization window uses the vis_* set, whose inner panel is see-through (the
// visualization sits under the frame, zIndex 1) and whose slices are passThrough.

import type { ReactNode } from "react"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { DragRing } from "./extras"

const I = assets.images

export function Frame({ w, h, set = "f", children }: { w: number; h: number; set?: "f" | "vis"; children?: ReactNode }) {
  const vis = set === "vis"
  const img = (part: string) => I[`${set}_${part}.png` as "f_top_left.png"]
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={img("top_left")} shaped={!vis} passThrough={vis} />
      <Layer y={88} z={4} w={190} h={h - 88 - 104} img={img("left_tile")} tiled passThrough={vis} />
      <Layer y={h - 104} z={5} img={img("bot_left")} shaped={!vis} passThrough={vis} />
      <Layer x={159} y={h - 104} z={4} w={w - 159 - 190} h={104} img={img("bot_tile")} tiled passThrough={vis} />
      <Layer x={w - 190} y={h - 104} z={5} img={img("bot_right")} shaped={!vis} passThrough={vis} />
      <Layer x={w - 190} y={88} z={4} w={190} h={h - 88 - 104} img={img("right_tile")} tiled passThrough={vis} />
      <Layer x={w - 190} z={5} img={img("top_right")} shaped={!vis} passThrough={vis} />
      <Layer x={190} z={4} w={w - 380} h={105} img={img("top_tile")} tiled passThrough={vis} />
      <Layer x={Math.round((w - 127) / 2)} y={h - 27} z={6} img={I["f_bot_mid.png"]} />
      {vis && <DragRing w={w} h={h} hole={{ left: 20, top: 30, right: 20, bottom: 19 }} z={6} />}
      {children}
    </div>
  )
}

/** The close button every side window has at (width - 47, 3). */
export function CloseButton({ w, onClick }: { w: number; onClick: () => void }) {
  return (
    <ImageButton
      x={w - 47}
      y={3}
      z={20}
      img={I["f_close_no.png"]}
      hover={I["f_close_hov.png"]}
      down={I["f_close_do.png"]}
      tooltip="Close"
      onClick={onClick}
    />
  )
}

/** The bottom-right grip: view.size('bottomright'), or onViewResize() ±20 px with the arrow keys. */
export function ResizeGrip({ win }: { win: WindowApi }) {
  return (
    <>
      <Layer x={win.w - 32} y={win.h - 37} z={20} img={I["f_resize.png"]} passThrough />
      <div
        title="Resize"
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
          left: win.w - 32,
          top: win.h - 37,
          width: 32,
          height: 32,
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
