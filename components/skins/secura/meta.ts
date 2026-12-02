import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "secura",
  title: "Secura",
  author: "Henrik Löwenadler (TheSkinsFactory) for E-monee.com",
  year: 2001,
  // The archive has no preview.png: the face composed from its parts (public/previews/secura.png).
  preview: { src: "/previews/secura.png", w: 420, h: 420 },
  main: { w: 420, h: 420 },
}
