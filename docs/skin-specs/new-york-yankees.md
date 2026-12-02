# new-york-yankees — "New York Yankees XP" WMP skin (TheSkinsFactory, 2002)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to `skins-src/new-york-yankees/source/yankees.wms` (566 lines) and `yankees.js` (445 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

**Sister skin:** `mlb` ("Major League Baseball XP", same author, same year) is the same template with different art. `diff` of the two `.wms`/`.js` pairs shows only art, a few coordinates, the Yankees logo button, the intro layering hack and the persisted vis state (see `docs/skin-specs/mlb.md`). The port is one shared, parameterised implementation in `components/skins/new-york-yankees/` (`ballpark.tsx`); `mlb/index.tsx` is meant to import it with its own assets and differences.

No sounds, no cursors, no preview image in the archive. Old (WMP 8-era, `version="8"`) TSF template: no controller view, no preference mailboxes; the main view opens/closes the other views directly with `theme.openView` / `theme.closeView`.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme id>` / `title` | `yankees` / `New York Yankees XP` (wms:5) |
| author | `TheSkinsFactory.com` |
| copyright | `(c) 2002 Microsoft Corporation. (c) 2002 Major League Baseball Properties, Inc. All Rights Reserved` |
| version / authorVersion | `8` / `.1` |
| Header comments | `http://www.theskinsfactory.com`, `info@theskinsfactory.com` (wms:1-2); `<!-- diamondback logo -->` above the Yankees "NY" button (wms:20): a copy-paste leftover from an Arizona Diamondbacks sibling skin of the same template, and `<!-- \|\|\|\|\|\|\|\| change \|\|\|\|\|\|\|\| -->` markers at every place a team variant changes (wms:19, 176, 309). |

### Views

| id | Size | Purpose | Opened by | Closed by |
|---|---|---|---|---|
| `mainView` (wms:7-332) | 447 × 226 | the player: a wooden, baseball-bat-shaped frame around a "two-lobe" display | always | min/max/close buttongroup |
| `plView` (wms:464-526) | 430 × 460, min 430 × 460, resizable | playlist | ☰ button (`togglePL`, js:357), reopened at load if `plViewer=true` (js:375) | its × (`plViewer=false`), ☰ toggle |
| `eqView` (wms:529-565) | 349 × 215 | 10-band graphic EQ | III button (`toggleEQ`, js:99), reopened at load if `eqViewer=true` (js:370) | its × (`eqViewer=false`), III toggle |
| `videoView` (wms:338-460) | `imageSourceWidth+82` × 460, min 430 × 460, resizable | video + a slide-out video-settings drawer (brightness/contrast/hue/saturation, a second transport) | `<video onvideostart>` (wms:13) and `onPlayStateChange` → `openVidWindow()` for video media | × (`stopVideo()` stops video playback) |

---

## 2. Look

- **Main window** (`mainbody.png`, 447×226, magenta-keyed): a light ash-wood frame shaped like a peanut / bat barrel with a white rim, around a two-lobed display: pinstriped silver-grey on the left lobe fading into Yankees navy (#1C2841-ish) on the right.
- **Display content** (all inside the display): a white "MLB" batter logo (`mlb_logo.png`, button), a big white interlocking **"NY"** (`yankees_logo.png`, button), the scrolling title (white Arial 8) and the time (white Verdana 10 bold).
- **Transport cluster** in the left lobe: five round dark-teal glass buttons in a diamond (prev, stop, play/pause, open, next).
- **Volume**: a chrome arc with an orange-centred thumb in the top-right notch (`vol.png`, 33 frames × 78×74), with a tiny speaker icon (`mute_icon.png`) at its top end. **Seek**: a chrome arc along the bottom-left (`seek.png`, 24 frames × 148×32).
- **Window buttons** (`minmax_*.png`): four small round wooden studs on the bottom-right of the frame: shutter, minimize, close, return to full mode.
- **pl/vis/eq** mini buttons (`pl_/vis_/eq_*.gif`, black backgrounds) top-right of the display: tiny white icons that glow up on hover and fade back on leave (6-frame 40 ms GIFs).
- `vis_cover.png` (366×145) is the display bezel drawn over the visualization; `vis_glare.png` (320×74, alpha) is a glass glare across the top of the display.
- **Side windows** (pl / video): a wood frame with grey steel stretch bands (`vid_*` slices), a round × top-right and a corner resize grip. The bottom 134 px of the 460 px view are transparent: that is where the video window's settings drawer slides out.
- **EQ**: a wood plaque with a white bezel and a recessed amber panel: reset pill, ◄ preset-name ►, ×, and ten grooved channels with white `thumb.png` knobs.
- Playlist colours: background `#151F36`, text `#D3DBEB`, playing item `#ffffff` on `#2B3957`, disabled item `#556382` (wms:519).

---

## 3. States & modes

Script variables: `visOn` (false), `vidSets` (false), `shutterStatus` (false, js:403), `g_fExpectingSizeChange`, `g_fUserHasSized` (video only).

### 3.1 Normal vs. vis mode (js:110-138)

| | Normal (`visDisabled`) | Vis (`visEnabled`) |
|---|---|---|
| `visEffects` (39,48 · 355×133, inside `mainBody` at z1) | hidden | visible |
| transport | `mainButtons` (`*_no.png` / `*_hov_nv` / `*_do_nv`) | `mainButtonsVis` (`*_no_v.png` / `*_hov` / `*_do`: translucent versions that read over the visualization) |
| `visButtons` (◄ ► effect switchers) | `moveTo(173,165,500)`: slides down, hidden under the bezel | `moveTo(173,104,500)`: slides up into the display |
| visPrev / visNext | disabled | enabled |
| vis button tooltip | "Show Vis Effects" | "Hide Vis Effects" |

### 3.2 Play-state reactions (`onPlayStateChange`, js:7-44; wired to PlayState and OpenState changes)

1. Audio → `visChooserPre()`: vis button enabled; if `visOn`, `visEnabled()`.
2. playState 2 (paused): vis button disabled, `visButtons` slide down, visPrev/visNext disabled. **The effect itself and the vis transport stay visible.**
3. playState 9 (transitioning): vis button disabled, `visDisabled()`.
4. If Stop isn't available (stopped / nothing open): vis button disabled, `visDisabled()`. So the vis button only works while playing.
5. `updateMetadata()`, `checkPlaylist()` (`playMe` forced visible when the playlist is empty).

`visOn` is never changed by these, so vis mode comes back by itself when playback resumes.

### 3.3 The shutter (`toggleShutter`, js:405-440)

The first round stud of the window buttongroup (`#ffff00`, tooltip "Close Shutter").

- **Close**: `introAnim` ← `reverse_anim.gif` (8 frames, 150 ms, last held 1 s: the display's controls disappear behind closing wooden slats; ends on an opaque wooden panel with a red "Yankees" script logo). Vis button disabled, `visDisabled()`, tooltip "Open Shutter", `plEqTransport`, both transports, `mlbLogo` and `yankeeY` hidden. Volume, seek and the window studs stay usable.
- **Open**: `introAnim` ← `reverse_anim_back.gif` (9 frames × 150 ms, slats open, last frame transparent). Tooltip "Close Shutter", buttons and logos back; vis mode restored only if Stop is available and `visOn`; vis button enabled only if playing.

### 3.4 Window persistence

`eqViewer` / `plViewer` prefs: views save `true` in onLoad (wms:535, js:332) and `false` from their own ×. `PlaylistWidth` / `PlaylistHeight` saved on close (js:352-355) and restored on load. `vidSets` (video drawer open) saved on close, with inverted logic on load (`'true'` → `false`, then `moveVidSettings()` flips it back).

---

## 4. Intro & animations

| What | Element | Timing |
|---|---|---|
| **Intro** at load | `introAnim` (32,40 · 370×148, z50, passThrough) plays `intro_anim.gif` once | 36 frames, 6.4 s: 1 s on the wooden "Yankees" panel; 8 × 150 ms slats open onto a navy display with a white batter; 1 s hold; the batter swings (100/200 ms frames) and **hits the ball out of the park** (a white dot flies off to the right); 500 ms hold; the batter fades and the real UI (transport, MLB logo, NY) fades in over 11 × 100 ms; the last frame is fully transparent, revealing the live controls. |
| Shutter close / open | same element, `reverse_anim.gif` / `reverse_anim_back.gif` | 2.05 s / 1.35 s (above) |
| Vis buttons | `visButtons.moveTo(…, 500)` | 500 ms linear |
| Button glows | `eq_/vis_/pl_hov.gif` (6 × 40 ms, play once) on hover; `*_no.gif` (6 × 40 ms, play once) fade back when the mouse leaves; `*_do.gif` 3 × 40 ms | 240 ms |

The intro is z50, above the window studs (z40) and volume (z25) but below the seek arc (z55); it is passThrough, so the controls under it are clickable during the intro and under the closed shutter.

---

## 5. Sounds

None.

---

## 6. Controls map (main view)

| Control | Pos (view) | Action |
|---|---|---|
| prev | 65,59 | `player.controls.previous()` |
| stop | 57,98 | stop |
| play / pause | 105,83 | swap by `wmpenabled:` availability (wms:39, 47) |
| open | 87,126 | `player.URL = theme.openDialog('FILE_OPEN','FILES_ALLMEDIA')`, tip "Open File" |
| next | 130,126 | next |
| MLB logo | 196,102 | `player.launchURL('http://www.mlb.com')`, tip "The Official Site of Major League Baseball" |
| NY logo | 312,94 | `player.launchURL('http://newyork.yankees.mlb.com')`, tip "The Official Site of the New York Yankees" |
| III (EQ) | 296,48 | `toggleEQ()`; tip "EQ Settings", then "Close EQ Settings" / "Open EQ Settings" |
| ✲ (vis) | 323,49 | `toggleVis()`; tip "Show Vis Effects" / "Hide Vis Effects" |
| ☰ (playlist) | 347,58 | `togglePL()`, tip "Playlist" |
| ◄ / ► vis | 173,104 (vis on) | `visEffects.previous()` / `next()`, tips "Previous Vis Effect" / "Next Vis Effect" |
| seek arc | 50,178 | customSlider, commit on mouse-up; tip "Seek - [mm:ss]" (updated on every position change); ←/→ keys (§8) |
| volume arc | 334,19 | customSlider bound to volume; tip "Volume - [N%]" after the first change; arrow keys (§8) |
| studs | 250,179 | shutter / "Minimize" / "Close" / "Return To Full Mode" |
| speaker icon | 319,14 | decoration only (passThrough): the skin has no mute |

---

## 7. Media features

- Scrolling metadata (`updateMetadata`, js:46-79): `status - author - name`, scrolling only when wider than 150 px. Only refreshed while media is open (openState 13).
- Time: `currentPositionString`.
- Visualization: one `<effects>` (no preset-name display), prev/next.
- Playlist: WMP `<playlist>` with drop-down, columns Name / Artist / Album / Time.
- EQ: ten bands (−14..14), preset ◄ ►, preset title, reset. No balance, no SRS.
- Video: separate window, drawer with brightness/contrast/hue/saturation (click the label area to reset each), second transport + open.

---

## 8. Easter eggs & hidden behaviours

1. **The home-run intro** (wms:330): every load opens on a wooden "Yankees" panel; the slats open and a batter hits the ball out of the display before the controls fade in. 6.4 s, no sound.
2. **The shutter stud** (wms:257, js:405): the first, unlabelled stud closes the display behind wooden slats back to the "Yankees" panel and hides the logos and transport; click again to reopen.
3. **Logo links** (wms:16, 21): the MLB batter and the NY are buttons to `www.mlb.com` and `newyork.yankees.mlb.com` (both 2002 sites, now dead).
4. **Inverted volume keys** (js:152-171): with the volume arc focused, ←/↑ raise the volume and →/↓ lower it (keycodes 37/38 → +5, 39/40 → −5, clamped 0..100).
5. **Seek-key jump** (js:173-190): with the seek arc focused, → adds 10 s, but from 15:00 (900 s) on it jumps straight to 1000 s (16:40) whatever the track length; ← subtracts 10 s down to 0.
6. **Paused vis** (js:15-20): pausing slides the ◄ ► vis switchers away and disables the vis button, but the visualization stays up (frozen).
7. **Ghost buttons under the closed shutter**: `onPlayStateChange` ignores `shutterStatus`, so with the shutter closed a stop (Stop unavailable → `visDisabled()` → `mainButtons.visible = true`, js:37-40, 132) or a play-state change with `visOn` (`visChooserPre` → `visEnabled()`, js:201-207) brings the transport back *under* the opaque wooden panel; since the panel is passThrough, the invisible buttons can be clicked through the wood.
8. **Vis only while playing**: at load with nothing playing, js:37-40 disable the vis button; it only lights up once something plays.
9. **Diamondbacks leftover**: the `<!-- diamondback logo -->` comment (wms:20) shows the template came from an Arizona Diamondbacks skin.
10. **Dead/cut code**: `bitrater` (js:66-72) is computed and thrown away (a cut bitrate display); `metadataShadow` (js:78) is a commented-out drop-shadow text; `//toggleVis()` in `loadPrefs` and `//theme.savePreference('visOn',visOn)` (js:380, 384) are a cut "remember vis mode" feature (live in the MLB sibling); `ZoomVideo()` is commented out (js:228-252) but `videoWin onclick="ZoomVideo();"` still calls it (a script error on clicking the video). The play/pause `scrolingDelay` / `scrollingAmmount` typos on `time` and `eqPresetText` are ignored by WMP.
11. **Unreferenced images** (importer report):
    - `prev_test.png`, `prev_test_hov.png`, `prev_test_down.png` (37×37): an earlier "previous" button design (the skip-back glyph with a different glow), replaced by `prev_no/hov/do`.
    - `resizer2.png` (41×41): an alternate resize-corner tile for the side windows.
12. **Duplicate attribute**: each EQ slider has two `toolTip`s ("Equaliser Adjustment" and the band, wms:542-551); the band name ("31hz" … "16khz") is the one shown.
13. **Video window extras** (not ported): double-click the video for full screen (wms:402); the drawer remembers if it was open (`vidSets`, inverted load logic js:387-397); `stopVideo()` stops playback only for video media.

No key handler on the views (no Winamp hotkeys).

---

## 9. Runtime requirements & web-port notes

- Main window 447×226; the playlist view is 430×460 but only its top 326 px are painted.
- Audio only: the video window and its drawer are left out (they only open for video media). "Open File" opens the library (playlist window) instead of a file dialog.
- The intro has no sound, so it can start as soon as the art is loaded.
- `mediacenter.effectType/effectPreset` → `useVisPreset`; EQ → `useEqualizer`.
- Dead links → Internet Archive 2002 snapshots.

---

## Port notes

Ported 2026-12-01 to `components/skins/new-york-yankees/`:

- `ballpark.tsx`: the shared template (`BallparkConfig` + `BallparkSkin`: windows, prefs, compact layout). The MLB skin imports it with its own config.
- `main-view.tsx`: the main window. `yankees.js` is ported statement for statement (`visEnabled`, `visDisabled`, `toggleVis`, `visChooserPre`, `onPlayStateChange`, `toggleShutter`, `toggleEQ`, `volUpDown`, `seekUpDown`, `updateMetadata`). The script's globals (`visOn`, `shutterStatus`) live in the same state object as the UI they drive; `mainLoader()` / `onPlayStateChange()` run while rendering whenever play state or "media open" changes (React's adjust-state-on-change pattern; an effect would trip the `set-state-in-effect` lint).
- `side-views.tsx`: playlist (vid_* frame, stretch tiles, `PlaylistControl` in the skin's navy colours, × , corner resize grip, remembered `PlaylistWidth/Height`) and EQ (ten sliders, preset ◄ ►, title, reset, ×).
- `index.tsx`: the Yankees config. `meta.ts`: 447×226, 2002, preview composed from the skin's art at `public/previews/new-york-yankees.png`.

Album window: the playlist's vid_* frame (`side-views.tsx` `VidFrame`, pulled out of `PlaylistView`: slices, ×, resize grip) in `AlbumView` with the navy playlist colours, 400×450 (316 painted, the drawer slot left empty; min 361×391, where the stretch tiles run out) left of the main window, centred on it, opened by default and by clicking the scrolling metadata; the cover click flips between info and art (the frame has no spare buttons). Shared with MLB through `ballpark.tsx`.

**Easter eggs / hidden behaviours implemented**

- Home-run intro on every load (plays as soon as the art is loaded; it has no sound, so it doesn't wait for `powered`).
- Shutter stud (first round stud bottom-right): wooden slats close over the display, logos and transport hide; click again to reopen. Volume, seek and studs stay usable while closed.
- Logo buttons → Internet Archive 2002 snapshots of `www.mlb.com` and `newyork.yankees.mlb.com`.
- Inverted volume arrow keys (focus the volume arc: ←/↑ louder, →/↓ quieter), seek-key jump to 1000 s past 15:00 (focus the seek arc, →).
- Vis mode only while playing; pausing slides the vis switchers away but leaves the (frozen) effect; vis mode comes back by itself on resume.
- Ghost transport under the closed shutter (stop playback with the shutter closed, then click where the buttons were).
- Tooltips: "Seek - [mm:ss]", "Volume - [N%]" (after the first change), EQ "Close/Open EQ Settings", vis "Show/Hide Vis Effects", shutter "Close/Open Shutter".
- Animated GIF glows on the EQ / vis / playlist icons (hover fade-in, leave fade-out).

**Deviations**

- No video window / video-settings drawer (audio only). "Open File" opens the library (playlist window).
- The playlist window starts open on a first visit (it is the music library); later visits follow `plViewer` like the original.
- `checkPlaylist()`'s "playMe visible for an empty playlist" is folded into the play button's visibility (the library always has a playlist cued).
- The visualization is the kit's simulated `Visualizer` (no preset-name display, as in the original).
- WMP's playlist columns are Name / Artist / Album / Time; `PlaylistControl` shows Title / Artist / Album / Length (no column sorting or in-place editing).

**Verified** in the browser (2026-12-01): intro, play/pause swap, scrolling metadata and time, vis mode on/off with the switchers sliding up, shutter close/open, EQ and playlist windows, no console errors. **Not verified**: the ghost-buttons-under-the-shutter quirk by hand, the keyboard slider quirks, compact (phone) layout, playlist resize.

### Kit migration

- From the kit: `loadViewSize` / `useSaveViewSize` (`components/wmp/tsf.tsx`) and `ResizeGrip` (`window.tsx`), instead of `world-of-warcraft/tsf-template.tsx`. Nothing else changed: the seek / volume `CustomSlider`s were already kit (side-by-side strips, which `layout="auto"` keeps), and `ballpark.tsx` stays this family's shared implementation (MLB imports it). The logo links keep their full archive URLs in the config.
- Verified in the browser (2026-12-01): main, playlist and EQ windows open; the playlist grip resizes ±20 px with the arrow keys and saves `PlaylistWidth`; no console errors.
