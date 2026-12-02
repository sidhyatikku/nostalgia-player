import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "halo-2",
  title: "Halo 2",
  author: "TheSkinsFactory for Microsoft and Bungie",
  year: 2004,
  preview: { src: "/skins/halo-2/preview.png", w: 280, h: 348 },
  main: { w: 327, h: 294 },
}
