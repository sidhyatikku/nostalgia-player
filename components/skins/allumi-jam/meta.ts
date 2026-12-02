import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "allumi-jam",
  title: "Allumi-Jam",
  author: "Walt Fuller",
  year: 2011,
  // The closed bar, rod to rod, composed from background.bmp, the drawer's end and the animations.
  preview: { src: "/previews/allumi-jam.png", w: 786, h: 139 },
  // The view is 1200x600, but only this bar is window.
  main: { w: 786, h: 139 },
}
