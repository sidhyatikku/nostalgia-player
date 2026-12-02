import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "claw",
  title: "Claw",
  author: "Microsoft",
  year: 2000,
  // Composed from the skin's parts: the black screen fill, the button icons and the pearl transport.
  preview: { src: "/previews/claw.png", w: 289, h: 283 },
  main: { w: 289, h: 283 },
}
