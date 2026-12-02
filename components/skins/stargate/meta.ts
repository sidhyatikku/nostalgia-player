import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "stargate",
  title: "Stargate",
  author: "Fireball",
  year: 2004,
  // Composed from the skin's parts: the gate with its event horizon (visback.bmp).
  preview: { src: "/previews/stargate.png", w: 512, h: 410 },
  main: { w: 512, h: 410 },
}
