"use client"

// Skin-specific helpers (the colour themes) and this port's slider settings.
//
// - useThemeFollower: a secondary window's 500 ms poll of the eColor preference
//   (checkPLColor / checkVisColor / checkEqColor). World of Warcraft's follower fades; this
//   skin's swap instantly.
// - REVEAL_SLIDER / revealKeys: the kit WmpSlider set up as the old local FillSlider (a WMP
//   <slider slide="false" foregroundImage=…> with a hover thumb, an enabled state and onMouseUp
//   tooltips). The shutter GIFs' timing is the kit's zeroCs (components/wmp/gif-timing).

import { useState, type KeyboardEvent } from "react"
import { loadPref } from "@/components/wmp/prefs"
import { useViewTimer } from "@/components/wmp/timers"
import type { StaticImage } from "@/components/wmp/types"
import { assets, type ImageName } from "./assets.gen"

export const ID = assets.id
const I = assets.images

/* ------------------------------------------------------------------------------------------ */
/* Colour themes                                                                              */
/* ------------------------------------------------------------------------------------------ */

export type Color = 1 | 2

/** eColor: "true" = theme 2 (white on lavender), anything else = theme 1 (green). */
export const colorOf = (eColor: string): Color => (eColor === "true" ? 2 : 1)

/** `name + "_" + color + ".png"`, the string the eval'ed colour tables build (js:782-1013). */
export const themed = (name: string, color: Color) => I[`${name}_${color}.png` as ImageName] as StaticImage

/** Theme 1 green, theme 2 white: text and playlist colours. */
export const textColor = (color: Color) => (color === 2 ? "#ffffff" : "#99FF00")

/**
 * checkXColor() on the view's 500 ms timer: the window switches only when the preference
 * differs from its xColorCheck flag. Its onLoad applies the current theme at once.
 */
export function useThemeFollower(intervalMs = 500): Color {
  const [color, setColor] = useState<Color>(() => colorOf(loadPref(ID, "eColor", "--")))
  useViewTimer(intervalMs, () => {
    const next = colorOf(loadPref(ID, "eColor", "--"))
    if (next !== color) setColor(next)
  })
  return color
}

/* ------------------------------------------------------------------------------------------ */
/* Reveal sliders                                                                             */
/* ------------------------------------------------------------------------------------------ */

/**
 * This port's <slider slide="false" foregroundImage=…> settings for the kit WmpSlider: the
 * foreground (tiled) revealed from the min end to the thumb (vertical: from the bottom),
 * unrounded positions centred by the thumb shown, drags even over an empty range, only the
 * slider box takes the mouse, and no built-in keys (pass `onKeyDown={revealKeys(...)}`).
 */
export const REVEAL_SLIDER = {
  snap: "none",
  keys: "none",
  dragEmptyRange: true,
  slide: false,
  thumbTakesMouse: false,
} as const

/** The reveal sliders' arrow keys: ± a 28th of the range, onChange only (whether enabled or not). */
export const revealKeys = (min: number, max: number, value: number, onChange?: (value: number) => void) => (e: KeyboardEvent) => {
  const step = (max - min) / 28
  if (e.key === "ArrowUp" || e.key === "ArrowRight") onChange?.(Math.min(max, value + step))
  else if (e.key === "ArrowDown" || e.key === "ArrowLeft") onChange?.(Math.max(min, value - step))
}
