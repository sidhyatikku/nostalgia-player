import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "star-wars",
  title: "Star Wars",
  author: "TheSkinsFactory for Alienware",
  year: 2005,
  preview: { src: "/skins/star-wars/preview.png", w: 442, h: 254 },
  main: { w: 442, h: 254 },
}
