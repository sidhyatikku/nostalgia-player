import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "new-york-yankees",
  title: "New York Yankees",
  author: "TheSkinsFactory",
  year: 2002,
  // Composed from the skin's own art (mainbody + controls); the archive has no preview.png.
  preview: { src: "/previews/new-york-yankees.png", w: 447, h: 226 },
  main: { w: 447, h: 226 },
}
