// Every skin: its metadata from catalog.ts plus its code, loaded on demand (only the skin on
// screen, and the neighbours prefetched after it, are downloaded). Client code only: server pages
// import catalog.ts instead. `npm run skins:new <id>` adds new skins at the end.

import { lazy, type ComponentType } from "react"
import { CATALOG } from "./catalog"
import type { SkinDefinition, SkinProps } from "./types"

type Loader = () => Promise<{ default: ComponentType<SkinProps> }>

const LOADERS: Record<string, Loader> = {
  "half-life-2": () => import("./half-life-2"),
  "halo-2": () => import("./halo-2"),
  "xbox-live": () => import("./xbox-live"),
  "xbox-official": () => import("./xbox-official"),
  "splinter-cell": () => import("./splinter-cell"),
  "alienware-invader": () => import("./alienware-invader"),
  "alienware-teleport": () => import("./alienware-teleport"),
  "nvidia-reactor": () => import("./nvidia-reactor"),
  "world-of-warcraft": () => import("./world-of-warcraft"),
  "stalker": () => import("./stalker"),
  "melvin": () => import("./melvin"),
  "zen-garden": () => import("./zen-garden"),
  "headspace": () => import("./headspace"),
  "age-of-kings": () => import("./age-of-kings"),
  "cerulean": () => import("./cerulean"),
  "windows-classic": () => import("./windows-classic"),
  "da-vinci": () => import("./da-vinci"),
  "claw": () => import("./claw"),
  "aquarium": () => import("./aquarium"),
  "the-unit": () => import("./the-unit"),
  "t3-skynet": () => import("./t3-skynet"),
  "ipod-shuffle-red": () => import("./ipod-shuffle-red"),
  "toshiba-satellite": () => import("./toshiba-satellite"),
  "ocean": () => import("./ocean"),
  "biomechanical": () => import("./biomechanical"),
  "darkfussioon": () => import("./darkfussioon"),
  "tdk-mixmaster": () => import("./tdk-mixmaster"),
  "alienware-superman": () => import("./alienware-superman"),
  "star-wars": () => import("./star-wars"),
  "secura": () => import("./secura"),
  "new-york-yankees": () => import("./new-york-yankees"),
  "nfs-underground": () => import("./nfs-underground"),
  "nascar": () => import("./nascar"),
  "mlb": () => import("./mlb"),
  "lotr-bfme": () => import("./lotr-bfme"),
  "last-samurai": () => import("./last-samurai"),
  "frostbite": () => import("./frostbite"),
  "cfs3": () => import("./cfs3"),
  "catwoman": () => import("./catwoman"),
  "back-to-the-future": () => import("./back-to-the-future"),
  "batman-begins": () => import("./batman-begins"),
  "alienware-darkstar": () => import("./alienware-darkstar"),
  "age-of-mythology": () => import("./age-of-mythology"),
  "xsn-sports": () => import("./xsn-sports"),
  "xbox-music-mixer": () => import("./xbox-music-mixer"),
  "pioneer-avic-n3": () => import("./pioneer-avic-n3"),
  "stargate": () => import("./stargate"),
  "gorillaz": () => import("./gorillaz"),
  "plasma-steel": () => import("./plasma-steel"),
  "protozoa": () => import("./protozoa"),
  "daft-player": () => import("./daft-player"),
  "elvis": () => import("./elvis"),
  "tomb-raider-2": () => import("./tomb-raider-2"),
  "transformers": () => import("./transformers"),
  "spider-man": () => import("./spider-man"),
  "allumi-jam": () => import("./allumi-jam"),
  "robbie": () => import("./robbie"),
  "main-street": () => import("./main-street"),
  "utomjording": () => import("./utomjording"),
  "wall-e": () => import("./wall-e"),
}

export const SKINS: SkinDefinition[] = CATALOG.map((meta) => ({ ...meta, component: lazy(LOADERS[meta.id]) }))

const requested = new Set<string>()

/** Starts downloading a skin's code ahead of time (a neighbour about to be opened). */
export function preloadSkinCode(id: string) {
  if (requested.has(id) || !LOADERS[id]) return
  requested.add(id)
  LOADERS[id]().catch(() => requested.delete(id))
}
