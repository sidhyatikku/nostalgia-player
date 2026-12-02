import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "wall-e",
  title: "WALL-E",
  author: "TheSkinsFactory for Disney/Pixar",
  year: 2008,
  preview: { src: "/previews/wall-e.png", w: 392, h: 298 },
  main: { w: 392, h: 298 },
}
