"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { isAnim, type AnimImage, type SkinImage, type StaticImage } from "./types"

const TRANSPARENT = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"

/** A fully transparent stand-in image of the given size (an element that must have an image but draws nothing). */
export const blankImage = (w: number, h: number): StaticImage => ({ src: TRANSPARENT, w, h })

type PictureProps = {
  img: SkinImage | null | undefined
  /** Animations only: set false to freeze. Remount (change `key`) to restart. */
  playing?: boolean
  /** Animations only: fires when a non-looping animation finishes (it holds its last frame). */
  onEnd?: () => void
  /** Repeat the image to fill width/height (WMP backgroundTiled). */
  tiled?: boolean
  width?: number
  height?: number
  /** Use the image's own opaque region as clip-path (window-shape hit testing). */
  shaped?: boolean
  style?: CSSProperties
  className?: string
}

/** Draws a skin image: a static bitmap, or a sprite-sheet animation converted from a GIF. */
export function Picture({ img, playing = true, onEnd, tiled, width, height, shaped, style, className }: PictureProps) {
  if (!img) return null
  if (isAnim(img)) return <Anim key={img.src} img={img} playing={playing} onEnd={onEnd} style={style} className={className} />
  return (
    <div
      className={className}
      style={{
        width: width ?? img.w,
        height: height ?? img.h,
        backgroundImage: `url(${img.src})`,
        backgroundRepeat: tiled ? "repeat" : "no-repeat",
        clipPath: shaped && img.region ? `path('${img.region}')` : undefined,
        ...style,
      }}
    />
  )
}

function Anim({
  img,
  playing,
  onEnd,
  style,
  className,
}: {
  img: AnimImage
  playing: boolean
  onEnd?: () => void
  style?: CSSProperties
  className?: string
}) {
  const [frame, setFrame] = useState(0)
  const onEndRef = useRef(onEnd)
  useEffect(() => {
    onEndRef.current = onEnd
  })

  useEffect(() => {
    if (!playing) return
    let f = 0
    let plays = 0
    let timer = 0
    const step = () => {
      timer = window.setTimeout(() => {
        f++
        if (f >= img.frames) {
          plays++
          if (img.loop !== 0 && plays >= img.loop) {
            onEndRef.current?.()
            return
          }
          f = 0
        }
        setFrame(f)
        step()
      }, img.delays[f] ?? 100)
    }
    step()
    return () => window.clearTimeout(timer)
  }, [img, playing])

  const shown = Math.min(frame, img.frames - 1)
  const col = shown % img.cols
  const row = Math.floor(shown / img.cols)
  return (
    <div
      className={className}
      style={{
        width: img.w,
        height: img.h,
        backgroundImage: `url(${img.src})`,
        backgroundPosition: `${-col * img.w}px ${-row * img.h}px`,
        backgroundRepeat: "no-repeat",
        ...style,
      }}
    />
  )
}

/** Preloads every image of a skin so state changes never flash an unloaded bitmap. */
export function useImagesReady(images: Readonly<Record<string, SkinImage>>, skip?: (name: string) => boolean) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    const srcs = Object.entries(images)
      .filter(([name]) => !skip?.(name))
      .map(([, i]) => i.src)
    Promise.all(
      srcs.map(
        (src) =>
          new Promise<void>((resolve) => {
            // A failed image is tried once more (the host sometimes fails a request under load);
            // a second failure counts as done, so the skin still appears.
            const load = (retry: boolean) => {
              const im = new Image()
              im.onload = () => resolve()
              im.onerror = () => (retry ? window.setTimeout(() => load(false), 700) : resolve())
              im.src = src
            }
            load(true)
          }),
      ),
    ).then(() => alive && setReady(true))
    return () => {
      alive = false
    }
    // Images are module constants.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images])
  return ready
}
