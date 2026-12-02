"use client"

// Stand-in for a skin whose hand-port hasn't landed yet: its preview art in a draggable window.

import { SkinWindow } from "@/components/wmp/window"
import type { SkinMeta, SkinProps } from "./types"

export function SkinPlaceholder({ meta, origin }: SkinProps & { meta: SkinMeta }) {
  const { preview } = meta
  return (
    <SkinWindow
      x={origin.x + (meta.main.w - preview.w) / 2}
      y={origin.y + (meta.main.h - preview.h) / 2}
      w={preview.w}
      h={preview.h + 24}
      label={meta.title}
    >
      {() => (
        <div style={{ position: "relative", width: preview.w, height: preview.h + 24 }}>
          <div
            style={{
              width: preview.w,
              height: preview.h,
              backgroundImage: `url(${preview.src})`,
              pointerEvents: "auto",
              opacity: 0.85,
            }}
          />
          <p style={{ margin: "6px 0 0", textAlign: "center", fontSize: 11, color: "rgba(255,255,255,0.6)" }}>
            {meta.title}: port in progress
          </p>
        </div>
      )}
    </SkinWindow>
  )
}
