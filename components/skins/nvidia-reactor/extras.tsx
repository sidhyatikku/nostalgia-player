// NVIDIA Reactor's local helpers moved to the kit:
// - useAlphaBlend: components/wmp/motion useAlphaBlends (live mid-fade reads; render `.a`).
// - ThumbSlider: components/wmp/sliders WmpSlider with THUMB_SLIDER below.
// - StripSlider: components/wmp/sliders CustomSlider (layout="vertical", frameFollows="value",
//   cursor="default", tabStop={false}).
// - StripDigit: components/wmp/digits DigitCell; the digits come from seekDigits().
// - ratings.ts: components/wmp/ratings useRatingMap(assets.id) / starsOf.

import type { ComponentProps, KeyboardEvent } from "react"
import { WmpSlider } from "@/components/wmp/sliders"

/**
 * This port's <slider>s (thumb only, no foreground): unrounded positions centred by the image
 * shown, no built-in arrow keys (each slider has its own onKeyDown, passed only while enabled),
 * every press swallowed even when disabled, and the thumb image never takes the mouse.
 */
export const THUMB_SLIDER = {
  snap: "none",
  keys: "none",
  disabledPointer: "block",
  thumbTakesMouse: false,
} as const

/** The old local ThumbSlider, kept for Secura, which imports it from here. */
export function ThumbSlider({
  enabled = true,
  onKeyDown,
  onPointerUp,
  ...props
}: Omit<ComponentProps<typeof WmpSlider>, "onMouseUp"> & { onPointerUp?: () => void; onKeyDown?: (e: KeyboardEvent) => void }) {
  return (
    <WmpSlider
      {...THUMB_SLIDER}
      {...props}
      enabled={enabled}
      onMouseUp={onPointerUp}
      onKeyDown={enabled ? onKeyDown : undefined}
    />
  )
}
