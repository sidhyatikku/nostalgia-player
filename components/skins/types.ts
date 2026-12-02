import type { ComponentType } from "react"
import type { StaticImage } from "@/components/wmp/types"

/** What the stage hands every skin. */
export type SkinProps = {
  /** Desk position for the main window's top-left corner. */
  origin: { x: number; y: number }
  /** The user has interacted with the page, so intros may play sound. */
  powered: boolean
  /** Narrow screen: show one side window at a time, under the main window. */
  compact: boolean
  /** The main window's minimize / close / "Return to Full Mode" buttons. */
  windowManager: {
    minimize: () => void
    close: () => void
    /** WMP's "Return to Full Mode": here, back to the skin-select home screen. */
    openSkinChooser: () => void
  }
}

/** Per-skin carousel / chooser info (components/skins/<id>/meta.ts). */
export type SkinMeta = {
  id: string
  title: string
  author: string
  year: number
  /** Skin-chooser preview image. */
  preview: StaticImage
  /** Main window size, for centring. */
  main: { w: number; h: number }
}

export type SkinDefinition = SkinMeta & {
  component: ComponentType<SkinProps>
}
