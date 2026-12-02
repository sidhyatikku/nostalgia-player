import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "stargate",
  title: "Stargate",
  author: "Fireball",
  year: 2004,
  preview: { src: "/skins/stargate/backgroundimage.bmp.png", w: 512, h: 410 },
  main: { w: 512, h: 410 },
}
