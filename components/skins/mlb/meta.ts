import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "mlb",
  title: "Major League Baseball",
  author: "TheSkinsFactory",
  year: 2002,
  preview: { src: "/skins/mlb/vol.png", w: 2574, h: 74 },
  main: { w: 447, h: 226 },
}
