import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "xbox-official",
  title: "Xbox",
  author: "TheSkinsFactory for Microsoft",
  year: 2002,
  preview: { src: "/skins/xbox-official/main.png", w: 350, h: 216 },
  main: { w: 350, h: 216 },
}
