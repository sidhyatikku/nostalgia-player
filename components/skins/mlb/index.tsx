"use client"

// Major League Baseball XP (TheSkinsFactory, 2002), hand-ported from skins-src/mlb/source/mlb.wms
// + mlb.js. It is the New York Yankees XP template with different art, so it runs on the shared
// implementation in ../new-york-yankees/ballpark.tsx; this file holds MLB's assets and the
// differences found by diffing the two skins' sources.

import type { SkinProps } from "../types"
import { BallparkSkin, type BallparkConfig } from "../new-york-yankees/ballpark"
import { assets } from "./assets.gen"

const mlb: BallparkConfig = {
  id: assets.id,
  label: "Major League Baseball player",
  images: assets.images,
  maps: assets.maps,
  positions: assets.positions,
  // <subview id="mainButtons" left="48" top="54" width="90" height="116">: the buttons follow
  // the blue lobe's curve instead of the Yankees' diamond.
  transport: {
    x: 48,
    y: 54,
    w: 90,
    h: 116,
    play: { x: 43, y: 38 },
    prev: { x: 31, y: 0 },
    stop: { x: 0, y: 25 },
    open: { x: 12, y: 66 },
    next: { x: 53, y: 79 },
  },
  // visEnabled() only raises the switchers to 130, so they peek out from under the bezel.
  visButtons: { x: 183, downY: 165, upY: 130, nextX: 75 },
  visGlareX: 36,
  logos: [
    {
      img: "mlb_text.png",
      x: 278,
      y: 110,
      z: 5,
      tooltip: "The Official Site of Major League Baseball",
      url: "https://web.archive.org/web/2002/http://www.mlb.com/",
    },
  ],
  // "quick hack to make sure the animations are properly aligned...": the intro plays on its
  // own layer 1 px lower (introAnimTop), while introAnim, the shutter, starts by playing
  // reverse_anim_back.gif unseen underneath it. Both sit under the window studs (z40).
  shutterAnim: { y: 40, z: 35, initial: "reverse_anim_back.gif" },
  introTop: { y: 41, z: 36 },
  playlistBackground: "#003fac",
  eqTips: { closed: "EQ Settings", opened: "EQ Settings" },
  // loadPrefs() restores visOn (inverted, then toggleVis()); savePrefs() saves it.
  persistVis: true,
}

export default function MajorLeagueBaseball(props: SkinProps) {
  return <BallparkSkin cfg={mlb} {...props} />
}
