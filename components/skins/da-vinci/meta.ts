import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "da-vinci",
  title: "Plus! da Vinci",
  author: "Microsoft Corporation",
  year: 2001,
  preview: { src: "/skins/da-vinci/img_davinci_base_screen.bmp.png", w: 604, h: 410 },
  main: { w: 626, h: 548 },
}
