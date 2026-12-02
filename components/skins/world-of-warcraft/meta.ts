import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "world-of-warcraft",
  title: "World of Warcraft",
  author: "TheSkinsFactory for Blizzard Entertainment",
  year: 2005,
  preview: { src: "/skins/world-of-warcraft/preview.png", w: 303, h: 342 },
  main: { w: 303, h: 342 },
}
