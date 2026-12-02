import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "cerulean",
  title: "Cerulean",
  author: "Microsoft",
  year: 2000,
  preview: { src: "/skins/cerulean/face.bmp.png", w: 237, h: 242 },
  main: { w: 237, h: 412 },
}
