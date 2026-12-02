import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "melvin",
  title: "Melvin",
  author: "Ed Averett, Averett Associates",
  year: 2000,
  preview: { src: "/skins/melvin/trial1.gif.png", w: 171, h: 336 },
  main: { w: 440, h: 336 },
}
