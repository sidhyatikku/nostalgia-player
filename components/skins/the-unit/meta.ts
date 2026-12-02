import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "the-unit",
  title: "The Unit",
  author: "TheSkinsFactory",
  year: 2001,
  preview: { src: "/skins/the-unit/mainbody.png", w: 530, h: 347 },
  main: { w: 530, h: 347 },
}
