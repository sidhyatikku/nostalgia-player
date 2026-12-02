import { lazy } from "react"
import type { SkinDefinition } from "./types"
import { meta as m0 } from "./half-life-2/meta"
import { meta as m1 } from "./halo-2/meta"
import { meta as m2 } from "./xbox-live/meta"
import { meta as m3 } from "./xbox-official/meta"
import { meta as m4 } from "./splinter-cell/meta"
import { meta as m5 } from "./alienware-invader/meta"
import { meta as m6 } from "./alienware-teleport/meta"
import { meta as m7 } from "./nvidia-reactor/meta"
import { meta as m8 } from "./world-of-warcraft/meta"
import { meta as m9 } from "./stalker/meta"
import { meta as m10 } from "./melvin/meta"
import { meta as m11 } from "./zen-garden/meta"
import { meta as m12 } from "./headspace/meta"
import { meta as m13 } from "./age-of-kings/meta"
import { meta as m14 } from "./cerulean/meta"
import { meta as m15 } from "./windows-classic/meta"
import { meta as m16 } from "./da-vinci/meta"
import { meta as m17 } from "./claw/meta"
import { meta as m18 } from "./aquarium/meta"
import { meta as m19 } from "./the-unit/meta"
import { meta as m20 } from "./t3-skynet/meta"
import { meta as m21 } from "./ipod-shuffle-red/meta"
import { meta as m22 } from "./toshiba-satellite/meta"
import { meta as m23 } from "./ocean/meta"
import { meta as m24 } from "./biomechanical/meta"
import { meta as m25 } from "./darkfussioon/meta"
import { meta as m26 } from "./tdk-mixmaster/meta"
import { meta as m27 } from "./alienware-superman/meta"
import { meta as m28 } from "./star-wars/meta"
import { meta as m29 } from "./secura/meta"
import { meta as m30 } from "./new-york-yankees/meta"
import { meta as m31 } from "./nfs-underground/meta"
import { meta as m32 } from "./nascar/meta"
import { meta as m33 } from "./mlb/meta"
import { meta as m34 } from "./lotr-bfme/meta"
import { meta as m35 } from "./last-samurai/meta"
import { meta as m36 } from "./frostbite/meta"
import { meta as m37 } from "./cfs3/meta"
import { meta as m38 } from "./catwoman/meta"
import { meta as m39 } from "./back-to-the-future/meta"
import { meta as m40 } from "./batman-begins/meta"
import { meta as m41 } from "./alienware-darkstar/meta"
import { meta as m42 } from "./age-of-mythology/meta"
import { meta as m43 } from "./xsn-sports/meta"
import { meta as m44 } from "./xbox-music-mixer/meta"
import { meta as m45 } from "./pioneer-avic-n3/meta"
import { meta as m46 } from "./stargate/meta"
import { meta as m47 } from "./gorillaz/meta"
import { meta as m48 } from "./plasma-steel/meta"
import { meta as m49 } from "./protozoa/meta"
import { meta as m50 } from "./daft-player/meta"
import { meta as m51 } from "./elvis/meta"
import { meta as m52 } from "./tomb-raider-2/meta"
import { meta as m53 } from "./transformers/meta"
import { meta as m54 } from "./spider-man/meta"
import { meta as m55 } from "./allumi-jam/meta"

/** Every skin in the carousel, in order. Each skin's code and assets load on demand. */
export const SKINS: SkinDefinition[] = [
  { ...m0, component: lazy(() => import("./half-life-2")) },
  { ...m1, component: lazy(() => import("./halo-2")) },
  { ...m2, component: lazy(() => import("./xbox-live")) },
  { ...m3, component: lazy(() => import("./xbox-official")) },
  { ...m4, component: lazy(() => import("./splinter-cell")) },
  { ...m5, component: lazy(() => import("./alienware-invader")) },
  { ...m6, component: lazy(() => import("./alienware-teleport")) },
  { ...m7, component: lazy(() => import("./nvidia-reactor")) },
  { ...m8, component: lazy(() => import("./world-of-warcraft")) },
  { ...m9, component: lazy(() => import("./stalker")) },
  { ...m10, component: lazy(() => import("./melvin")) },
  { ...m11, component: lazy(() => import("./zen-garden")) },
  { ...m12, component: lazy(() => import("./headspace")) },
  { ...m13, component: lazy(() => import("./age-of-kings")) },
  { ...m14, component: lazy(() => import("./cerulean")) },
  { ...m15, component: lazy(() => import("./windows-classic")) },
  { ...m16, component: lazy(() => import("./da-vinci")) },
  { ...m17, component: lazy(() => import("./claw")) },
  { ...m18, component: lazy(() => import("./aquarium")) },
  { ...m19, component: lazy(() => import("./the-unit")) },
  { ...m20, component: lazy(() => import("./t3-skynet")) },
  { ...m21, component: lazy(() => import("./ipod-shuffle-red")) },
  { ...m22, component: lazy(() => import("./toshiba-satellite")) },
  { ...m23, component: lazy(() => import("./ocean")) },
  { ...m24, component: lazy(() => import("./biomechanical")) },
  { ...m25, component: lazy(() => import("./darkfussioon")) },
  { ...m26, component: lazy(() => import("./tdk-mixmaster")) },
  { ...m27, component: lazy(() => import("./alienware-superman")) },
  { ...m28, component: lazy(() => import("./star-wars")) },
  { ...m29, component: lazy(() => import("./secura")) },
  { ...m30, component: lazy(() => import("./new-york-yankees")) },
  { ...m31, component: lazy(() => import("./nfs-underground")) },
  { ...m32, component: lazy(() => import("./nascar")) },
  { ...m33, component: lazy(() => import("./mlb")) },
  { ...m34, component: lazy(() => import("./lotr-bfme")) },
  { ...m35, component: lazy(() => import("./last-samurai")) },
  { ...m36, component: lazy(() => import("./frostbite")) },
  { ...m37, component: lazy(() => import("./cfs3")) },
  { ...m38, component: lazy(() => import("./catwoman")) },
  { ...m39, component: lazy(() => import("./back-to-the-future")) },
  { ...m40, component: lazy(() => import("./batman-begins")) },
  { ...m41, component: lazy(() => import("./alienware-darkstar")) },
  { ...m42, component: lazy(() => import("./age-of-mythology")) },
  { ...m43, component: lazy(() => import("./xsn-sports")) },
  { ...m44, component: lazy(() => import("./xbox-music-mixer")) },
  { ...m45, component: lazy(() => import("./pioneer-avic-n3")) },
  { ...m46, component: lazy(() => import("./stargate")) },
  { ...m47, component: lazy(() => import("./gorillaz")) },
  { ...m48, component: lazy(() => import("./plasma-steel")) },
  { ...m49, component: lazy(() => import("./protozoa")) },
  { ...m50, component: lazy(() => import("./daft-player")) },
  { ...m51, component: lazy(() => import("./elvis")) },
  { ...m52, component: lazy(() => import("./tomb-raider-2")) },
  { ...m53, component: lazy(() => import("./transformers")) },
  { ...m54, component: lazy(() => import("./spider-man")) },
  { ...m55, component: lazy(() => import("./allumi-jam")) },
]
