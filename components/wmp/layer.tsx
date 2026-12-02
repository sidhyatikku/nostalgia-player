"use client"

import type { CSSProperties, ReactNode } from "react"
import { Picture } from "./picture"
import type { SkinImage } from "./types"

export type LayerProps = {
  x?: number
  y?: number
  z?: number
  w?: number
  h?: number
  /** WMP backgroundImage. */
  img?: SkinImage | null
  tiled?: boolean
  visible?: boolean
  /** 0..1 (WMP alphaBlend is 0..255). */
  opacity?: number
  /** Animate opacity changes over this many ms (WMP alphaBlendTo). */
  fadeMs?: number
  /** Animate position changes over this many ms (WMP moveTo, linear). */
  moveMs?: number
  /** WMP passThrough: the background ignores the mouse. */
  passThrough?: boolean
  /** Transparent background pixels let clicks through (window shape). */
  shaped?: boolean
  onEndFade?: () => void
  onEndMove?: () => void
  /** Animated background finished (non-looping GIF). */
  onImageEnd?: () => void
  title?: string
  children?: ReactNode
  style?: CSSProperties
}

/**
 * A WMP subview: an absolutely positioned box with an optional background image.
 * The box itself never takes the mouse; its background does (unless passThrough), and
 * interactive children opt in on their own. That mirrors WMP, where only painted pixels
 * and controls are hit-testable.
 */
export function Layer({
  x = 0,
  y = 0,
  z,
  w,
  h,
  img,
  tiled,
  visible = true,
  opacity,
  fadeMs,
  moveMs,
  passThrough,
  shaped,
  onEndFade,
  onEndMove,
  onImageEnd,
  title,
  children,
  style,
}: LayerProps) {
  const transitions = [
    fadeMs ? `opacity ${fadeMs}ms linear` : null,
    moveMs ? `left ${moveMs}ms linear, top ${moveMs}ms linear` : null,
  ]
    .filter(Boolean)
    .join(", ")
  return (
    <div
      title={title}
      onTransitionEnd={(e) => {
        if (e.target !== e.currentTarget) return
        if (e.propertyName === "opacity") onEndFade?.()
        if (e.propertyName === "top" || e.propertyName === "left") onEndMove?.()
      }}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: w ?? img?.w,
        height: h ?? img?.h,
        display: visible ? undefined : "none",
        opacity,
        transition: transitions || undefined,
        pointerEvents: "none",
        ...style,
      }}
    >
      {img && (
        <Picture
          img={img}
          tiled={tiled}
          width={tiled ? w : undefined}
          height={tiled ? h : undefined}
          shaped={shaped}
          onEnd={onImageEnd}
          style={{ position: "absolute", left: 0, top: 0, pointerEvents: passThrough ? "none" : "auto" }}
        />
      )}
      {children}
    </div>
  )
}

/** The eight pieces of a corner-and-tile window frame. */
export type FramePieces = {
  topLeft: SkinImage
  top: SkinImage
  topRight: SkinImage
  left: SkinImage
  right: SkinImage
  bottomLeft: SkinImage
  bottom: SkinImage
  bottomRight: SkinImage
}

/**
 * A resizable window frame: corners at their own size (zIndex 5), edge tiles repeated between
 * them (zIndex 4). Corners may differ in size; each edge runs exactly between its two corners.
 * `shaped` (default true): the corners' transparent pixels let clicks through.
 */
export function CornerFrame({ w, h, p, shaped = true }: { w: number; h: number; p: FramePieces; shaped?: boolean }) {
  const { topLeft: tl, topRight: tr, bottomLeft: bl, bottomRight: br } = p
  return (
    <>
      <Layer z={5} img={tl} shaped={shaped} />
      <Layer y={tl.h} z={4} w={p.left.w} h={h - tl.h - bl.h} img={p.left} tiled />
      <Layer y={h - bl.h} z={5} img={bl} shaped={shaped} />
      <Layer x={bl.w} y={h - p.bottom.h} z={4} w={w - bl.w - br.w} h={p.bottom.h} img={p.bottom} tiled />
      <Layer x={w - br.w} y={h - br.h} z={5} img={br} shaped={shaped} />
      <Layer x={w - p.right.w} y={tr.h} z={4} w={p.right.w} h={h - tr.h - br.h} img={p.right} tiled />
      <Layer x={w - tr.w} z={5} img={tr} shaped={shaped} />
      <Layer x={tl.w} z={4} w={w - tl.w - tr.w} h={p.top.h} img={p.top} tiled />
    </>
  )
}
