import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "main-street",
  title: "Main Street",
  author: "ess-vid of SkinWerkz",
  year: 2000,
  preview: { src: "/previews/main-street.png", w: 336, h: 405 },
  // The normal view as it opens: the screen over the control deck (the .wms view is 516x496,
  // the room its playlist and equalizer drawers take when both are out).
  main: { w: 336, h: 405 },
}
