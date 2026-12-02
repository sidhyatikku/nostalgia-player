import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "headspace",
  title: "Headspace",
  author: "Microsoft",
  year: 2000,
  preview: { src: "/skins/headspace/head.bmp.png", w: 234, h: 394 },
  main: { w: 760, h: 394 },
}
