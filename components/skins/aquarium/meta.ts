import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "aquarium",
  title: "Plus! Aquarium",
  author: "Microsoft",
  year: 2001,
  // Composed from the skin's parts: the chest with its screen frame, closed drawers and jewels.
  preview: { src: "/previews/aquarium.png", w: 383, h: 490 },
  main: { w: 860, h: 600 },
}
