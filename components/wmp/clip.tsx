"use client"

// WMP clippingImage (+ clippingColor): an element cut to another image's shape.
//
// - Clipped: a box (with an optional image and children) cut to a clipping image, either to the
//   importer's opaque-pixel region (a clip-path that also limits hit testing) or through the
//   image's alpha channel (a CSS mask, for clipping images without a region in the manifest).
// - useOpaqueRegion: computes an image's opaque-pixel region at run time, for images the
//   importer gave no region (only backgrounds get one).

import { useEffect, useState, type CSSProperties, type ReactNode } from "react"
import type { SkinImage, StaticImage } from "./types"

type ClippedProps = {
  x?: number
  y?: number
  z?: number
  /** Box size (default: `img`'s, else the clipping image's). */
  w?: number
  h?: number
  /** The clipping image. */
  clip: StaticImage
  /**
   * "region" (default): clip to `clip.region` (or `region`); only those pixels draw and take the
   * mouse. "alpha": mask with the clipping image's alpha channel (no hit testing of its own).
   */
  mode?: "region" | "alpha"
  /** An explicit region path, e.g. from useOpaqueRegion (overrides `clip.region`). */
  region?: string
  /** Art drawn in the box, unscaled from its top-left corner (WMP image / backgroundImage). */
  img?: SkinImage
  /** The box takes the mouse (default false; the art and children may still opt in). */
  interactive?: boolean
  visible?: boolean
  /** While hidden: unmount (default) or keep mounted with display:none (animations keep their place). */
  keepMounted?: boolean
  style?: CSSProperties
  children?: ReactNode
}

/** A box cut to a clipping image's shape (WMP clippingImage). */
export function Clipped({
  x = 0,
  y = 0,
  z,
  w,
  h,
  clip,
  mode = "region",
  region,
  img,
  interactive,
  visible = true,
  keepMounted,
  style,
  children,
}: ClippedProps) {
  if (!visible && !keepMounted) return null
  const path = region ?? clip.region
  const url = `url(${clip.src})`
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: w ?? img?.w ?? clip.w,
        height: h ?? img?.h ?? clip.h,
        display: visible ? undefined : "none",
        ...(img ? { backgroundImage: `url(${img.src})`, backgroundRepeat: "no-repeat" } : null),
        ...(mode === "alpha"
          ? { WebkitMaskImage: url, maskImage: url, WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" }
          : { clipPath: path ? `path('${path}')` : undefined }),
        pointerEvents: interactive ? "auto" : "none",
        ...style,
      }}
    >
      {children}
    </div>
  )
}

const regions = new Map<string, Promise<string>>()

function opaqueRegion(src: string): Promise<string> {
  let p = regions.get(src)
  if (!p) {
    p = new Promise((resolve) => {
      const im = new Image()
      im.onload = () => {
        const c = document.createElement("canvas")
        c.width = im.naturalWidth
        c.height = im.naturalHeight
        const g = c.getContext("2d")
        if (!g) return resolve("")
        g.drawImage(im, 0, 0)
        const { data } = g.getImageData(0, 0, c.width, c.height)
        let path = ""
        for (let y = 0; y < c.height; y++) {
          let run = -1
          for (let x = 0; x <= c.width; x++) {
            const opaque = x < c.width && data[(y * c.width + x) * 4 + 3] > 0
            if (opaque && run < 0) run = x
            if (!opaque && run >= 0) {
              path += `M${run} ${y}h${x - run}v1h${run - x}z`
              run = -1
            }
          }
        }
        resolve(path)
      }
      im.onerror = () => resolve("")
      im.src = src
    })
    regions.set(src, p)
  }
  return p
}

/** The SVG path of an image's opaque pixels (undefined until computed, or when it has none). */
export function useOpaqueRegion(img: StaticImage) {
  const [region, setRegion] = useState<{ src: string; path: string } | null>(null)
  useEffect(() => {
    let alive = true
    opaqueRegion(img.src).then((path) => alive && setRegion({ src: img.src, path }))
    return () => {
      alive = false
    }
  }, [img.src])
  return region?.src === img.src && region.path ? region.path : undefined
}
