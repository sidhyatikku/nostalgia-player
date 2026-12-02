import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "cerulean",
  title: "Cerulean",
  author: "Microsoft",
  year: 2000,
  // Composed from the skin's parts: screen raised, the brass mechanical eye in the monocle.
  preview: { src: "/previews/cerulean.png", w: 237, h: 412 },
  main: { w: 237, h: 412 },
}
