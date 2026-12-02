# mlb — "Major League Baseball XP" WMP skin (TheSkinsFactory, 2002)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to `skins-src/mlb/source/mlb.wms` (632 lines) and `mlb.js` (450 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

**Sister skin of `new-york-yankees`.** The two are the same template: `diff yankees.wms mlb.wms` and `diff yankees.js mlb.js` show only the differences listed in §1 below (the MLB `.wms` is also re-indented one attribute per line). Everything else (views, look of the frame, states, animations, controls, quirks) is as described in `docs/skin-specs/new-york-yankees.md`, which this spec extends. The port is one shared implementation, `components/skins/new-york-yankees/ballpark.tsx`; `components/skins/mlb/index.tsx` passes it the MLB assets and the differences below.

No sounds, no cursors, no preview image.

---

## 1. Differences from New York Yankees XP

| | Yankees | MLB | Ref |
|---|---|---|---|
| theme id / title | `yankees` / New York Yankees XP | `mlb` / Major League Baseball XP | wms:5-10 |
| Display art (`mainbody.png`) | pinstripes fading to navy | the MLB "batter" logo: blue left lobe, white batter silhouette and ball, red right lobe | |
| MLB button | `mlb_logo.png` (the shield) at 196,102 | `mlb_text.png` (white "MLB.com", 96×17) at 278,110; same link and tooltip | wms:37-45 |
| Team button | `yankeeY` "NY" → newyork.yankees.mlb.com | none (toggleShutter doesn't touch it) | js:418/427 removed |
| Transport box | 57,59 · 110×104 | 48,54 · 90×116 | wms:92-98 |
| play / pause, prev, stop, open, next | 48,24 · 8,0 · 0,39 · 30,67 · 73,67 | 43,38 · 31,0 · 0,25 · 12,66 · 53,79 (an arc down the blue lobe instead of a diamond) | wms:99-203 |
| Buttons | dark teal glass | white outline rings, solid blue backing | |
| visButtons | left 173, raised to top 104; visNext at 79 | left 183, raised only to top 130 (half under the bezel); visNext at 75 | wms:213, 228; js:17, 124, 134 |
| visGlare | left 37 | left 36 | wms:389 |
| Intro layering | one `introAnim` (32,40, **z50**) plays `intro_anim.gif`, then is reused for the shutter | `<!-- quick hack to make sure the animations are properly aligned... -->`: `introAnimTop` (32,**41**, z36) plays `intro_anim.gif`; `introAnim` (32,40, z35) starts with `reverse_anim_back.gif` (hidden under the intro, ends transparent) and is the one the shutter swaps. The intro art is 1 px lower than the shutter art, hence the second layer. Both are below the window studs (z40), so the studs stay drawn over the closed shutter. | wms:395-397 |
| Video logo background | `#151F36` | `#003fac` | wms:471, 481 |
| Playlist background | `#151F36` | `#003fac` (MLB blue); other colours unchanged | wms:585 |
| EQ button tooltip | "Open EQ Settings" / "Close EQ Settings" | always "EQ Settings" | js:103, 106 |
| **Vis mode remembered** | no (`//toggleVis()`, `//savePreference('visOn')`) | yes: `loadPrefs` reads `visOn` (inverted: `'true'` → `false`, `--` → `true`) then calls `toggleVis()`, which flips it back; `savePrefs` (on close) saves it | js:368-386, 390 |

So on a first run MLB's `toggleVis()` turns vis mode *off* (`visOn` true → false); if vis was on when the skin was closed, it starts in vis mode (shown once something plays).

## 2. Look (MLB-specific)

- Display: the MLB logo fills the two lobes (blue left, red right) with the white batter in the waist; "MLB.com" in white on the red lobe (a button); transport as white-ringed blue buttons following the left lobe's curve.
- Same wooden bat-barrel frame, studs, arcs, vis bezel and glare, EQ plaque and side-window frame as the Yankees skin (the side windows' art is shared; only the playlist colour differs).
- `vid_logo.png` (169×136, video window only) is the MLB shield.

## 3. Intro & animations

| What | Timing |
|---|---|
| Intro `intro_anim.gif` (35 frames, 6.05 s) | 1 s on a wooden "MLB.com" panel; 7 × 150 ms slats open onto the logo; 1 s hold; the **logo's batter swings**: the blue/red split sweeps round the display like a bat (100 ms frames); 500 ms hold; the transport, icons and "MLB.com" fade in (100 ms frames); last frame transparent. |
| Shutter close `reverse_anim.gif` | 8 frames: slats close over the logo to the wooden "MLB.com" panel, last frame (opaque) held. |
| Shutter open `reverse_anim_back.gif` | 9 × 150 ms, ends transparent. |

## 4. Easter eggs & hidden behaviours

Everything in `new-york-yankees.md` §8 applies (shutter stud, inverted volume keys, 1000 s seek jump, paused vis, ghost buttons under the shutter, vis only while playing, dead `bitrater` / `metadataShadow` / `ZoomVideo` code, double `toolTip`s on the EQ sliders), except the Yankees logo link. MLB-specific:

1. **"MLB.com" is a button** (wms:37-45) → `http://www.mlb.com` (dead; Internet Archive 2002 snapshot).
2. **Remembered vis mode** with the inverted load (js:368-386): close the skin in vis mode and it reopens in vis mode.
3. **The alignment hack** (wms:395-397): the intro on its own layer one pixel lower; the shutter layer starts by silently playing the "open" animation underneath it.
4. **Half-hidden vis switchers**: in vis mode they rise only to top 130, so they peek out of the bottom of the display, partly under the bezel.
5. **Unreferenced images** (importer report):
   - `meta_fade.png` (177×31): a fully translucent white gradient strip: a cut backing panel for the metadata/time text (the Yankees' commented-out `metadataShadow` is the same idea).
   - `mlb_logo.png` (55×31): the MLB shield the Yankees skin uses as its logo button; replaced here by `mlb_text.png`.
   - `resizer2.png` (41×41): the alternate resize corner, as in the Yankees skin.
6. The `<!-- diamondback logo -->` / `|||| change ||||` markers are gone from the MLB `.wms` (it was reformatted), but the same template history applies.

## 5. Web-port notes

As for the Yankees skin: audio only (no video window), "Open File" opens the library, the intro has no sound and starts as soon as the art is loaded, `visOn` is saved whenever it changes (the original saved it on close).

---

## Port notes

Ported 2026-12-01. `components/skins/mlb/index.tsx` is a config for the shared `BallparkSkin` in `components/skins/new-york-yankees/ballpark.tsx` (+ `main-view.tsx`, `side-views.tsx`), which ports the common `yankees.js` / `mlb.js` statement for statement; see the Yankees spec's Port notes for the shared details and deviations. MLB-specific: the transport arc, the "MLB.com" text button (Internet Archive 2002 snapshot of www.mlb.com), no team button, the two-layer intro hack (intro at y=41/z36 over the shutter layer at y=40/z35, both under the studs), switchers rising only to 130, glare at 36, MLB-blue playlist, constant "EQ Settings" tooltip, and the remembered vis mode with its inverted load (`visOn` is saved whenever it changes rather than on close). `meta.ts`: 447×226, 2002, preview composed at `public/previews/mlb.png`.

Album window: shared with the Yankees skin (`new-york-yankees/side-views.tsx` `AlbumView` in the playlist's `VidFrame`), drawn with MLB's own vid_* art and blue playlist background: 400×450 (316 painted; min 361×391) left of the main window, opened by default and by clicking the scrolling metadata; the cover click flips between info and art.

**Verified** in the browser: intro, play, vis mode (saved `visOn=true`), pause quirk (switchers and vis button disabled, effect stays), playlist window, no console errors. **Not verified**: restoring vis mode after a reload, the shutter in MLB's layering (same code path as the Yankees one, which was checked), compact layout.

### Kit migration

- No code change: MLB is a `BallparkConfig` for `../new-york-yankees/ballpark.tsx`, the baseball family's shared (skin-specific) implementation, which the migration guide keeps. That file now takes its template helpers from the kit (see `new-york-yankees.md`).
- Verified in the browser (2026-12-01): main and playlist windows open, no console errors.
