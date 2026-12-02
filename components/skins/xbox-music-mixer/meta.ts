import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "xbox-music-mixer",
  title: "XBOX Music Mixer",
  author: "TheSkinsFactory for Microsoft",
  year: 2003,
  preview: { src: "/skins/xbox-music-mixer/preview.png", w: 200, h: 410 },
  // mainView is declared 344x422; its art (main_back.png) is 202x411 at the top-left.
  main: { w: 344, h: 422 },
}
