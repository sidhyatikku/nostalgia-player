// Skins known to the import pipeline (scripts/skins/import-skin.mjs, then new-skin.mjs to
// scaffold a port; see docs/porting-a-skin.md).
//
//   wmz        path to the original skin archive, relative to the repo root
//   title      display name
//   key        default transparency key color (hex, no #); defaults to ff00ff
//   extraKeys  optional { "file.png": ["rrggbb"] } extra key colors for specific images
//   shapes     optional extra images whose opaque pixels form a click-through window shape
//   lossy      optional { pattern: "regex", quality } images to ship as lossy WebP (heavy frame sequences)
const skins = {
  "half-life-2": { wmz: "skins-src/half-life-2.wmz", title: "Half-Life 2" },
  "halo-2": { wmz: "skins-src/halo-2.wmz", title: "Halo 2" },
  "xbox-live": { wmz: "skins-src/xbox-live.wmz", title: "Xbox: Live Remix" },
  "xbox-official": {
    wmz: "skins-src/xbox-official.wmz",
    title: "Xbox",
    // The transport strips' bottom-right corner is #FF22FF matte. It lies outside main.png's
    // shape, and WMP 7 cut the window to that shape, so it never showed.
    extraKeys: { "up.gif": ["ff22ff"], "hover.gif": ["ff22ff"], "down.gif": ["ff22ff"] },
  },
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
    // Every view keys pure red (transparencyColor="#ff0000"), including the backgrounds and
    // frame sequences the script assigns at run time, which the importer can't see.
    key: "ff0000",
    lossy: { pattern: "^(dark|equalizadorback)/", quality: 90 },
    // Window shapes at rest, set by script: the open player, the closed pod (controls hidden)
    // and the equalizer once its intro has finished.
    shapes: ["main_back.png", "dark/fussioon_183.png", "equalizador_frente_1.png"],
  },
  "tdk-mixmaster": {
    wmz: "skins-src/tdk-mixmaster.wmz",
    title: "TDK Digital MixMaster",
    // These are clipped by white-keyed masks in WMP; the port draws them unclipped, so key
    // the white surround out of the art itself (what the port was verified against).
    extraKeys: {
      "ringanim.gif": ["ffffff"],
      "main_shuffle_hover.gif": ["ffffff"],
      "main_shuffle_disabled.gif": ["ffffff"],
      "main_repeat_hover.gif": ["ffffff"],
    },
  },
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
  cfs3: {
    wmz: "skins-src/cfs3.wmz",
    title: "Combat Flight Simulator 3",
    // clippingImage masks (white = cut): the round screen for the pin-ups and the inner dial
    // for the playback animation and the visualization.
    shapes: ["main_screen_mask.png", "main_vismask.png"],
  },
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
  "age-of-mythology": {
    wmz: "skins-src/age-of-mythology.wmz",
    title: "Age of Mythology",
    // The closed marble disc blocks clicks on the controls under it (set at run time).
    shapes: ["open_shutter_full.gif"],
  },
  "xsn-sports": { wmz: "skins-src/xsn-sports.wmz", title: "XSN Sports" },
  "xbox-music-mixer": { wmz: "skins-src/xbox-music-mixer.wmz", title: "Xbox Music Mixer" },
  "pioneer-avic-n3": { wmz: "skins-src/pioneer-avic-n3.wmz", title: "Pioneer AVIC-N3" },
  stargate: { wmz: "skins-src/stargate.wmz", title: "Stargate" },
  gorillaz: { wmz: "skins-src/gorillaz.wmz", title: "Gorillaz" },
  "plasma-steel": { wmz: "skins-src/plasma-steel.wmz", title: "Plasma Steel" },
  protozoa: { wmz: "skins-src/protozoa.wmz", title: "Protozoa" },
  "daft-player": { wmz: "skins-src/daft-player.wmz", title: "Daft Player" },
  elvis: {
    wmz: "skins-src/elvis.wmz",
    title: "Elvis",
    // The body, tray and volume-tray masks use transparencyColor="white" (a named colour the
    // importer doesn't parse); they are the window shape of their subviews.
    extraKeys: {
      "elvis_body_mask.gif": ["ffffff"],
      "elvis_tray_mask.gif": ["ffffff"],
      "elvis_volume_mask.gif": ["ffffff"],
    },
    shapes: ["elvis_body_mask.gif", "elvis_tray_mask.gif", "elvis_volume_mask.gif"],
  },
  "tomb-raider-2": { wmz: "skins-src/tomb-raider-2.wmz", title: "Tomb Raider" },
  transformers: { wmz: "skins-src/transformers.wmz", title: "Transformers" },
  "spider-man": { wmz: "skins-src/spider-man.wmz", title: "Spider-Man" },
  "allumi-jam": { wmz: "skins-src/allumi-jam.wmz", title: "Allumi-Jam" },
  "main-street": { wmz: "skins-src/main-street.wmz", title: "Main Street" },
  robbie: {
    wmz: "skins-src/robbie.wmz",
    title: "Robbie",
    // The volume slider on the left ear keys #FF00FF, but its art's matte is the ear subview's
    // #FF0000: it lies outside the ear, where WMP cut the window away, so it never showed.
    extraKeys: { "vol_empty.bmp": ["ff0000"], "vol_full.bmp": ["ff0000"], "vol_over.bmp": ["ff0000"] },
  },
  utomjording: { wmz: "skins-src/utomjording.wmz", title: "Utomjording" },
  "wall-e": { wmz: "skins-src/wall-e.wmz", title: "WALL-E" },
};

export default skins;
