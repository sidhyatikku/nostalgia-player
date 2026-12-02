"use client"

// Placeholder until the hand-port lands: shows the skin's preview as a draggable window.
import { SkinPlaceholder } from "../placeholder"
import type { SkinProps } from "../types"
import { meta } from "./meta"

export default function Skin(props: SkinProps) {
  return <SkinPlaceholder meta={meta} {...props} />
}
