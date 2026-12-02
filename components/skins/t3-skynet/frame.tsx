"use client"

// The chrome-pipe frame T3's playlist, visualization and info windows share (t3.wms plView /
// visView / infoView): twelve slices laid out for the window's current size, a black interior,
// the round close button and (on resizable windows) the quarter-disc resize grip.

import type { ReactNode } from "react"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images

/** The width/height the views were authored at; stretched slices grow by the difference. */
const AUTHORED_W = 279
const AUTHORED_H = 245

type FrameProps = {
  w: number
  h: number
  onClose: () => void
  /** Resizable views get the grip (viewResizer: arrow keys resize by 20 px). */
  win?: WindowApi
  /** Top-right button set, drawn left of the close button. */
  buttons?: ReactNode
  children?: ReactNode
}

export function Frame({ w, h, onClose, win, buttons, children }: FrameProps) {
  const dw = w - AUTHORED_W
  const dh = h - AUTHORED_H
  // horizontalAlignment="center" pieces snap to the centre; the stretch pieces start there.
  const topCenter = Math.round((w - 113) / 2)
  const botCenter = Math.round((w - 186) / 2)
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {/* zIndex 1: plOutline / visOutline / infoOutline */}
      <div style={{ position: "absolute", left: 24, top: 43, width: w - 47, height: h - 66, zIndex: 1, background: "#000" }} />

      {/* zIndex 3: the stretch fillers behind the edge pieces */}
      <Layer x={79} z={3} w={Math.max(0, 4 + dw)} h={89} img={I["f_top_s_2.png"]} tiled />
      <Layer x={30} y={h - 53} z={3} w={Math.max(0, 17 + dw)} h={53} img={I["f_bot_s_2.png"]} tiled />

      {/* zIndex 4: sides and the stretches that follow the centre pieces (width view/2 [+10]) */}
      <Layer y={53} z={4} w={79} h={139 + dh} img={I["f_left_s.png"]} tiled />
      <Layer x={botCenter} y={h - 53} z={4} w={w / 2} h={53} img={I["f_bot_s.png"]} tiled />
      <Layer x={w - 55} y={53} z={4} w={55} h={139 + dh} img={I["f_right_s.png"]} tiled />
      <Layer x={topCenter} z={4} w={w / 2 + 10} h={102} img={I["f_top_s.png"]} tiled />

      {/* zIndex 5: corners and centre pieces */}
      <Layer z={5} img={I["f_top_left.png"]} shaped />
      <Layer y={h - 53} z={5} img={I["f_bot_left.png"]} shaped />
      <Layer x={w - 130} y={h - 53} z={5} img={I["f_bot_right.png"]} shaped />
      <Layer x={w - 55} z={5} img={I["f_top_right.png"]} shaped />
      <Layer x={topCenter} z={5} img={I["f_top_center.png"]} shaped />
      <Layer x={botCenter} y={h - 53} z={5} img={I["f_bot_center.png"]} shaped />

      {children}

      {buttons}
      <ImageButton
        x={w - 51}
        y={11}
        z={20}
        img={I["f_close_no.png"]}
        hover={I["f_close_hov.png"]}
        down={I["f_close_do.png"]}
        tooltip="Close"
        onClick={onClose}
      />

      {win && (
        <>
          <Layer x={w - 23} y={h - 24} z={20} img={I["f_resize.png"]} passThrough />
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
              left: w - 23,
              top: h - 24,
              width: 23,
              height: 24,
              zIndex: 21,
              cursor: "nwse-resize",
              pointerEvents: "auto",
              touchAction: "none",
              clipPath: I["f_resize.png"].region ? `path('${I["f_resize.png"].region}')` : undefined,
            }}
          />
        </>
      )}
    </div>
  )
}
