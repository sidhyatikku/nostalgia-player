import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "ocean",
  title: "Ocean",
  author: "Saltmine, LLC",
  year: 2000,
  // Composed from the skin's parts with all three drawers out.
  preview: { src: "/previews/ocean.png", w: 790, h: 439 },
  main: { w: 790, h: 439 },
}
