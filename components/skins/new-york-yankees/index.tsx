"use client"

// New York Yankees XP (TheSkinsFactory, 2002), hand-ported from
// skins-src/new-york-yankees/source/yankees.wms + yankees.js.
// The template is shared with the Major League Baseball XP skin: see ballpark.tsx.

import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { BallparkSkin, type BallparkConfig } from "./ballpark"

/**
 * The 2002 team sites, sent to the Internet Archive. newyork.yankees.mlb.com was MLB.com's
 * team-subdomain scheme at the time (later yankees.com).
 */
const LINKS = {
  mlb: "https://web.archive.org/web/2002/http://www.mlb.com/",
  yankees: "https://web.archive.org/web/2002/http://newyork.yankees.mlb.com/",
}

const yankees: BallparkConfig = {
  id: assets.id,
  label: "New York Yankees player",
  images: assets.images,
  maps: assets.maps,
  positions: assets.positions,
  // <subview id="mainButtons" left="57" top="59" width="110" height="104">
  transport: {
    x: 57,
    y: 59,
    w: 110,
    h: 104,
    play: { x: 48, y: 24 },
    prev: { x: 8, y: 0 },
    stop: { x: 0, y: 39 },
    open: { x: 30, y: 67 },
    next: { x: 73, y: 67 },
  },
  visButtons: { x: 173, downY: 165, upY: 104, nextX: 79 },
  visGlareX: 37,
  logos: [
    {
      img: "mlb_logo.png",
      x: 196,
      y: 102,
      z: 5,
      tooltip: "The Official Site of Major League Baseball",
      url: LINKS.mlb,
    },
    // <!-- diamondback logo --> (sic): the template's team logo slot.
    {
      img: "yankees_logo.png",
      x: 312,
      y: 94,
      z: 6,
      tooltip: "The Official Site of the New York Yankees",
      url: LINKS.yankees,
    },
  ],
  // One introAnim layer (z50, above the window studs) for the intro and the shutter.
  shutterAnim: { y: 40, z: 50, initial: "intro_anim.gif" },
  playlistBackground: "#151F36",
  eqTips: { closed: "Open EQ Settings", opened: "Close EQ Settings" },
  // loadPrefs()'s toggleVis() and savePrefs()'s visOn are commented out in yankees.js.
  persistVis: false,
}

export default function NewYorkYankees(props: SkinProps) {
  return <BallparkSkin cfg={yankees} {...props} />
}
