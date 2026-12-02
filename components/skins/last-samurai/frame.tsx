"use client"

// The Last Samurai's two window styles (samurai.js toggleFrames / toggleFrameColor /
// checkPLColor / checkVisColor / checkInfoColor, js:949-1108): style 1 is the red lacquer
// frame the .wms declares (f_*_1.png), style 2 the heavy gold frame (f_*_2.png). The main
// window's hidden helmet crest flips the `eFrame` preference; every framed window polls it on
// its own 500 ms timer and swaps its eight pieces, its buttons and its resize grip.

import { useState } from "react"
import { Layer } from "@/components/wmp/layer"
import { loadPref, savePref } from "@/components/wmp/prefs"
import { useViewTimer } from "@/components/wmp/timers"
import { assets, type ImageName } from "./assets.gen"

export const ID = assets.id
const I = assets.images

export type FrameStyle = 1 | 2

/**
 * eFrame: "true" = gold (style 2). loadFramePref() saves "true" on the first run (js:160-165),
 * so an unset preference reads as "true" here.
 */
const readStyle = (): FrameStyle => (loadPref(ID, "eFrame", "true") === "true" ? 2 : 1)

/** toggleFrames() (js:949-957): only flips the preference; the windows notice on their own. */
export const toggleFrames = () => savePref(ID, "eFrame", readStyle() === 2 ? "false" : "true")

/**
 * checkXColor() on the view's 500 ms timer: the window's onLoad applies the current style,
 * then each tick compares the preference with the style it last applied (plColorCheck etc.).
 */
export function useFrameStyle(): FrameStyle {
  const [style, setStyle] = useState<FrameStyle>(readStyle)
  useViewTimer(500, () => {
    const want = readStyle()
    if (want !== style) setStyle(want)
  })
  return style
}

/**
 * The eight pieces (pl1..pl8 / vis1..vis8 / info1..info8, wms:111-118): corners at zIndex 5,
 * tiles at 4, each tile keeping its design-size margin to the far edge. The bottom pieces end
 * 77 px above the view's bottom edge, which stays transparent.
 */
export function StyledFrame({ w: W, h: H, style }: { w: number; h: number; style: FrameStyle }) {
  const f = (name: string) => I[`f_${name}_${style}.png` as ImageName]
  const pieces = [
    { key: "top_left", x: 0, y: 0, z: 5 },
    { key: "left_s", x: 0, y: 131, w: 125, h: H - 333, z: 4, tiled: true },
    { key: "bot_left", x: 0, y: H - 202, z: 5 },
    { key: "bot_s", x: 125, y: H - 202, w: W - 345, h: 125, z: 4, tiled: true },
    { key: "bot_right", x: W - 220, y: H - 202, z: 5 },
    { key: "right_s", x: W - 244, y: 131, w: 244, h: H - 333, z: 4, tiled: true },
    { key: "top_right", x: W - 178, y: 0, z: 5 },
    { key: "top_s", x: 111, y: 0, w: W - 289, h: 131, z: 4, tiled: true },
  ]
  return (
    <>
      {pieces
        .filter((p) => (p.w ?? 1) > 0 && (p.h ?? 1) > 0)
        .map((p) => (
          <Layer key={p.key} x={p.x} y={p.y} z={p.z} w={p.w} h={p.h} img={f(p.key)} tiled={p.tiled} shaped={!p.tiled} />
        ))}
    </>
  )
}

/** plResize / visResize image: f_resize.png in style 1, f_resize_2.png in style 2. */
export const resizeImage = (style: FrameStyle) => (style === 2 ? I["f_resize_2.png"] : I["f_resize.png"])
