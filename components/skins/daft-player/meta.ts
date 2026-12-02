import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "daft-player",
  // The <theme> tag is empty; the view's title="DaftPlayer" is the skin's only name.
  title: "DaftPlayer",
  // No author, copyright or credit anywhere in the archive (files dated July 2003).
  author: "Uncredited",
  year: 2003,
  // Composed from the skin's parts: the helmet with the LED mask over the visor.
  preview: { src: "/previews/daft-player.png", w: 346, h: 346 },
  main: { w: 346, h: 346 },
}
