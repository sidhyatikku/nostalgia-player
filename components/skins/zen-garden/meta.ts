import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "zen-garden",
  title: "Zen Garden",
  author: "Ed Averett, Averett & Associates",
  year: 2000,
  // Composed from the skin's parts with all three trays open.
  preview: { src: "/previews/zen-garden.png", w: 312, h: 404 },
  main: { w: 312, h: 404 },
}
