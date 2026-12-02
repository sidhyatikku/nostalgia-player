import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "aquarium",
  title: "Plus! Aquarium",
  author: "Microsoft Corporation",
  year: 2001,
  preview: { src: "/skins/aquarium/img_base.bmp.png", w: 383, h: 490 },
  main: { w: 860, h: 600 },
}
