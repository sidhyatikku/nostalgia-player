import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "gorillaz",
  title: "Gorillaz",
  author: "EMI Parlophone",
  year: 2001,
  preview: { src: "/skins/gorillaz/head_bg.gif.png", w: 781, h: 410 },
  main: { w: 781, h: 467 },
}
