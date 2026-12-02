import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "windows-classic",
  title: "Windows Classic",
  author: "Microsoft Corporation",
  year: 2001,
  preview: { src: "/skins/windows-classic/background.bmp.png", w: 400, h: 364 },
  main: { w: 400, h: 364 },
}
