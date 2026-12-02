// Biomechanical's skin-specific helpers, on the kit:
//
// - G: the skin's images with WMP's GIF timing (components/wmp/gif-timing wmpTimedImages). WMP
//   showed each GIF frame for its delay rounded up to its 1/64 s tick, at least 3 ticks (~47 ms);
//   the importer uses the browser rule (0-1 cs -> 100 ms), which would slow every eyelid button
//   and the eye to half speed. Every 100 ms delay in this skin was authored as 1 cs.
// - The <slider slide="false">s (once a local ImageSlider) are the kit's WmpSlider with
//   IMAGE_SLIDER, their art named by sliderImages().
// - alphaBlend / alphaBlendTo with onEndAlphaBlend: components/wmp/motion useAlphaBlends with
//   `read: "target"` (once darkfussioon's useBlends).

import { wmpTimedImages } from "@/components/wmp/gif-timing"
import type { WmpSliderProps } from "@/components/wmp/sliders"
import type { SkinImage, StaticImage } from "@/components/wmp/types"
import { assets, type ImageName } from "./assets.gen"

/** The skin's images, GIFs with WMP's frame timing (open.gif: 0.5 s + 33 x 47 ms = 2.05 s). */
export const G = wmpTimedImages(assets.images) as Record<ImageName, SkinImage>

/**
 * This port's <slider slide="false">s: sized by the background; the foreground is revealed in
 * place from the min end to the thumb centre (its edge rounded from the max end) and hidden while
 * disabled; the thumb is centred unrounded by the image shown; arrow keys step a twentieth of
 * the range through onChange; a press drags whatever the range.
 */
export const IMAGE_SLIDER = {
  snap: "none",
  fillSnap: "max",
  keys: "change",
  dragEmptyRange: true,
  tiled: false,
  slide: false,
  foregroundWhenDisabled: false,
} as const satisfies Partial<WmpSliderProps>

type SliderImages = Pick<
  WmpSliderProps,
  | "background"
  | "backgroundHover"
  | "foreground"
  | "foregroundHover"
  | "disabledImage"
  | "thumb"
  | "thumbHover"
  | "thumbDown"
  | "thumbDisabled"
>

/** The images of one slider, named Slider<n>* / SliderThumb<n>* in this skin. */
export function sliderImages(n: number, thumb = n): SliderImages {
  const s = (suffix: string) => G[`slider${n}${suffix}.png` as ImageName]
  const t = (suffix: string) => G[`sliderthumb${thumb}${suffix}.png` as ImageName] as StaticImage | undefined
  return {
    background: s("normal"),
    backgroundHover: s("mouseover"),
    foreground: s("pressed"),
    foregroundHover: s("pressedmouseover"),
    disabledImage: s("disabled"),
    thumb: t("normal")!,
    thumbHover: t("mouseover"),
    thumbDown: t("pressed"),
    // SliderThumb4Disabled.png is missing from the archive (the 125 Hz band's).
    thumbDisabled: t("disabled"),
  }
}
