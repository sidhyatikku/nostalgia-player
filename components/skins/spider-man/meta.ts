import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "spider-man",
  title: "Spider-Man",
  author: "Sony Pictures Digital Entertainment Inc.",
  year: 2001,
  preview: { src: "/skins/spider-man/base.gif.png", w: 524, h: 231 },
  main: { w: 524, h: 231 },
}
