import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "zen-garden",
  title: "Zen Garden",
  author: "Ed Averett, Averett Associates",
  year: 2000,
  preview: { src: "/skins/zen-garden/bs.gif.png", w: 313, h: 127 },
  main: { w: 312, h: 404 },
}
