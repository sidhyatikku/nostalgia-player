import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "last-samurai",
  title: "The Last Samurai",
  author: "TheSkinsFactory for Warner Bros.",
  year: 2003,
  preview: { src: "/skins/last-samurai/preview.png", w: 344, h: 420 },
  main: { w: 344, h: 422 },
}
