import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "age-of-kings",
  title: "Age of Kings",
  author: "Microsoft",
  year: 2000,
  preview: { src: "/skins/age-of-kings/background.bmp.png", w: 269, h: 363 },
  main: { w: 269, h: 363 },
}
