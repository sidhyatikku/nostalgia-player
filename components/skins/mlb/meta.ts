import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "mlb",
  title: "Major League Baseball",
  author: "TheSkinsFactory",
  year: 2002,
  // Composed from the skin's own art (mainbody + controls); the archive has no preview.png.
  preview: { src: "/previews/mlb.png", w: 447, h: 226 },
  main: { w: 447, h: 226 },
}
