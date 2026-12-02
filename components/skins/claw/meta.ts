import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "claw",
  title: "Claw",
  author: "Microsoft Corporation",
  year: 2000,
  preview: { src: "/skins/claw/background.bmp.png", w: 289, h: 283 },
  main: { w: 289, h: 283 },
}
