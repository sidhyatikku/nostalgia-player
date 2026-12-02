import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "plasma-steel",
  title: "Plasma Steel",
  author: "G.K. a Gamer",
  year: 2011,
  // Every control is painted into the background.
  preview: { src: "/skins/plasma-steel/bg.png", w: 350, h: 467 },
  main: { w: 350, h: 467 },
}
