import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "da-vinci",
  title: "Plus! da Vinci",
  author: "Microsoft",
  year: 2001,
  // Composed from the skin's parts: the machine with its volume column, screen buttons and option knobs.
  preview: { src: "/previews/da-vinci.png", w: 604, h: 410 },
  main: { w: 626, h: 548 },
}
