import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "headspace",
  title: "Headspace",
  author: "Microsoft",
  year: 2000,
  // Composed from the skin's parts with both ear drawers and the visualization chooser out.
  preview: { src: "/previews/headspace.png", w: 760, h: 394 },
  main: { w: 760, h: 394 },
}
