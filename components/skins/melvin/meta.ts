import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "melvin",
  title: "Melvin",
  author: "Ed Averett, Averett & Associates",
  year: 2000,
  // Composed from the skin's parts (body, flippers, eyes, chest icons), cropped to the penguin.
  preview: { src: "/previews/melvin.png", w: 312, h: 336 },
  main: { w: 440, h: 336 },
}
