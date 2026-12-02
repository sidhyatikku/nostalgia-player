import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "xbox-live",
  title: "Xbox: Live Remix",
  author: "TheSkinsFactory for Microsoft",
  year: 2003,
  preview: { src: "/skins/xbox-live/preview.png", w: 397, h: 267 },
  main: { w: 364, h: 221 },
}
