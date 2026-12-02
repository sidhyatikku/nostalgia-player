// Every skin's metadata (title, author, year, preview, main window size), in carousel order (the
// stage's previous / next buttons), without its code. Server-rendered pages (the home page's skin
// links, sitemap.xml, llms.txt) import this, never registry.ts: a server import of the skins'
// lazily loaded code would make every skin's code part of the first page load.
// `npm run skins:new <id>` adds new skins at the end (here and in registry.ts).

import type { SkinMeta } from "./types"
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

export const CATALOG: SkinMeta[] = [
  halfLife2,
  halo2,
  xboxLive,
  xboxOfficial,
  splinterCell,
  alienwareInvader,
  alienwareTeleport,
  nvidiaReactor,
  worldOfWarcraft,
  stalker,
  melvin,
  zenGarden,
  headspace,
  ageOfKings,
  cerulean,
  windowsClassic,
  daVinci,
  claw,
  aquarium,
  theUnit,
  t3Skynet,
  ipodShuffleRed,
  toshibaSatellite,
  ocean,
  biomechanical,
  darkfussioon,
  tdkMixmaster,
  alienwareSuperman,
  starWars,
  secura,
  newYorkYankees,
  nfsUnderground,
  nascar,
  mlb,
  lotrBfme,
  lastSamurai,
  frostbite,
  cfs3,
  catwoman,
  backToTheFuture,
  batmanBegins,
  alienwareDarkstar,
  ageOfMythology,
  xsnSports,
  xboxMusicMixer,
  pioneerAvicN3,
  stargate,
  gorillaz,
  plasmaSteel,
  protozoa,
  daftPlayer,
  elvis,
  tombRaider2,
  transformers,
  spiderMan,
  allumiJam,
  robbie,
  mainStreet,
  utomjording,
  wallE,
]
