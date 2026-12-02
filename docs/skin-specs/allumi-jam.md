# Allumi-Jam (WMP 11/12 fan skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/allumi-jam/source/` (`allumi-jam.wms`, 479 lines; `allumiscript.js`, 95 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `allumi-jam.wmz` (files dated 26 Aug – 3 Sep 2011). No sounds, no cursors, no hotkeys, no preferences.

---

## 1. Identity

| Field | Value |
|---|---|
| theme id / title | `Allumi-Jam` (wms:1-2) |
| author | `Walt Fuller` (wms:3) |
| copyright | `(c) 2011 Walt Fuller. All rights reserved` |
| scriptFile | `Allumiscript.js` (no `#132` constants file) |
| view events | `onLoad="OnLoad()"` |
| player events | `PlayState_onchange` / `OpenState_onchange="checkPlayerState()"`, `status_onChange="updateMetadata('status')"`, `currentPlaylist_onChange="updateMetadata('playlist')"`, `<controls currentPosition_onchange="seek.value=…">` (wms:18-21) |

**One view**, sized by background.bmp (1200×600), `clippingColor="#FF00FF"`. Only a fraction is opaque: an **aluminium bar** 32..731 × 19..157 with a handle rod on its left end. Everything else hangs off it:

| id | pos | size | z | notes |
|---|---|---|---|---|
| `mainview` | 0,0 | 1200×600 (h 600) | 4 | background.bmp again (key magenta); all main controls (wms:23-209) |
| `drawer` | 467,19 ↔ 730,19 | 360×139 | −1 | equal_back.bmp: the equalizer drawer behind the bar's right end, whose tab and right handle rod stick out (wms:265-455) |
| `sPl` | 83,158 | 342×139 | 2 | playlist_back.bmp, hidden; `itemsPlaylist pl` 40,15 262×109 (wms:211-237) |
| `shiddenvideo` | 425,158 | 342×278 | 1 | video_back.bmp, hidden; `video hiddenvideo` 35,14 273×251 black (wms:239-263) |
| `XV` | 83,158 | 342×278 | 1 | vis_back.bmp, hidden; `effects visEffects` 35,14 273×251 (wms:457-476) |

Closed, the window reads as a **rolling pin**: a brushed-aluminium bar (796 px from rod to rod) with a rod at each end; the right rod belongs to the drawer.

## 2. Look

Brushed aluminium with dark bevelled edges. On the left a column of three small blue square buttons (✕ power off, ⇗ full mode, — minimize) and a red "i"; a long glossy blue display (status, time, duration); a slim grey slot below it with the scrolling title in steel blue (#7DAAD0) and the animated "ALLUMI-JAM" logo; a little vertical volume slider; two rows of blue square buttons (▶ ■ 🔈 ↻ ⏏ / ≡ 📺 ⏮ ⏭ ✱), a thin seek bar and a green light chaser under them. The EQ drawer: "10 Band Graphic Equalizer" in white, ten small vertical sliders with chrome knobs and labels 31 … 16K, an EQ-bars tab button. The playlist, video and visualization panels are aluminium frames hanging under the bar.

Hover: buttons get a brighter glow (hover.bmp); pressed: btns_down.bmp.

## 3. States & modes

- **EQ drawer**, `moveDrawer()` (js:7-17): `g_isOpen` toggles; `drawer.moveTo(730, 19, 500)` opens (slides 263 px right from behind the bar), `moveTo(467, 19, 500)` closes; both branches also set `hiddenvideo.visible = true`. Trigger: the drawer's tab (sticky buttongroup element #8E8E65, "Open equalizer" / "Close equalizer").
- **Playlist panel**: `pl.visible = sPl.visible = !pl.visible` (sticky #4D2B2B, "Show playlist" / "Hide playlist").
- **Video panel**: `shiddenvideo.visible = !shiddenvideo.visible` (sticky #5A3030, "Show video" / "Hide video").
- **Visualization panel**: `XV.visible = !XV.visible` (sticky #AC69AB, "Show visualization" / "Hide visualization").
- All panels are independent; the playlist (z 2) covers the visualization (z 1) where they overlap (same position).

## 4. Intro/outro & animations

- No intro (OnLoad dies early, §8.4).
- **allumitext.gif** (124,133; 67×18; 27 frames × 13 cs, looping): types "ALLUMI-JAM" letter by letter, then blinks it; ≈ 3.8 s per cycle (WMP: 9 ticks ≈ 141 ms per frame).
- **mylights.gif** (528,140; 74×2; 40 frames × 6 cs): a green light chaser running under the buttons, ≈ 2.5 s per cycle (4 ticks ≈ 62.5 ms per frame).
- EQ drawer slide: linear 500 ms.

## 5. Sounds

None.

## 6. Controls map (view coordinates)

### mainview buttongroup (map.bmp; hover hover.bmp; down btns_down.bmp; z 5)

| colour | box | action | tooltip |
|---|---|---|---|
| #BD7CFF | 98..113 × 34..49 | `view.close()` | "Power off" |
| #8DFF9A | 98..113 × 56..71 | `view.returnToMediaCenter()` | "Switch to full mode" |
| #3C573F | 98..113 × 78..93 | `view.minimize()` | "Minimize" |
| #0000FF | 513..528 × 70..85 | `player.controls.play()` | "Play" |
| #8000FF | 535..550 × 70..85 | `stop()` | "Stop play" |
| #FFFF00 | 557..572 × 70..85 | sticky; `player.settings.mute = !player.settings.mute` | "Mute" / "Restore sound" |
| #00FFFF | 579..594 × 70..85 | sticky `loopButton`; `setMode('loop', down)`; `down = "player.settings.getMode('loop');"` (no `jscript:`) | "Turn repeat on" / "Turn repeat off" |
| #03D6D9 | 601..616 × 70..85 | `OpenMedia()` (file dialog, then play) | "Go get media file" |
| #4D2B2B | 513..528 × 96..111 | sticky; playlist panel | "Show playlist" / "Hide playlist" |
| #5A3030 | 535..550 × 96..111 | sticky; video panel | "Show video" / "Hide video" |
| #6D3E6C | 557..572 × 96..111 | `previous()`, enabled while available | "Previous" |
| #8E5B8D | 579..594 × 96..111 | `next()`, enabled while available | "Next" |
| #AC69AB | 601..616 × 96..111 | sticky `VIS`; visualization panel | "Show visualization" / "Hide visualization" |

### Other mainview controls

| control | pos | size | notes |
|---|---|---|---|
| `btnLights` | 528,140 | 74×2 | mylights.gif (a BUTTON used as a picture) |
| `btnLights` (again) | 124,133 | 67×18 | allumitext.gif |
| info button | 101,105 | 10×15 | m_info_no / _hov / _do.png; `player.launchURL('http://www.melvinhenry.org/')`, cursor hand | "Visit The Melvin Henry Center" |
| pause | 513,70 | 16×16 | buttongroup pause_up / _hover / _down + pause_map (#FF0000 pauseelement), `visible="wmpenabled:player.controls.pause"`: covers play while playing |
| volumeSlider | 469,69 | 22×44 | vertical, background volbar1.bmp, thumb volknob1.bmp (22×14), borderSize 8, key magenta; predefined: sets volume and unmutes |
| seek slider | 503,128 | 124×8 | background seek.bmp and foreground seek_fill.bmp (1×8 tiles), **thumb seek.bmp** (the 1-px background tile: invisible), borderSize 0; seeks on drag end |
| `metadata` | 205,131 | w245 | Tahoma 8 pt #7DAAD0, `scrolling="true"` 1 px every 30 ms, set by `updateMetadata()` |
| position | 402,100 | w47 | 11 pt black, `currentPositionString` |
| status | 128,80 | 320×20 | 10 pt black, `player.status` |
| durationText | 143,100 | w47 | 11 pt black |

### drawer (abs = drawer left + rel, 19 + rel)

| control | rel | notes |
|---|---|---|
| tab | buttongroup equal_map.bmp #8E8E65 at 269..284 × 15..30 | sticky, `moveDrawer()`; hover equal_hover.bmp, down equal_down.bmp |
| `eq1..eq10` | 32 + 23·n, 42 | 16×54 (EQbar.bmp), vertical, ±14, borderSize 8, thumb EQbutUP / EQbutHover / EQbutDown (key #FD00E5); tooltips "31", "62", "125", "250", "500", "1K", "2K", "4K", "8K", "16K" |
| `equalizerSettings` | | `enableSplineTension="false"`: bands move independently |
| `<equalizer id="hiddenvideo">` | 0,30 140×100 | not a WMP element; a second `hiddenvideo` id |

### Panels

- `pl` (itemsPlaylist, 123,173, 262×109): Name + Time, drop-down visible, black, text #89A4FF, playing #89E116 on black.
- `hiddenvideo` (460,172, 273×251): black.
- `visEffects` (118,172, 273×251): two-way bound to `mediacenter.effectType/effectPreset`; click `next()`.

## 7. Media features

Transport, mute, repeat, volume, seek, status / time / duration, scrolling "status - artist - title", playlist, video, visualization, 10-band EQ. No shuffle, no balance/SRS.

`updateMetadata(type)` (js:47-85):
- `'status'` (every status change, only with media open): `status + " - " + author + " - " + name`, e.g. "Playing - Lou Reed - Perfect Day".
- `'playlist'` (current playlist changed, if it has items): with media **not** open, `author + " - " + name`; with media open it **appends** the name to whatever is showing ("… - Perfect DayPerfect Day") until the next status change.
- no argument: just the status.
- Scrolls only when wider than 245 px (`scrolling = textWidth > width`).

## 8. Easter eggs & hidden behaviours (exhaustive)

No key handlers, timers, counters or random behaviour.

1. **Typing logo.** "ALLUMI-JAM" types itself out letter by letter and blinks, forever (allumitext.gif).
2. **Light chaser** under the buttons (mylights.gif).
3. **The "i" link**: a tiny red "i" under the window buttons opens The Melvin Henry Center's site (wms:44-51).
4. **OnLoad that never loads.** The script defines `OnLoad()` twice; the second (js:87-95) wins and immediately calls `UpdateMetadata()`, but the function is `updateMetadata()` (js:47; JScript is case-sensitive), so it throws: the title line stays empty until the first status change, and the first OnLoad's work (auto-start, filling a preset pop-up `popupPreset` that doesn't exist) never runs.
5. **Dead handlers.** `checkPlayerState()` (the play/open state handlers) doesn't exist; `seek.value = …` on every position change refers to an element without that id.
6. **Repeat that starts up.** The repeat button's `down` lacks `jscript:`, so it starts released even when repeat is on; the first click then "turns repeat on" again.
7. **Mute that drifts.** The mute button's down state isn't bound to the mute setting: moving the volume slider unmutes (VOLUMESLIDER) while the button stays pressed.
8. **Invisible seek thumb.** The seek slider's thumb is the 1×8 background tile; only the fill shows the position.
9. **Doubled title** when the playlist changes with media open (§7).
10. **Duplicate ids**: two `btnLights` buttons (the lights and the logo), two `hiddenvideo` (the video and a bogus `<equalizer>` element in the drawer).
11. **Rolling pin**: the drawer's tab and rod stick out of the bar's right end, so the closed skin looks like a rod-ended bar; the drawer slides 263 px out in half a second.
12. **Unused image: `lights.gif`** (74×2, 40 frames × 3 cs): an earlier, twice-as-fast **blue** chaser on a black ground; the skin uses mylights.gif (green, 6 cs, transparent ground) instead.

## 9. Runtime requirements

- PLAYER property-change attributes (`status_onChange`, `currentPlaylist_onChange`), CONTROLS `currentPosition_onchange`.
- VOLUMESLIDER, DURATIONTEXT, ITEMSPLAYLIST, PAUSEELEMENT; `wmpenabled:` on `visible`/`enabled`.
- `moveTo`; sticky buttongroup elements; EQUALIZERSETTINGS `enableSplineTension`.
- Unknown element tolerance (`<equalizer>`).

## 10. Web-port notes

- Only the bar and what hangs off it are window: size the port's window to the closed bar (32..827 × 19..157) and let the drawer and panels extend beyond it.
- "Go get media file" opens the playlist panel (the library).
- Music only: the video panel shows its black screen.
- melvinhenry.org (2011) → Internet Archive.

## Port notes

Hand-ported to `components/skins/allumi-jam/` (2026-12-01): `index.tsx` (the window) and `main-view.tsx` (the view and allumiscript.js). `WmpSlider`, `MiniPlaylist`, `useLiveMover` and `wmpGif` come from `components/skins/gorillaz/extras.tsx`.

Album window: `album-view.tsx`, the hanging panels' brushed-aluminium frame (video_back.bmp's rim drawn as a nine-slice border round the black screen; the skin itself stretches that art for the shorter playlist panel) with the bar's own ✕ (closes) and red "i" (flips between the info page and the art) on the right-hand rail and an invisible resize grip; 342×232 (min 300×200), above the bar over the right-hand panel slot, as the drawer opens to the right and the panels hang below (centred above it on phones, where it grows with the stage's smaller scale); opened by clicking the steel-blue title line (given a 13 px height so it takes the click while still empty). The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button).

**Ported**
- The bar with all 13 mapped buttons (hover and pressed sheets), pause covering play while playing, the "i" link, the vertical volume slider (unmutes), the seek bar (blue track, grey fill, invisible 1-px thumb, seeks on release), status / time / duration in the blue display, the steel-blue title line.
- The typing "ALLUMI-JAM" logo and the green light chaser at WMP's frame timing (13 cs and 6 cs frames).
- EQ drawer sliding 263 px out in 500 ms from behind the bar (ten sliders with up/hover/pressed knobs, ±14); playlist panel (the library: album drop-down and tracks, #89A4FF, playing #89E116), video panel (black), visualization panel (click: next preset), each toggled by its sticky button.
- The window is the closed bar rod to rod (view 32..818 × 19..158); the drawer and panels extend beyond it.

**Easter eggs / hidden behaviours implemented**
1. Typing logo and light chaser.
2. The "i" button opens The Melvin Henry Center (Internet Archive, 2011).
3. Empty title line until the first status change (the broken OnLoad), then "Status - Artist - Title"; the doubled title when the playlist changes with media open (rewritten by the next status change).
4. Repeat button starts released whatever the repeat setting; mute button keeps its own pressed state, so moving the volume (which unmutes) leaves it pressed.
5. Invisible seek thumb.
6. The rolling-pin look: the drawer's tab and rod stick out of the bar's right end.

**Deviations**
- "Go get media file" opens the playlist panel (the library) instead of a file dialog.
- No video: the video panel is a black screen.
- `enableSplineTension="false"` needs nothing: the kit's bands are independent anyway.
- The unused `lights.gif` isn't preloaded.
- Chooser preview composed from background.bmp, the drawer's end and the animations (`public/previews/allumi-jam.png`).

**Not verified**: the playlist panel's real WMP look (ITEMSPLAYLIST with a drop-down); WMP's handling of the bogus `<equalizer>` element (assumed ignored).

### Kit migration

Now on the shared kit (2026-12-01): `wmpGif` (`components/wmp/gif-timing`) for the text and lights loops, the drawer's `useMover` (`wmp/motion`), `MiniPlaylist` (`wmp/playlist`) and `WmpSlider` (`wmp/sliders`), all previously imported from gorillaz' folder. Nothing kept local.
