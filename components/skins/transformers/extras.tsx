"use client"

// Local pieces for the Transformers port:
//  - SHUTTER_OPEN / SHUTTER_CLOSE: both shutter GIFs were authored with 0 cs frames, which WMP
//    showed for ~47 ms (1/64 s ticks, at least 3) but the importer stores as 100 ms. The timing
//    comes from the kit (components/wmp/gif-timing wmpGifCs / runs).
//  - Frame: the vis / playlist windows' nine-slice frame with its title logo, × and resize grip
//    (pieces: kit CornerFrame, grip: kit ResizeGrip).
//  - TButton: a <button> by image-name stem (btn_05.png / btn_hov_05.png / btn_do_05.png).

import type { ReactNode } from "react"
import { runs, wmpGifCs } from "@/components/wmp/gif-timing"
import { ImageButton } from "@/components/wmp/image-button"
import { CornerFrame, Layer } from "@/components/wmp/layer"
import type { AnimImage } from "@/components/wmp/types"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets, type ImageName } from "./assets.gen"

const I = assets.images

/** 87 frames: 70 cs, 0 cs x14, 40 cs, 0 cs x71 (about 5.1 s in WMP, 9.6 s at the importer's 100 ms). */
export const SHUTTER_OPEN = wmpGifCs(I["shutter_open.gif"] as AnimImage, runs([70, 1], [0, 14], [40, 1], [0, 71]))
/** 11 frames: 0 cs x9, 70 cs, 0 cs (about 1.2 s). */
export const SHUTTER_CLOSE = wmpGifCs(I["shutter_close.gif"] as AnimImage, runs([0, 9], [70, 1], [0, 1]))

/** A WMP <button> whose art follows the skin's btn_NN / btn_hov_NN / btn_do_NN naming. */
export function TButton({
  x,
  y,
  z,
  n,
  tip,
  onClick,
  onHover,
  visible,
}: {
  x: number
  y: number
  z?: number
  n: string
  tip?: string
  onClick: () => void
  onHover?: () => void
  visible?: boolean
}) {
  return (
    <ImageButton
      x={x}
      y={y}
      z={z}
      img={I[`btn_${n}.png` as ImageName]}
      hover={I[`btn_hov_${n}.png` as ImageName]}
      down={I[`btn_do_${n}.png` as ImageName]}
      tooltip={tip}
      onClick={onClick}
      onHover={onHover}
      visible={visible}
    />
  )
}

/** visView / plView frame (wms:254-263, 344-355, 374-376), W×H. */
/** The eight frame pieces: 12x64 top corners, 12x12 bottom corners, 64 px title tile, 12 px edges. */
const FRAME = {
  topLeft: I["f_top_left.png"],
  top: I["f_title_bk.png"],
  topRight: I["f_top_right.png"],
  left: I["f_left.png"],
  right: I["f_right.png"],
  bottomLeft: I["f_bottom_left.png"],
  bottom: I["f_bottom.png"],
  bottomRight: I["f_bottom_right.png"],
}

export function Frame({ win, onClose, children }: { win: WindowApi; onClose: () => void; children: ReactNode }) {
  const { w, h } = win
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <CornerFrame w={w} h={h} p={FRAME} shaped={false} />
      <Layer x={Math.round(w / 2 - 127)} z={6} img={I["f_title.png"]} />
      <ImageButton
        x={w - 34}
        y={6}
        z={7}
        img={I["f_close_no.png"]}
        hover={I["f_close_hov.png"]}
        down={I["f_close_do.png"]}
        tooltip="关闭"
        onClick={onClose}
      />
      {children}
      <ResizeGrip win={win} x={w - 16} y={h - 16} img={I["f_resize.png"]} tooltip="Resize - Use Mouse or Arrow Keys" />
    </div>
  )
}
