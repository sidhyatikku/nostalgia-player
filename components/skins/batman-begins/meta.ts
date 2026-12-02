import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "batman-begins",
  title: "Batman Begins",
  author: "TheSkinsFactory for Warner Bros.",
  year: 2005,
  preview: { src: "/skins/batman-begins/preview.png", w: 339, h: 374 },
  main: { w: 339, h: 374 },
}
