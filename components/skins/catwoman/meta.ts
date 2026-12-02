import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "catwoman",
  title: "Catwoman",
  author: "TheSkinsFactory for Warner Bros.",
  year: 2004,
  preview: { src: "/skins/catwoman/preview.png", w: 518, h: 432 },
  main: { w: 368, h: 288 },
}
