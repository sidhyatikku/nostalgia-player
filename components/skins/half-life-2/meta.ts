import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "half-life-2",
  title: "Half-Life 2",
  author: "TheSkinsFactory for Valve",
  year: 2004,
  preview: { src: "/skins/half-life-2/preview.png", w: 335, h: 299 },
  main: { w: 339, h: 300 },
}
