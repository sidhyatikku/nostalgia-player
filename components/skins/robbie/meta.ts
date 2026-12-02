import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "robbie",
  title: "Robbie",
  author: "Hypnosis",
  year: 2000,
  preview: { src: "/previews/robbie.png", w: 253, h: 419 },
  main: { w: 673, h: 419 },
}
