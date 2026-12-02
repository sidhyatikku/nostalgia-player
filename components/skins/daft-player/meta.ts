import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "daft-player",
  title: "Daft Player",
  author: "Unknown",
  year: 2003,
  preview: { src: "/skins/daft-player/background.bmp.png", w: 346, h: 346 },
  main: { w: 346, h: 346 },
}
