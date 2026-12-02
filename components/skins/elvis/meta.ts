import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "elvis",
  title: "Elvis",
  author: "Designer: Joe Walker, Developer: Jon Munro",
  year: 2002,
  preview: { src: "/skins/elvis/elvis_body_down.jpg", w: 335, h: 396 },
  main: { w: 543, h: 396 },
}
