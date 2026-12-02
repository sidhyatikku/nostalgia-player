// Skins known to the import pipeline (scripts/skins/import-skin.mjs).
//
//   wmz        path to the original skin archive, relative to the repo root
//   title      display name
//   key        default transparency key color (hex, no #); defaults to ff00ff
//   extraKeys  optional { "file.png": ["rrggbb"] } extra key colors for specific images
//   shapes     optional extra images whose opaque pixels form a click-through window shape
//   lossy      optional { pattern: "regex", quality } images to ship as lossy WebP (heavy frame sequences)
export default {
  "half-life-2": { wmz: "skins-src/half-life-2.wmz", title: "Half-Life 2" },
  "halo-2": { wmz: "skins-src/halo-2.wmz", title: "Halo 2" },
  "xbox-live": { wmz: "skins-src/xbox-live.wmz", title: "Xbox: Live Remix" },
  "xbox-official": { wmz: "skins-src/xbox-official.wmz", title: "Xbox" },
  "splinter-cell": { wmz: "skins-src/splinter-cell.wmz", title: "Splinter Cell" },
  "alienware-invader": {
    wmz: "skins-src/alienware-invader.wmz",
    title: "Alienware Invader",
    // 568 full-colour intro frames: ~67 MB as PNG, ~8 MB as WebP q90.
    lossy: { pattern: "^png24/", quality: 90 },
    // Set at run time by script, so the importer can't see them: the open pod and the
    // closed-shutter frame are the window shape in their static states.
    shapes: ["main_back.png", "png24/intro_anim_f486.png"],
  },
  "alienware-teleport": { wmz: "skins-src/alienware-teleport.wmz", title: "Alienware Teleport" },
  "nvidia-reactor": { wmz: "skins-src/nvidia-reactor.wmz", title: "NVIDIA Reactor" },
  "world-of-warcraft": { wmz: "skins-src/world-of-warcraft.wmz", title: "World of Warcraft" },
  stalker: { wmz: "skins-src/stalker.wmz", title: "S.T.A.L.K.E.R." },
  melvin: {
    wmz: "skins-src/melvin.wmz",
    title: "Melvin",
    // The bow-tie strap sliders take clicks only on their yellow strap (clippingImage).
    shapes: ["track.gif", "track2.gif"],
  },
  "zen-garden": { wmz: "skins-src/zen-garden.wmz", title: "Zen Garden" },
  headspace: { wmz: "skins-src/headspace.wmz", title: "Headspace" },
  "age-of-kings": { wmz: "skins-src/age-of-kings.wmz", title: "Age of Kings" },
  cerulean: { wmz: "skins-src/cerulean.wmz", title: "Cerulean" },
  "windows-classic": { wmz: "skins-src/windows-classic.wmz", title: "Windows Classic" },
  "da-vinci": { wmz: "skins-src/da-vinci.wmz", title: "Plus! da Vinci" },
  claw: { wmz: "skins-src/claw.wmz", title: "Claw" },
  aquarium: { wmz: "skins-src/aquarium.wmz", title: "Plus! Aquarium" },
  "the-unit": { wmz: "skins-src/the-unit.wmz", title: "The Unit" },
  "t3-skynet": { wmz: "skins-src/t3-skynet.wmz", title: "T3: Skynet Media Player" },
  "ipod-shuffle-red": { wmz: "skins-src/ipod-shuffle-red.wmz", title: "iPod Shuffle Red" },
  "toshiba-satellite": { wmz: "skins-src/toshiba-satellite.wmz", title: "Toshiba Satellite" },
  ocean: { wmz: "skins-src/ocean.wmz", title: "Ocean" },
  biomechanical: { wmz: "skins-src/biomechanical.wmz", title: "Biomechanical" },
  darkfussioon: {
    wmz: "skins-src/darkfussioon.wmz",
    title: "DaRkFuSsIoOn",
    lossy: { pattern: "^(dark|equalizadorback)/", quality: 90 },
  },
  "tdk-mixmaster": { wmz: "skins-src/tdk-mixmaster.wmz", title: "TDK Digital MixMaster" },
  "alienware-superman": { wmz: "skins-src/alienware-superman.wmz", title: "Alienware Area-51 Superman Edition" },
  "star-wars": { wmz: "skins-src/star-wars.wmz", title: "Star Wars" },
  secura: { wmz: "skins-src/secura.wmz", title: "Secura" },
  "new-york-yankees": { wmz: "skins-src/new-york-yankees.wmz", title: "New York Yankees" },
  "nfs-underground": { wmz: "skins-src/nfs-underground.wmz", title: "Need for Speed Underground" },
  nascar: { wmz: "skins-src/nascar.wmz", title: "NASCAR" },
  mlb: { wmz: "skins-src/mlb.wmz", title: "Major League Baseball" },
  "lotr-bfme": { wmz: "skins-src/lotr-bfme.wmz", title: "The Lord of the Rings: The Battle for Middle-earth" },
  "last-samurai": { wmz: "skins-src/last-samurai.wmz", title: "The Last Samurai" },
  frostbite: { wmz: "skins-src/frostbite.wmz", title: "Frostbite" },
  cfs3: { wmz: "skins-src/cfs3.wmz", title: "Combat Flight Simulator 3" },
  catwoman: { wmz: "skins-src/catwoman.wmz", title: "Catwoman" },
  "back-to-the-future": { wmz: "skins-src/back-to-the-future.wmz", title: "Back to the Future Trilogy" },
  "batman-begins": {
    wmz: "skins-src/batman-begins.wmz",
    title: "Batman Begins",
    // main_back.png is assigned by script (mainBack starts with backgroundImage=""), so it's
    // not detected as a window shape; the intro, shutter and radar frames are heavy sequences.
    shapes: ["main_back.png"],
    lossy: { pattern: "^(png8|shutter|runtime)/", quality: 90 },
  },
  "alienware-darkstar": {
    wmz: "skins-src/alienware-darkstar.wmz",
    title: "Alienware Darkstar",
    lossy: { pattern: "^shutter_f\\d+\\.png$", quality: 90 },
  },
  "age-of-mythology": { wmz: "skins-src/age-of-mythology.wmz", title: "Age of Mythology" },
  "xsn-sports": { wmz: "skins-src/xsn-sports.wmz", title: "XSN Sports" },
  "xbox-music-mixer": { wmz: "skins-src/xbox-music-mixer.wmz", title: "Xbox Music Mixer" },
  "pioneer-avic-n3": { wmz: "skins-src/pioneer-avic-n3.wmz", title: "Pioneer AVIC-N3" },
  stargate: { wmz: "skins-src/stargate.wmz", title: "Stargate" },
  gorillaz: { wmz: "skins-src/gorillaz.wmz", title: "Gorillaz" },
  "plasma-steel": { wmz: "skins-src/plasma-steel.wmz", title: "Plasma Steel" },
  protozoa: { wmz: "skins-src/protozoa.wmz", title: "Protozoa" },
  "daft-player": { wmz: "skins-src/daft-player.wmz", title: "Daft Player" },
  elvis: { wmz: "skins-src/elvis.wmz", title: "Elvis" },
  "tomb-raider-2": { wmz: "skins-src/tomb-raider-2.wmz", title: "Tomb Raider" },
  transformers: { wmz: "skins-src/transformers.wmz", title: "Transformers" },
  "spider-man": { wmz: "skins-src/spider-man.wmz", title: "Spider-Man" },
  "allumi-jam": { wmz: "skins-src/allumi-jam.wmz", title: "Allumi-Jam" },
};
