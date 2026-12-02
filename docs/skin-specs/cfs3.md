# CFS3 — "Combat Flight Simulator 3" WMP skin (TheSkinsFactory, 2002)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/cfs3/source/` (`cfs3.wms`, 1144 lines; `cfs3.js`, 665 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Assets: 106 images (35 animated GIFs), 5 hit maps, 2 slider maps, 1 cursor (`resize.cur`), **no sounds** (`public/skins/cfs3/`, manifest `components/skins/cfs3/assets.gen.ts`). Archive dates 2002-07-17 … 07-24; the game shipped in October 2002. The header comment says "Microsoft Combat Flight Simulator 3 WMP 7" and the theme id is `cfs3_mp7`: built for WMP 7/8.

`docs/skin-history.md` lists it as TSF portfolio #107, a sister of the Xbox-era skins, with one documented extra: a "small silver button" that cycles nose-art images (the TSF page said seven; the script has **eight**).

The main window is the **front view of a WWII fighter** (propeller hub removed): the round "screen" sits where the propeller would be, ringed by a checkered cowling with seven round buttons, with VOL and SEEK gauges on the right and a stack of transport buttons on the left. A pin-up **nose art** decorates the screen.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme id>` / `title` | `cfs3_mp7` / `Combat Flight Simulator 3` (wms:7-12) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2002, Microsoft Corporation. All Rights Reserved.` |
| Header comments | `http://www.theskinsfactory.com`, `info@theskinsfactory.com`, "Microsoft Combat Flight Simulator 3 WMP 7" (wms:1-5, js:1-4) |

**Main window: 584 × 321** (`mainView`). Its shape is `main_bg_mask.png` (black plane silhouette, `clippingColor="#ffffff"`); the art is `main_bg.jpg` drawn by a disabled passThrough button inside that clipped subview. Preview `preview.jpg` 270×400 (the skin on a CFS3 box-art collage, "The saga continues…").

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `mediaSwitcherView` (wms:13-23) | 270×400, bg `preview.jpg` | 0×0 | chooser thumbnail; `checkMediaOnLoad()` (js:6-13) zeroes itself, switches to `mainView` and calls `loadGlobalPrefs()` (js:653-665), which reopens eq / pl / content by pref | WMP | – |
| `mainView` (wms:24-472) | 584×321 | 584×321 | the fighter; `timerInterval="5000"`, `onTimer="mainTimer()"` | always | Close |
| `eqView` (wms:475-593) | 300×151, fixed | 300×151 | EQ | EQ button (`toggleEQ`, js:400-407) | its × hotspot (§8) |
| `videoView` (wms:595-900) | 380×351, min 380×351 | snaps to video + (20,92) | video, zoom, settings drawer | `<VIDEO onVideoStart>` / `checkPlayerState` (`toggleVid`, js:514-518) | × (pauses video) |
| `plView` (wms:902-1032) | 380×295, min 380×295, resizable | saved `PlaylistWidth/Height` else 380×295 | playlist + repeat / shuffle | playlist button (`togglePL`, js:505-512), hotkey **P** | × |
| `contentView` (wms:1034-1144) | 360×295, **min 360×436**, fixed | **360×436** | "Combat Flight Simulator 3 Content" | info button (`toggleContent`, js:409-416) | × |

Each window's `onLoad` saves its `xxxViewer` pref "true" (`plViewer` via `loadPlPrefs`); its × saves "false"; the toggles read the pref.

---

## 2. Look

- **Main window**: a silver fighter seen head-on against nothing (wings, tail fin, antenna mast, landing-light pods), its nose a black-and-white **checkered cowling ring** around a round dark-metal screen. Seven round grey buttons follow the top of the ring (from lower left, clockwise): EQ (III), playlist (☰), content (i), cover (◉, top centre), Return to Full Mode (⧉), Minimize (–), Close (×) (`main_wbuttongroup*`, 190×71 at 196,70). On the left of the ring a diagonal stack of five round transport buttons: ▶/⏸, ■, ⏮, ⏭, ⏏ open (`main_cbuttongroup*`, 75×81 at 181,206). On the right two aircraft gauges: **VOL** (47×47 at 365,150, 0-50 dial) and **SEEK** (75×75 at 320,204, 0-9 dial), both custom sliders whose needle frames light up on hover. Under the screen the title (grey `#a0a0b0` Arial Narrow 7) and time (Arial Black 8 bold `#808090`).
- **Screen** (163×163 at 210,97, cut by `main_screen_mask.png`: a disc with bites for the vis-button notch at the top and the two gauges): one of **eight WWII nose-art pin-ups** on dark riveted metal (`main_screen_girl_1..8.jpg`): "Maiden America", "Knock Out", "Near Miss?", "French Dressing", "Oh, Miss Behave!", "Little Dreamer", "Bang… yer dead!", "Mission Belle". A tiny silver rivet button at 271,258 (13×13) changes the pin-up.
- **Cover** ("visualization cover", `main_shutter_anim_*.gif`, 163×163): a metal plate with the yellow **CFS3 logo pin-up** (a blonde in a stars-and-stripes skirt) that swings over / away from the screen.
- **Playing**: the screen turns into a riveted ring (`main_visbg.gif`) around an inner dial showing either a looping **flight through clouds** (`main_playback.gif`, 49 frames) or the WMP visualization, clipped to `main_vismask.png`. A three-button pill in the top notch (◀ ✲ ▶, `main_visbuttongroup*`, 62×24 at 261,98) drives it.
- **Secondary windows** (pl, content, video): brushed-metal frames with a checkered top-right panel, a round × (art painted in the frame), weathered steel edges. Playlist rows `#101015` on `#818192`, playing row `#cfcfdf` on `#0f0f2d`. **EQ** (300×151): steel panel, ten slots with ticks, ◀ ▶ preset arrows and RESET.
- **Content window** (360×436): a 340×380 page on a stucco wall with the pin-up fading in on the right; menu "ABOUT COMBAT FLIGHT SIMULATOR 3 / GAME SCREENSHOTS / GAME UNITS: THE GROUND FORCES / MISSION HEADQUARTERS" in a stencil font.

---

## 3. States & modes

### 3.1 Script globals

| Var | Init | Meaning |
|---|---|---|
| `girlNumber`, `lastGirl` | 1, 8 (js:78-79) | current pin-up; pref `girlNumber` |
| `visMark` | 1 (js:218); pref `visMark` | screen mode while playing: 1 clouds, 2 visualization, 3 → off (reset to 0) |
| `startUpVoodoo` | true (js:115) | blocks the vis buttons until the cover has opened once |
| `contentMode`, `currentPage`, `maxPage[1..3]` | 1, 1, [1, 9, 6] (js:424-429) | content section / page |
| `vidDrawer` | pref | video drawer (not ported) |

`loadMainPrefs()` (js:247-266) turns the string prefs into numbers with `visMark--; visMark++;`.

### 3.2 Main layers

`mainBody` (z1, the clipped silhouette) holds: `mainJPG` (z1, art), `mainScreenGirl` (z2, the pin-up, clipped to the screen mask, passThrough), `mainGirlButton` (z3, 271,258), `visBg` (z3, ring, clipped to the screen mask, hidden), `mainIntro` (z10, 217×217 at 183,70, passThrough), `mainShutter` (z11, 163×163 at 210,97, hidden, passThrough), `playbackAnim` (z55, clipped to `main_vismask.png`, hidden). Top level: `seek` / `vol` (z4), `wbuttons` (z5), `cbuttons`, `visButtonView`, `meta` (z6), `vis` (z10, `main_vismask.png` background + windowless effects, passThrough, hidden). Everything in `mainBody` is under every top-level subview.

### 3.3 Screen modes — `toggleVis()` (js:220-245)

Only while the cover is not animating/closed (`!mainShutter.visible`): `killVis()`, `enableVisButtons()`, then

| `visMark` | Screen |
|---|---|
| 1 | `visBg` on, `playbackAnim` on with `main_playback.gif` (**clouds**), rivet button hidden |
| 2 | `visBg` on, `vis` on (**visualization**), rivet button hidden |
| 3 | `visBg` off, rivet button shown, `visMark=0` (**pin-up**) |

then `saveMainPrefs()` (saves `visMark`, `girlNumber`). The ✲ button calls `toggleVis(visMark++)`: 0 → 1 → 2 → 3(=0).

`killVis()` (js:211-216): vis buttons disabled, `playbackAnim` hidden and blanked, `vis` hidden. **`visBg` is left alone.**

### 3.4 Player state — `checkPlayerState()` (js:124-178), on PlayState, OpenState and playlist changes

`killVis()`, then: **1 stopped** → rivet button shown; **2 paused / 3 playing** → rivet button hidden, `hideIntro()` if the intro is still up, `enableButtons()`, `toggleVis()`. Then, if Play is available (anything but playing): `killVis()` again, vis buttons disabled, rivet button shown. Then `updateMetadata()`; video media → `toggleVid()` (forces `visMark=3`, opens the video window), else close the video window.

Consequences: the clouds / vis only run while **playing**; paused or stopped after playing leaves `visBg` up, so the screen is an **empty black dial** (the pin-up is hidden under it) until you play again and cycle the mode to "off".

### 3.5 Cover ("Visualization Cover") — `toggleShutter()` (js:61-76)

The ◉ element is **sticky** (`wbuttonsShutter`, "Close Visualization Cover" / down "Open Visualization Cover"; WMP flips `down` before `onClick`). `toggleShutter()`: `killVis()`, cover visible, `timerInterval=1800`, `hideVisButtons()`, then

| `down` | Actions |
|---|---|
| true (close) | `main_shutter_anim_close.gif` (dark plate → CFS3 pin-up, holds), `timerInterval=0`, rivet button hidden |
| false (open) | `main_shutter_anim_open.gif` (CFS3 pin-up swings away → dark plate), rivet button shown |

After an opening, the view timer fires 1.8 s later: `mainTimer()` (js:31-51) else-branch: `startUpVoodoo=false`, `mainScreenGirl.image = "main_screen_girl_" + girlNumber + ".jpg"`, cover hidden, `timerInterval=0`, `showVisButtons()` (visible, disabled), `checkPlayerState()`. Its `down` branch (hide vis buttons, `killVis`, `toggleShutter`, re-arm 1.8 s) can't be reached: `toggleShutter` stops the timer whenever `down` is true.

### 3.6 Buttons hidden during the intro

`disableButtons()` (js:86-92) hides the cowling buttons, the rivet button, both gauges and the vis pill at start-up; `enableButtons()` (js:94-99) shows all but the pill. `mainStartUp` enables them at once if Stop is available. The transport stack is never hidden.

---

## 4. Intro / animations

GIF timings (authored → WMP, rounded up to 1/64 s ticks): 9 cs → 93.75 ms, 5 cs → 62.5 ms, 10 cs → 109 ms, 50 cs → 500 ms, 1000 cs → 10 s. The importer keeps 9 cs as 90 ms and 10 cs as 100 ms (close enough), and the hover/down glows (3 × 5 cs) as 50 ms.

### 4.1 Start-up (`mainStartUp`, js:15-29, + the 5 s view timer)

1. t = 0: `main_intro_anim.gif` (217×217 at 183,70, plays once): a **propeller** spins down and stops, the hub becomes a speaker cone that pulses, a white flash, and the yellow **CFS3 pin-up cover** appears with the gauges (46 × 9 cs ≈ 4.3 s, then two 10 s holds). The cowling buttons and gauges are hidden (painted in the intro instead), unless Stop is already available.
2. t = 5 s: `mainTimer()` → `hideIntro()` (js:53-58): intro hidden, `down=false`, `toggleShutter()` → **the cover swings away** (`main_shutter_anim_open.gif`, 19 × 9 cs ≈ 1.78 s), buttons shown.
3. t = 6.8 s: `mainTimer()` else-branch: the saved pin-up appears, vis pill shown, `checkPlayerState()` (clouds start if music is playing).

**Intro skip**: if playback starts (or is already running, or paused) during the intro, `checkPlayerState` calls `hideIntro()` at once (js:138, 144).

### 4.2 Cover — close ≈ 2.2 s (18 × 9 cs + a 50 cs last frame), open ≈ 1.8 s + 1.8 s timer.

### 4.3 Clouds — `main_playback.gif`, 49 frames (25 × 5 cs + 24 × 10 cs ≈ 4.2 s), looping.

### 4.4 Hover / down glows — every button and gauge: 3 × 5 cs, once. Content menu down: 3 × 1 cs.

### 4.5 Video drawer (not ported) — `toggleVidDrawer` (js:539-551): `moveTo(0, h−112 | h−56, 500)`, pref `vidDrawer`.

---

## 5. Sounds

None. The skin ships no WAV files and never calls `theme.playSound`.

---

## 6. Controls map

### mainView

| Control | Pos / size | Images / map | Action |
|---|---|---|---|
| `wbuttongroup` | 196,70 · 190×71 | `main_wbuttongroup.png`, hover / down / **hoverDown** (`_dhov`) GIFs, map `main_wbuttongroup_mask.png` | #ffffff "Close"; #0000ff "Minimize"; #00ffff "Return to Full Mode"; #000000 cover (sticky, §3.5); #00ff00 "View Combat Flight Simulator 3 Content" → `toggleContent()`; #ffff00 "Open Playlist Window" → `togglePL()`; #ff0000 "Open Graphic Equalizer Window" → `toggleEQ()` |
| `cbuttongroup` (play) | 181,206 · 75×81 | `main_cbuttongroup_play*`, disabled sheet, map; `visible/enabled = wmpdisabled:pause` | #00ff00 play, #ff0000 stop, #00ffff previous, #0000ff next, #ffff00 "Open File" (`openDialog`) |
| `cbuttongroupPause` | same | `main_cbuttongroup_pause*`; `visible/enabled = wmpenabled:pause` | #00ff00 pause, then the same stop / prev / next / open |
| `mainVisButtons` | 261,98 · 62×24 (in `visButtonView`, bg = the disabled sheet) | `main_visbuttongroup*`, map; group `enabled` by script | #ffff00 "Previous Vis Effect Preset" and #00ff00 "Next Vis Effect Preset" (`enabled=wmpprop:vis.visible`); #ff0000 "Visual Effects" → `toggleVis(visMark++)` |
| `mainGirlButton` | 271,258 · 13×13 | `main_girl_button.gif`, hover / down GIFs | "Change Pin-Up" → `switchGirl()` (js:81-84): 1 → 2 → … → 8 → 1 |
| `seekSlider` | 320,204 · 75×75 | `main_seek_frames.png` 1725×75 = **23 frames**, hover strip, map `main_seek_mask.png` | max = duration, follows the position; seeks on mouse-up; tooltip `Seek - [00:mm:ss]`; keys §7 |
| `volume` | 365,150 · 47×47 | `main_volume_frames.png` 1081×47 = **23 frames**, hover strip, map `main_volume_mask.png` | volume; tooltip `Volume - [N%]`; keys §7 |
| `metadata` | 240,293 · 104×11 | Arial Narrow 7 `#a0a0b0`, centred, scrolling 33 ms / 2 px | §7 |
| `time` | 260,302 · 65×15 | Arial Black 8 bold `#808090`, centred | `currentPositionString` |

### eqView (300×151, `eq_bg.png`)

| Control | Pos | Action |
|---|---|---|
| close | 264,5 | **no image, no size** (hover `vid_close_hover.gif`, down `vid_close_down.gif`): save `eqViewer=false`, close (§8) |
| `eq1..eq10` | x 32 + 25n, y 42 · 11×68 | thumb `eq_slider_knob.png` 11×7, borderSize 4, −14..14, vertical; two `toolTip`s each ("Equalizer Adjustment" and the band) |
| `eqPresetText` | 96,115 · 108×12 | Arial Black 7 bold black, centred |
| ◀ / ▶ | 82,116 / 207,116 | previous / next preset (hover/down GIFs) |
| RESET | 243,117 | `eq.reset()` "Reset EQ Settings" |

### plView (W×H, default 380×295)

Frame: `vid_top_left` (0,0, z5) with **repeat** (11,0; sticky, `playlist_loop*`, "Enable Repeat" / "Disable Repeat") and **shuffle** (41,0; `playlist_shuffle*`, "Enable Shuffle" / "Disable Shuffle"); `vid_left_stretch` (0,120 down), `vid_bottom_left` (0,H−130, z9), `vid_bottom_stretch` (159,H−130 across), `vid_bottom_right` (W−172,H−130, z9), `vid_right_stretch` (W−106,120 down), `vid_top_right` (W−190,0) with an invisible 21×21 × at +153,+5 (hover/down GIFs only), `vid_top_stretch` (134,0 across). Grip: an **invisible** 18×18 button at W−18,H−18 with `cursor="resize.cur"`, arrow keys ±20 px. `plcenterBox` 10,37 · (W−21)×(H−56), black, playlist bg `#818192`, fg `#101015`, playing `#cfcfdf` on `#0f0f2d`, disabled `#555582`, columns Name / Artist / Album / Time.

### contentView (360×436)

Same frame with `content_bottom_right.png`. `content_menu_bg.jpg` (10,37, z12) with a hover-only buttongroup (46,154; `content_menugroup_hover/down.gif`, map): #ffff00 "About Combat Flight Simulator III" → `contentSwitch(1)`; #ff0000 "Game Screenshots" → 2; #00ff00 "Game Units: The Ground Forces" → 3; #0000ff "Launch Mission Headquarters" → `launchURL('http://www.microsoft.com/games/combatfs3/default.asp')`. `contentArea` (10,37, z20, hidden) with `contentShots` (22,71 · 295×223) and `navArrows` (18,347 · 299×21; `content_arrowgroup*`, disabled sheet, map): #ff0000 "Previous page", #ffff00 "Back to menu", #00ff00 "Next page".

| Mode | Pages (`maxPage`) | Page image |
|---|---|---|
| 1 About | 1 | `contentArea` bg `content_about_N.jpg` (stencil text over a fighter in clouds) |
| 2 Screenshots | 9 | bg `content_bg.jpg` (a P-47 Thunderbolt over farmland) + `contentShots` = `content_shot_N.jpg` |
| 3 Units | 6 | bg `content_unit_N.jpg` |

`contentSwitch(n)` (js:432-438): mode, area + arrows visible, `currentPage=0`, `contentNextPage()`. `contentNextPage()` (js:440-452): page++, Next disabled (cursor "system", tooltip "") on the last page, else enabled with tooltip "Next Page". `contentPrevPage()` (js:454-459): page−−, Next enabled, and **on page 1 "Previous page" returns to the menu**. `contentGoToMenu()` (js:418-422) hides the shots and the area, then sets `contentMenu.visible` on an **id that doesn't exist** (the menu subview has none): a script error, harmless because hiding the area already reveals the menu.

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:184-209): with media open, `"<status> - <author> - <name>"`; scrolls only when too wide.
- **Seek tooltip** (`updateSeekToolTip`, js:285-302): `Seek - [hh:mm:ss]`. Hours below 10 become the *string* "00", which is truthy, so the hour part is **always** shown.
- **Volume keys** (`volUpDown`, js:304-323): 39 Right / 38 Up +5, 37 Left / 40 Down −5.
- **Seek keys** (`seekUpDown`, js:325-344): **inverted**: 39 Right / 38 Up **rewind** 10 s, 37 Left / 40 Down go **forward** 10 s, jumping to exactly 1000 s (16:40) once past 900 s.
- **Playlist**: repeat / shuffle sticky buttons bound to `player.settings.getMode`.
- **EQ**: 10 bands, presets, reset. No balance / SRS.
- **Vis**: bound to `mediacenter.effectType/effectPreset` at load, saved on close.
- **Video**: separate window that snaps to the video size × `mediacenter.videoZoom` (75/100/150/200 %, zoom button tooltip "Zoom - [current: N%] - [next: M%]"), poster `vid_poster.jpg` when idle, settings drawer with brightness / contrast / hue / saturation and invisible reset hotspots on their labels; closing it pauses video.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Nose-art pin-ups** (wms:89-113, js:78-84): the tiny silver rivet under the screen ("Change Pin-Up") cycles **eight** WWII nose-art girls: Maiden America → Knock Out → Near Miss? → French Dressing → Oh, Miss Behave! → Little Dreamer → Bang… yer dead! → Mission Belle → Maiden America. The choice is saved (`girlNumber`), but only when `toggleVis` or `mainShutDown` runs, and the screen first shows girl 1 and switches to the saved girl when the cover opens (js:41). The rivet is shown whenever the pin-up is (stopped / paused / mode "off"), but `visBg` can hide the pin-up while the rivet stays clickable (§3.4), so it can change the girl invisibly.
2. **Propeller intro** (§4.1): the propeller spins down into a speaker, a flash reveals the CFS3 pin-up cover, which swings away after 5 s. **Skip it** by pressing play (or X) during the intro.
3. **Visualization cover** (◉ at the top of the cowling): swings the CFS3 pin-up plate over the screen and away again.
4. **Clouds mode**: while playing, the screen shows a looping **flight through the clouds** by default; ✲ in the top notch cycles clouds → visualization → pin-up; the mode is saved (`visMark`). The vis buttons stay disabled until the cover has opened once (`startUpVoodoo`, js:115-122), and while paused or stopped.
5. **Empty dial after stop**: stopping or pausing after the clouds / vis leaves the black ring dial up (§3.4).
6. **Pictureless EQ close button** (wms:502-509): it has no `image` and no size, so WMP makes it 192×192 from 264,5: the whole right edge of the EQ window (x ≥ 264, every point not covered by the sliders, preset arrows or RESET drawn after it) closes the EQ, and hovering anywhere there lights the × glow at 264,5.
7. **Inverted seek keys** (js:325-344): on the focused SEEK gauge Right/Up rewind and Left/Down fast-forward; past 15:00, forward jumps to 16:40.
8. **Hidden P hotkey** (`viewHotKeys`, js:363-398): 122/90 z/Z previous, 120/88 x/X play, 99/67 c/C pause, 118/86 v/V stop, 98/66 b/B next, 108/76 l/L open file, **112/80 p/P toggles the playlist**, 102/70 f/F does nothing (an empty case left from video zoom).
9. **Content window** (the "i" button): one About page, nine screenshots and six ground-force unit pages; "Mission Headquarters" opens microsoft.com/games/combatfs3. "Previous page" on page 1 returns to the menu; "Back to menu" raises a script error (`contentMenu` is undefined) after doing its job.
10. **Live tooltips**: `Volume - [N%]`, `Seek - [00:mm:ss]` (always with hours), cover "Close / Open Visualization Cover", the content Next arrow's tooltip changing "Next page" → "Next Page" → "" on the last page.
11. **Off-by-one mapping colours**: the Photoshop-saved mapping PNGs (with an embedded "Photoshop ICC profile") store #00FF00 as **#01FF00** and #00FFFF as **#01FFFF**, so by exact matching Play, Previous, Return to Full Mode, the content button, "Game Units" and "Next page" would be dead. WMP evidently matched them (it shipped as Microsoft's official skin); the port treats them as matches.
12. **Custom cursor**: the playlist and video grips are invisible 18×18 buttons with `resize.cur`.
13. **Dead code / leftovers**: `mainTimer`'s `down` branch (unreachable, §3.5); `checkPlayerMediaGlobal()` never referenced; `if (player) {}` in `checkMediaOnLoad`; the duplicate `visible` and `mappingImage` attributes (wms:128/137, 186/190); `playbackAnim` starts with `main_screen_mask.png` as its image. The importer's "unreferenced" images are all built at run time: `main_screen_girl_2..8.jpg`, `content_about_1.jpg`, `content_shot_1..9.jpg`, `content_unit_1..6.jpg`.

---

## 9. Runtime requirements

- `view.timerInterval` changed from script (5000 → 1800 → 0) and `onTimer`.
- Sticky `buttonelement` with `down` flipped before `onClick`, `hoverDownImage`.
- `clippingColor` / `clippingImage` shapes: the window (white-keyed mask) and the screen layers.
- Buttons used as images (`enabled="false"`, `passThrough="true"`), including GIFs restarted by setting `image`.
- `buttongroup` with `visible/enabled="wmpdisabled:…"`, group-level `enabled`, element `enabled="wmpprop:vis.visible"`.
- `customSlider` with `hoverImage`; `slider` with a thumb only.
- `theme.loadPreference/savePreference`, `player.launchURL`, `theme.openDialog`, `player.settings.getMode/setMode`, `mediacenter.*`, `eq.*`, `vidset.*`.
- Fonts: Arial Narrow 7, Arial Black 7/8 bold.

---

## 10. Web-port notes

1. Port `mainTimer` / `hideIntro` / `toggleShutter` / `toggleVis` / `killVis` / `checkPlayerState` literally, with the view timer interval as state.
2. Clip the art to `main_bg_mask.png`, the pin-ups and `visBg` to `main_screen_mask.png`, the clouds and the vis to `main_vismask.png` (importer `shapes`).
3. Add hit regions for the #01FF00 / #01FFFF pixels (generated locally).
4. No sounds, so the intro needs no `powered` gate.
5. Open File / L → the library; video window, drawer and zoom left out.
6. Mission Headquarters → `https://web.archive.org/web/2002/http://www.microsoft.com/games/combatfs3/default.asp`.

---

## Port notes

Ported 2026-12-01 to `components/skins/cfs3/` (`index.tsx`, `main-view.tsx`, `side-views.tsx`, `content-view.tsx`, `extras.tsx`, `near-maps.ts`). `skins.config.mjs` gives `main_screen_mask.png` and `main_vismask.png` hit shapes, used as the screen clip paths. Preview: the skin's own `preview.jpg`.

Album window: the playlist's brushed-metal frame with its painted × and invisible `resize.cur` grip (`side-views.tsx` `AlbumView`), 360×300 (min 340×260) right of the plane, clear of the playlist and EQ below, open by default (the shared `useAlbumWindow` setting, which the stage's album button also flips; first in the phone order) and toggled by clicking the metadata text (meta); the cover click flips between info and art.

**Ported**
- Main window (584×321) cut to the plane silhouette, with every layer of `mainBody` (pin-up, rivet, `visBg`, intro, cover, clouds) under the top-level controls, as in the .wms.
- `mainStartUp`, `mainTimer`, `hideIntro`, `toggleShutter`, `toggleVis`, `killVis`, `checkPlayerState`, `switchGirl`, `loadMainPrefs` / `saveMainPrefs` statement for statement; the view timer interval (5000 → 1800 → 0) is state driving `useViewTimer`. GIFs run at WMP's tick-rounded timing.
- Cowling buttons (hover / down / hoverDown, sticky cover with its two tooltips), the play / pause transport groups with their disabled sheets, the vis pill (group- and element-level enabling), the VOL and SEEK gauges with hover strips (halo-2's `StripSlider`), title and time.
- Playlist (library) window with repeat / shuffle, the invisible 18×18 grip with `resize.cur` and arrow keys, size saved as `PlaylistWidth/Height`; EQ; content window with the literal page machine and the Mission Headquarters link (to `web.archive.org/web/2002/…`).
- Window prefs (`plViewer`, `eqViewer`, `contentViewer`; the playlist starts open as the library), `visMark` and `girlNumber` prefs, hotkeys Z X C V B L P.

**Easter eggs implemented (how to trigger)**
1. Nose art: click the tiny silver rivet under the screen to cycle the eight pin-ups (saved when the vis mode changes or the skin closes).
2. Propeller intro, skipped by pressing play / X during it.
3. Visualization cover: the round button at the top of the cowling.
4. Clouds → visualization → pin-up: play music, then ✲ in the notch above the screen (enabled only while playing, after the cover has opened once).
5. Empty dial: stop or pause after the clouds / vis.
6. EQ: anywhere along its right edge (x ≥ 264) closes it; hovering there lights the ×.
7. Focused SEEK gauge: Right/Up rewind, Left/Down fast-forward (16:40 jump past 15:00). P toggles the playlist.
8. Content ("i"): About, 9 screenshots, 6 ground-force pages; "< PREV" on page 1 returns to the menu.

**Deviations**
- The off-by-one #01FF00 / #01FFFF mapping pixels are treated as their intended colours (`near-maps.ts`, generated from the original PNGs with the importer's region algorithm), so Play, Previous, Return to Full Mode, the content button, "Game Units" and "Next page" work.
- Video window, zoom and drawer left out; Open File / L open the library.
- `checkPlayerState` runs on play-state, media-open and album changes (WMP's OpenState and playlist events are approximated).
- The `contentMenu` script error is silently skipped. Window placement is mine. "Arial Narrow" / "Arial Black" fall back to system fonts when missing.

**Kit gaps worked around locally** (`extras.tsx`): `wmpTimed` (WMP GIF timing with optional authored delays), `nearMap` + `near-maps.ts` (near-colour hit regions), `Clipped` (clippingImage shapes), `PicturelessButton` (image-less buttons, incl. the 192×192 default), `InvisibleGrip` (image-less resize grip with a custom cursor). Reused: `StripSlider` (halo-2), `loadViewSize` / `useSaveViewSize` (world-of-warcraft/tsf-template).

**Verified in the browser**: intro → cover opening → pin-up; rivet cycling (clipped to the screen); cover close; content window via the near-colour "i" button, "Game Units" and "Next page". **Not verified**: anything that needs playback (clouds, vis pill, intro skip, pause group) was checked by code review only; compact layout; hotkeys; EQ edge hotspot.

### Kit migration

`extras.tsx` is gone (2026-12-01): `wmpTimed(img, cs?)` is the kit's `wmpGif` (`components/wmp/gif-timing`), `Clipped` the kit `Clipped` with `clip={mask}` (`wmp/clip`), `PicturelessButton` an image-less `ImageButton` with `w` / `h` (`wmp/image-button`), `InvisibleGrip` an image-less `ResizeGrip` with `cursorUrl` (`wmp/window`), the seek / volume strips the kit `CustomSlider` (previously via halo-2's `StripSlider` alias), and `loadViewSize` / `useSaveViewSize` come from `wmp/tsf`. (`nearMap` / `near-maps.ts`, listed above, are no longer in the port.) Nothing kept local.
