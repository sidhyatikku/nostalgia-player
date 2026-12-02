import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "gorillaz",
  title: "Gorillaz",
  author: "EMI Parlophone",
  year: 2001,
  // Composed from the skin's parts with both ear pods open.
  preview: { src: "/previews/gorillaz.png", w: 781, h: 467 },
  main: { w: 781, h: 467 },
}
