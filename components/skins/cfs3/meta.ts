import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "cfs3",
  title: "Combat Flight Simulator 3",
  author: "TheSkinsFactory for Microsoft Game Studios",
  year: 2002,
  // The skin's own chooser thumbnail (mediaSwitcherView's preview.jpg).
  preview: { src: "/skins/cfs3/preview.jpg", w: 270, h: 400 },
  main: { w: 584, h: 321 },
}
