import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "ocean",
  title: "Ocean",
  author: "Saltmine, LLC",
  year: 2000,
  preview: { src: "/skins/ocean/background_center.bmp.png", w: 320, h: 285 },
  main: { w: 960, h: 439 },
}
