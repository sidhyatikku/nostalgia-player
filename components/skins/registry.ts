// Every skin, in carousel order (the stage's previous / next buttons). Each entry is the skin's
// meta.ts (title, author, year, preview, main window size) plus its code, loaded on demand.
// `npm run skins:new <id>` adds new skins at the end.

import { lazy, type ComponentType } from "react"
import type { SkinDefinition, SkinMeta, SkinProps } from "./types"
import { meta as halfLife2 } from "./half-life-2/meta"
import { meta as halo2 } from "./halo-2/meta"
import { meta as xboxLive } from "./xbox-live/meta"
import { meta as xboxOfficial } from "./xbox-official/meta"
import { meta as splinterCell } from "./splinter-cell/meta"
import { meta as alienwareInvader } from "./alienware-invader/meta"
import { meta as alienwareTeleport } from "./alienware-teleport/meta"
import { meta as nvidiaReactor } from "./nvidia-reactor/meta"
import { meta as worldOfWarcraft } from "./world-of-warcraft/meta"
import { meta as stalker } from "./stalker/meta"
import { meta as melvin } from "./melvin/meta"
import { meta as zenGarden } from "./zen-garden/meta"
import { meta as headspace } from "./headspace/meta"
import { meta as ageOfKings } from "./age-of-kings/meta"
import { meta as cerulean } from "./cerulean/meta"
import { meta as windowsClassic } from "./windows-classic/meta"
import { meta as daVinci } from "./da-vinci/meta"
import { meta as claw } from "./claw/meta"
import { meta as aquarium } from "./aquarium/meta"
import { meta as theUnit } from "./the-unit/meta"
import { meta as t3Skynet } from "./t3-skynet/meta"
import { meta as ipodShuffleRed } from "./ipod-shuffle-red/meta"
import { meta as toshibaSatellite } from "./toshiba-satellite/meta"
import { meta as ocean } from "./ocean/meta"
import { meta as biomechanical } from "./biomechanical/meta"
import { meta as darkfussioon } from "./darkfussioon/meta"
import { meta as tdkMixmaster } from "./tdk-mixmaster/meta"
import { meta as alienwareSuperman } from "./alienware-superman/meta"
import { meta as starWars } from "./star-wars/meta"
import { meta as secura } from "./secura/meta"
import { meta as newYorkYankees } from "./new-york-yankees/meta"
import { meta as nfsUnderground } from "./nfs-underground/meta"
import { meta as nascar } from "./nascar/meta"
import { meta as mlb } from "./mlb/meta"
import { meta as lotrBfme } from "./lotr-bfme/meta"
import { meta as lastSamurai } from "./last-samurai/meta"
import { meta as frostbite } from "./frostbite/meta"
import { meta as cfs3 } from "./cfs3/meta"
import { meta as catwoman } from "./catwoman/meta"
import { meta as backToTheFuture } from "./back-to-the-future/meta"
import { meta as batmanBegins } from "./batman-begins/meta"
import { meta as alienwareDarkstar } from "./alienware-darkstar/meta"
import { meta as ageOfMythology } from "./age-of-mythology/meta"
import { meta as xsnSports } from "./xsn-sports/meta"
import { meta as xboxMusicMixer } from "./xbox-music-mixer/meta"
import { meta as pioneerAvicN3 } from "./pioneer-avic-n3/meta"
import { meta as stargate } from "./stargate/meta"
import { meta as gorillaz } from "./gorillaz/meta"
import { meta as plasmaSteel } from "./plasma-steel/meta"
import { meta as protozoa } from "./protozoa/meta"
import { meta as daftPlayer } from "./daft-player/meta"
import { meta as elvis } from "./elvis/meta"
import { meta as tombRaider2 } from "./tomb-raider-2/meta"
import { meta as transformers } from "./transformers/meta"
import { meta as spiderMan } from "./spider-man/meta"
import { meta as allumiJam } from "./allumi-jam/meta"
import { meta as robbie } from "./robbie/meta"
import { meta as mainStreet } from "./main-street/meta"
import { meta as utomjording } from "./utomjording/meta"
import { meta as wallE } from "./wall-e/meta"

const skin = (meta: SkinMeta, load: () => Promise<{ default: ComponentType<SkinProps> }>): SkinDefinition => ({
  ...meta,
  component: lazy(load),
})

export const SKINS: SkinDefinition[] = [
  skin(halfLife2, () => import("./half-life-2")),
  skin(halo2, () => import("./halo-2")),
  skin(xboxLive, () => import("./xbox-live")),
  skin(xboxOfficial, () => import("./xbox-official")),
  skin(splinterCell, () => import("./splinter-cell")),
  skin(alienwareInvader, () => import("./alienware-invader")),
  skin(alienwareTeleport, () => import("./alienware-teleport")),
  skin(nvidiaReactor, () => import("./nvidia-reactor")),
  skin(worldOfWarcraft, () => import("./world-of-warcraft")),
  skin(stalker, () => import("./stalker")),
  skin(melvin, () => import("./melvin")),
  skin(zenGarden, () => import("./zen-garden")),
  skin(headspace, () => import("./headspace")),
  skin(ageOfKings, () => import("./age-of-kings")),
  skin(cerulean, () => import("./cerulean")),
  skin(windowsClassic, () => import("./windows-classic")),
  skin(daVinci, () => import("./da-vinci")),
  skin(claw, () => import("./claw")),
  skin(aquarium, () => import("./aquarium")),
  skin(theUnit, () => import("./the-unit")),
  skin(t3Skynet, () => import("./t3-skynet")),
  skin(ipodShuffleRed, () => import("./ipod-shuffle-red")),
  skin(toshibaSatellite, () => import("./toshiba-satellite")),
  skin(ocean, () => import("./ocean")),
  skin(biomechanical, () => import("./biomechanical")),
  skin(darkfussioon, () => import("./darkfussioon")),
  skin(tdkMixmaster, () => import("./tdk-mixmaster")),
  skin(alienwareSuperman, () => import("./alienware-superman")),
  skin(starWars, () => import("./star-wars")),
  skin(secura, () => import("./secura")),
  skin(newYorkYankees, () => import("./new-york-yankees")),
  skin(nfsUnderground, () => import("./nfs-underground")),
  skin(nascar, () => import("./nascar")),
  skin(mlb, () => import("./mlb")),
  skin(lotrBfme, () => import("./lotr-bfme")),
  skin(lastSamurai, () => import("./last-samurai")),
  skin(frostbite, () => import("./frostbite")),
  skin(cfs3, () => import("./cfs3")),
  skin(catwoman, () => import("./catwoman")),
  skin(backToTheFuture, () => import("./back-to-the-future")),
  skin(batmanBegins, () => import("./batman-begins")),
  skin(alienwareDarkstar, () => import("./alienware-darkstar")),
  skin(ageOfMythology, () => import("./age-of-mythology")),
  skin(xsnSports, () => import("./xsn-sports")),
  skin(xboxMusicMixer, () => import("./xbox-music-mixer")),
  skin(pioneerAvicN3, () => import("./pioneer-avic-n3")),
  skin(stargate, () => import("./stargate")),
  skin(gorillaz, () => import("./gorillaz")),
  skin(plasmaSteel, () => import("./plasma-steel")),
  skin(protozoa, () => import("./protozoa")),
  skin(daftPlayer, () => import("./daft-player")),
  skin(elvis, () => import("./elvis")),
  skin(tombRaider2, () => import("./tomb-raider-2")),
  skin(transformers, () => import("./transformers")),
  skin(spiderMan, () => import("./spider-man")),
  skin(allumiJam, () => import("./allumi-jam")),
  skin(robbie, () => import("./robbie")),
  skin(mainStreet, () => import("./main-street")),
  skin(utomjording, () => import("./utomjording")),
  skin(wallE, () => import("./wall-e")),
]
