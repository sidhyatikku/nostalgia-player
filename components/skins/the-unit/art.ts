// The Unit's images with WMP's GIF timing (kit wmpTimedImages: the importer stores 0/1 cs frames
// as 100 ms, WMP showed them for ~47 ms). Every 100 ms frame in the manifest was authored at 1 cs
// except the spinning E logo and the minimize glow (10 cs).

import { wmpTimedImages } from "@/components/wmp/gif-timing"
import { assets } from "./assets.gen"

export const I = wmpTimedImages(assets.images, ["e_link_rotate.gif", "min_h.gif"])
