import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "elvis",
  title: "Elvis",
  author: "Joe Walker & Jon Munro, Tattoo Media",
  year: 2002,
  // Composed from the skin's parts with the equalizer drawer and the volume drawer open.
  preview: { src: "/previews/elvis.png", w: 543, h: 396 },
  main: { w: 543, h: 396 },
}
