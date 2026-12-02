import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "nascar",
  title: "NASCAR",
  author: "TheSkinsFactory for Cisnet",
  year: 2005,
  preview: { src: "/skins/nascar/preview.png", w: 354, h: 302 },
  main: { w: 354, h: 302 },
}
