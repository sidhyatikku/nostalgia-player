// Frostbite's images with WMP's GIF timing (the spinning snowflake is 7 cs a frame).

import { wmpTimedImages } from "@/components/wmp/gif-timing"
import { assets } from "./assets.gen"

export const I = wmpTimedImages(assets.images)
