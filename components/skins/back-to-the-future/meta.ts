import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "back-to-the-future",
  title: "Back to the Future Trilogy",
  author: "TheSkinsFactory for Universal",
  year: 2002,
  preview: { src: "/skins/back-to-the-future/mainback.png", w: 487, h: 144 },
  main: { w: 490, h: 260 },
}
