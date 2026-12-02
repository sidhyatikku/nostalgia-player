import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "allumi-jam",
  title: "Allumi-Jam",
  author: "Walt Fuller",
  year: 2011,
  preview: { src: "/skins/allumi-jam/background.bmp.png", w: 1200, h: 600 },
  main: { w: 1200, h: 600 },
}
