import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "toshiba-satellite",
  title: "Toshiba Satellite",
  author: "Toshiba Corporation",
  year: 2000,
  preview: { src: "/skins/toshiba-satellite/background.bmp.png", w: 451, h: 447 },
  main: { w: 451, h: 447 },
}
