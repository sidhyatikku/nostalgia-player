import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "age-of-mythology",
  title: "Age of Mythology",
  author: "TheSkinsFactory for Microsoft Game Studios",
  year: 2002,
  // Composed from mainback.png with the glass open and the eyes lit (the skin has no preview.png).
  preview: { src: "/previews/age-of-mythology.png", w: 282, h: 397 },
  main: { w: 282, h: 397 },
}
