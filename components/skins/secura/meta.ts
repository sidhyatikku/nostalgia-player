import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "secura",
  title: "Secura",
  author: "TheSkinsFactory",
  year: 2001,
  preview: { src: "/skins/secura/antiglow.gif.sprite.png", w: 420, h: 420 },
  main: { w: 420, h: 420 },
}
