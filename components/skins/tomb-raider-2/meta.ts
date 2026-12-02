import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "tomb-raider-2",
  title: "Tomb Raider: The Cradle of Life",
  author: "Petrol Designs for Paramount Pictures",
  year: 2003,
  preview: { src: "/skins/tomb-raider-2/mainwindow.bmp.png", w: 343, h: 351 },
  // The .wms declares 543x551, but the window is cut to mainwindow.bmp (343x351).
  main: { w: 343, h: 351 },
}
