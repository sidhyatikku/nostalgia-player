// Shapes of the assets produced by scripts/skins/import-skin.mjs (components/skins/*/assets.gen.ts).

export type StaticImage = {
  readonly src: string
  readonly w: number
  readonly h: number
  /** SVG path of opaque pixels, for window-shape hit testing. */
  readonly region?: string
}

/** An animated GIF converted to a sprite sheet (frames in a grid, `cols` per row). */
export type AnimImage = StaticImage & {
  readonly frames: number
  readonly cols: number
  /** Per-frame delay in ms. */
  readonly delays: readonly number[]
  /** 0 = loop forever, n = play n times. */
  readonly loop: number
}

export type SkinImage = StaticImage | AnimImage

/** A buttongroup mappingImage: one clip-path region per mappingColor. */
export type HitMap = {
  readonly w: number
  readonly h: number
  readonly regions: Readonly<Record<string, string>>
}

/** A customSlider positionImage: gray level -> value. */
export type PositionMap = {
  readonly w: number
  readonly h: number
  /** Run-length-encoded bytes: 0 = not part of the slider, 1..255 = gray level. */
  readonly rle: string
  /** SVG path of the slider's active pixels. */
  readonly region: string
}

export type SkinSound = { readonly src: string; readonly durationMs: number }

export type SkinAssets = {
  readonly id: string
  readonly title: string
  readonly base: string
  readonly images: Readonly<Record<string, SkinImage>>
  readonly maps: Readonly<Record<string, HitMap>>
  readonly positions: Readonly<Record<string, PositionMap>>
  readonly sounds: Readonly<Record<string, SkinSound>>
}

export const isAnim = (img: SkinImage | null | undefined): img is AnimImage => !!img && "frames" in img
