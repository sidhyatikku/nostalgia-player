import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "ipod-shuffle-red",
  title: "iPod Shuffle Red",
  author: "Mediaworks",
  year: 2020,
  preview: { src: "/skins/ipod-shuffle-red/background.bmp.png", w: 224, h: 208 },
  main: { w: 224, h: 208 },
}
