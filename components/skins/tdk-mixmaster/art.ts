// TDK Digital MixMaster's images with WMP's GIF timing. The ring of lights and the video drawer
// were authored at 10 cs a frame (the manifest's 100 ms); everything else keeps its exact delay.

import { wmpTimedImages } from "@/components/wmp/gif-timing"
import { assets } from "./assets.gen"

export const I = wmpTimedImages(assets.images, ["ringanim.gif", "video_drawer_down.gif", "video_drawer_hoverdown.gif"])
export const M = assets.maps
export const P = assets.positions
