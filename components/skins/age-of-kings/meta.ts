import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "age-of-kings",
  title: "Age of Kings",
  author: "Microsoft",
  year: 2000,
  // Composed from the skin's parts: the background with its screen filled black and the buttons on.
  preview: { src: "/previews/age-of-kings.png", w: 269, h: 363 },
  main: { w: 269, h: 363 },
}
