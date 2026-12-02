import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "protozoa",
  title: "Protozoa",
  author: "Dan Mauch (Infinil)",
  year: 2001,
  // Composed from the skin's parts with both drawers open.
  preview: { src: "/previews/protozoa.png", w: 405, h: 417 },
  main: { w: 405, h: 417 },
}
