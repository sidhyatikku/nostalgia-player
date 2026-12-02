# TDK Digital MixMaster — WMP skin (Ilmari Heikkinen of TheSkinsFactory for TDK, 2001)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/tdk-mixmaster/source/` (`tdk.wms`, 1811 lines; `tdk.js`, 602 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising. `docs/skin-history.md` has no entry for this skin.

Assets: 87 files: 78 images (35 animated GIFs), 6 hit maps, 2 slider maps, a custom cursor `resize.cur` (dated 1999-12-07), no sounds (`public/skins/tdk-mixmaster/`, manifest `components/skins/tdk-mixmaster/assets.gen.ts`). File dates 2001-10-12 … 10-28; `TDK.wms` 2001-11-08, `TDK.js` 2001-11-30.

A promotional skin for TDK Electronics Corporation (veloCD drives, Tremor speakers, MOJO jukeboxes), by **Ilmari Heikkinen**, the author of the "Portals" skin whose `.wms` rides along inside The Unit (see `the-unit.md` §8.1); `TDK.js` still carries Portals' `toggleRipple()`. A brushed-steel disc with a beige LCD, a ring of lights that pulses while playing, a transport pod on the left, a curved strip of window buttons on the right, and an EQ drawer that slides out from behind the disc. Playlist and "TDK Information" are the same tabbed 157×297 module opened in two windows. No sounds, no hotkeys.

---

## 1. Identity

| Field | Value |
|---|---|
| `<THEME title>` | `TDK Digital MixMaster` (wms:1-6) |
| author | `Ilmari Heikkinen of The Skins Factory`, authorVersion `1.01` |
| copyright | `©2001 TDK Electronics Corporation. All rights reserved.` |
| Script | js:1 "// BEGIN TDK Script"; js:148 "// shamelessly 'borrowed' from the winamp converter .js and xml" (the video functions) |
| Credits page | "Skin Graphics And Programming: Ilmari Heikkinen / Creative Input And Cracking The Whip: Jeff Schader / And a great big thank you to Roman, Löwenadler and Kinwashi, you guys rock." |

**Main window: 610 × 420** (`module_main`): the disc is `main_bg.jpg` 420×420 clipped by `main_bgmask.gif` (white = transparent); the extra 190 px on the right are room for the EQ drawer. No preview image.

### Views

| id | Size | Purpose | Opened by | Closed by |
|---|---|---|---|---|
| `module_main` (wms:9-770) | 610×420 | main player; `onload=init()`, `onclose=shutdown()` (saves prefs) | always | Close (ring) |
| `module_pl` (wms:776-1154) | 157×297 | the module, **Playlist** tab showing | ☰ (pleq #FF0000) → `launchPlaylist()` | its × "Close Playlist" / ☰ |
| `module_info` (wms:1159-1538) | 157×297 | the same module, **Info** tab showing; `onLoad=infoModuleInit()` → `showPage(1)` | ⓘ (ring #0000FF) → `launchInfo()` | its × "Close Info" / ⓘ |
| `module_video` (wms:1542-1809) | 336×353, min 336×353, resizable | video | **auto** on video start (`startVideo`, js:217-223) | its × (pauses video) |

`init()` (js:85-103) closes the video view, `loadPrefs()` (js:310-339), sets the volume, metadata and video state. `loadPrefs` reads `eqStatus` / `plStatus` / `infoStatus` (inverted) and then calls `showEq()` / `launchPlaylist()` / `launchInfo()` once each, which toggles them back: the drawer and windows reopen as they were at the last `shutdown()` (`savePrefs`, js:341-348). Default (no prefs): all closed.

---

## 2. Look

- **Disc**: brushed steel with an outer track of segmented lights, a beige LCD in the middle ("TRACK POSITION" bar, time in Impact, scrolling title, TDK logo), a pod on the left with ⏭ / ⏏ / ⏮, a big ▶, ■ and ⏸ (plus a shuffle cap above and a repeat cap below), two small tabs on the LCD's right (☰ playlist, EQ bars), a curved strip of five buttons on the right edge (⊠ close, ⧉ full mode, ▭ minimize, ✲ visualization, ⓘ info), and at the bottom a curved volume arc with − / + / ◄ (mute) caps labelled VOLUME.
- **Pressed buttons light up**: every `*_down.gif` (3 frames, 5 cs) tints its icon (blue ⏭⏏⏮, green ▶, red ■, yellow ⏸ …); hovers (2 frames) brighten; `*_disabled.gif` grey out unavailable transport buttons.
- **EQ drawer** (`eq_bg.png` 294×134): a beige panel on a curved steel arm, "EQUALIZER" printed vertically, ten thin vertical sliders, EQ ON / PREV / NEXT caps and a small ⊠, with the preset name in big Trebuchet MS on a lower slab.
- **Module** (`info_bg.jpg` 157×297): a tall steel frame with "TDK" on the top bar, a ⊠, a beige page, and two tabs at the bottom (☰ Playlist, ⓘ Info). Playlist colours: text #000000 on the beige `main_playlist_frame.jpg` gradient, playing row #EBE8DC on #4B483C. Info pages: title Trebuchet MS 12 bold #54534E, text Arial 7 (black, labels #54534E, links underlined #000066).

---

## 3. States & modes

### 3.1 Playback decorations
- **Ring of lights** (`ringanim`, wms:68-89; 93,73 · 278×284): `ringanim.gif` (12 frames, 30 + 5×10 cs twice, looping) — the ring's lights glow and fade in two pulses — shown while `wmpenabled:player.controls.pause` (playing).
- **Visualization** (`vis`, 131,169 · 203×93, shaped by `main_vis_mask.gif`; `viseffects` 203×94): `detVis(override)` (js:126-132) shows it when `visOn && (Stop available || override)`. `visOn` starts true, so **the visualization pops up over the lower LCD whenever playback starts** (every play-state change calls `detVis()`, js:119) and disappears when stopped. The ✲ ring button flips it: `visOn = !viseffects.visible; detVis(true)` (the override shows it even when stopped). Clicking the visualization → `viseffects.next()`. A video start sets `visOn = false` for good (js:219).

### 3.2 EQ drawer
`showEq()` (js:252-258): `eq.moveTo(316,260,200)` if `eqStatus` is false, else `moveTo(30,80,200)`; the subview's `onEndMove = chkEq()` (js:260-263) flips `eqStatus` and sets `eq_sub.visible = eqStatus`. So the drawer slides out empty in 200 ms from behind the disc (z 0) to the lower right and its controls appear when it arrives; closing slides it back with the controls still showing, and they vanish at the end. At start-up the move is zero-distance when the drawer stays closed (its end event still fires).

### 3.3 Module windows
`launchPlaylist()` (js:242-250) / `launchInfo()` (js:230-240) toggle a flag in the **main view's** script and open or close the view. The module's own × runs `view.close()` in the module's script and doesn't touch that flag (§8.6).

Inside a module, the tabs swap two areas: Playlist (`playlistwindow` + "Playlist" title) and Info (`content_bg` + an ⓘ title that is a button "Info Menu" → page 1). The tab for the area already showing is disabled (`info_buttons_disabled.gif`).

### 3.4 Info pages (`showPage`, js:556-565)
Ten pages (`pageArray`, `titleArray`, `bigTextArray`, `linkTextArray`, `linkURLArray`, `imageArray`, js:382-516). "Previous Page" / "Next Page" wrap around (js:567-585). Each page layers: title; `content_big` (labels, #54534E, z1); `content_text` (black, z2); `content_image` (z3, passThrough); `content_links` (underlined, z3); and a 13-row link map (`info_linkmask.gif`, one 12-px row per text line, `#000000`…`#0C0000`) whose rows are enabled per page (`makeLinks`).

| # | Title | Content | Links |
|---|---|---|---|
| 1 | Menu | General: Company Overview / Products; Reviews: Tremor Multimedia Speakers / veloCD; Contact: Links / Contact Information / Credits | rows 1, 2, 5, 6, 9, 10, 11 → pages 2, 3, 4, 6, 8, 9, 10 |
| 2 | Overview | "TDK Electronics Corporation was established in 1965 …" | |
| 3 | Products | veloCD drives, Tremor speakers, MOJO CD-MP3 jukeboxes, CD-R/RW, DVD | |
| 4 | Reviews | Tremor photo; "Got the shakes? …" — Sound & Vision | |
| 5 | Reviews | Tremor photo; "Tremor sounds like a $1,000 investment …" — The Oregonian | |
| 6 | Reviews | veloCD drive photo; "… one of the best in the field …" — PC World | |
| 7 | Reviews | the veloCD box (full page) | |
| 8 | Links | Main TDK Web Site: www.tdk.com; TDK eStore: www.tdkestore.com | rows 1, 4 |
| 9 | Contact Info | Customer Service 1.800.835.8273, Technical Support 1.800.835.8326, TDK Electronics Corporation, 901 Franklin Avenue, Garden City, NY 11530 | |
| 10 | Credits | §1, with `info_pics_kigsig.gif` (Ilmari's blinking pixel-art self-portrait over "THE SKINS FACTORY") | rows 11, 12 → theskinsfactory.com |

---

## 4. Intro / animations

| Animation | Frames | Authored | WMP | Notes |
|---|---|---|---|---|
| `main_introanim.gif` (123,121 · 221×187, z3, passThrough) | 27, once | 20, 5×17, 30, 5×8 cs | ≈2.1 s | a TDK disc logo throws out rings, everything fades to white, then the LCD ("TRACK POSITION", TDK logo) fades in; **the last frame is fully transparent**, uncovering the live display |
| `ringanim.gif` | 12, loop | 30,10,10,10,10,10 ×2 | ≈1.6 s | §3.1 |
| `info_pics_kigsig.gif` | 2, loop | 25 cs | | credits avatar blinking |
| `*_hover.gif` / `*_down.gif` | 2 / 3, once | 5 cs | ≈62 ms/frame | button lights (§2) |
| `eq_close_hover.gif`, `info_nextpage_hover.gif`, `info_prevpage_hover.gif` | 6, **loop** | 5 cs | | blinking while hovered |

The intro plays once when the main view loads. No sounds.

---

## 5. Sounds

None.

---

## 6. Controls map

### module_main
| Control | Pos / size | Images / map | Action |
|---|---|---|---|
| disc | 0,0 · 420×420 | `main_bg.jpg` clipped by `main_bgmask.gif` (a disabled button) | drag |
| **TDK logo hotspot** | 190,269 · 77×18 (button with no image) | – | `player.launchURL('http://www.tdk.com')`, hand cursor, **no tooltip** |
| `metadata` text | 172,150 · 110 | Tahoma 8 bold black, left, scrolling 100 ms / 4 px | "author - name" (+ 10 spaces when it scrolls) (`updateMetadata`, js:269-292) |
| `time` text | 198,133 · 60 | Impact 12 black, centred | `currentPositionString` |
| position customSlider | 135,160 · 187×14 | `main_pos.gif` **27 frames stacked vertically** (a dark fill along "TRACK POSITION"), `main_pos_map.gif` | max = duration; mouse-up seeks; tooltip "Position" |
| pleq group (z2) | 308,177 · 25×77 | hover / down only, `main_pleqbuttons_mask.gif` | #FF0000 ☰ "Playlist" → `launchPlaylist()`; #00FF00 "Equalizer" → `showEq()` |
| shuffle (z5) | 38,157 · 52×21 | hover / down / disabled only, clip `main_shuffle_mask.gif`; sticky | `shuffleClick()`; "Click to turn Shuffle Mode ON" / "…OFF" |
| repeat (z5) | 38,253 · 52×21 | same, `main_repeat_*`; sticky | **`shuffleClick()`** (§8.4); "Click to turn Repeat Mode ON" / "…OFF" |
| cbuttons group (z5) | 15,178 · 102×75 | hover / down / disabled only, `main_cbuttons_mask.gif` | #00FF00 ▶ play, #FF0000 ⏭ next, #FFFF00 ⏮ prev, #0000FF ⏸ pause, #00FFFF ■ stop (stock elements, `wmpenabled`), #FF00FF ⏏ "Open File" (`openDialog`) |
| ring group (z5) | 327,128 · 75×212 | hover / down / disabled, `main_ring_mask.gif` | #FF0000 ⊠ Close; #FFFF00 ⧉ "Return to Full Mode"; #00FF00 ▭ Minimize; #00FFFF ✲ "Show Visualization" (§3.1); #0000FF ⓘ "TDK Information" → `launchInfo()` |
| volume buttons (z5) | 228,359 · 82×30 | hover / down / disabled, `main_volbuttons_mask.gif` | #FF0000 − "Decrease Volume" (`decVol`: −7, floor 0), #00FF00 + "Increase Volume" (`incVol`: +7, cap 100) — both unmute and are disabled at 0 / 100; #FFFF00 ◄ "Mute" (sticky, `mute()`) |
| volume customSlider (z3) | 229,327 · 107×48 | `main_vol.gif` **15 frames stacked vertically**, `main_vol_map.gif`, **`min=100 max=0`** (frame 0 = full) | volume, unmutes, re-enables − / +, pops the mute cap up; "Volume" |
| vis (z1) | 131,169 · 203×93 | §3.1 | click → next visualization |
| intro (z3) | 123,121 | §4 | – |
| EQ drawer (z0) | 30,80 ↔ 316,260 · 294×134 | §3.2 | – |
| → `eq1..eq10` | 114+14n, 11 · 4×50 | track `main_eq_slider.gif`, thumb `main_eq_knob.gif`, borderSize 6, vertical | gain **−10..10** (WMP's range is ±14), "Graphic equalizer control" |
| → EQ ON | 62,66 · 48×13 | hover / down / hoverDown only, sticky | `eqsettings.enable` toggle; "Enable Equalizer" / "Disable Equalizer" |
| → PREV / NEXT | 194,66 / 227,66 · 32×13 | hover / down only | previous / next preset |
| → ⊠ | 256,11 · 11×10 | hover (looping blink) / down | `showEq()` "Close Equalizer" |
| → preset name | 54,95 · 139×30 | Trebuchet MS 18 bold #54534E, centred | `currentPresetTitle` |

### module_pl / module_info (157×297)
`info_bg.jpg` clipped by `info_bgmask.gif`; × at 117,0 (20×25, hover / down only; "Close Playlist" / "Close Info"); tab group at 19,254 (119×43; #FF0000 "Playlist", #FFFF00 "Info"); Playlist area: title `info_playlist.gif` (20,25), playlist at 8,55 · 141×175 (`columnsVisible=false`, columns Name / Time, drop-down and edit buttons); Info area (8,51 · 141×197): title button `info_info.gif` (20,25) "Info Menu", page layers (§3.4), "Previous Page" (7,182) / "Next Page" (74,182) (62×15, blinking hover; double-click works too).

---

## 7. Media features

Transport, open file, seek, volume (arc, ±7 buttons, mute), shuffle (and a broken repeat), scrolling "artist - title", elapsed time, ten-band EQ (±10) with presets and on/off, a visualization over the LCD, a playlist, a video window (§9).

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Power-on intro** (§4): the TDK disc logo's rings, a white-out, then the LCD fading in, once per load.
2. **Breathing ring of lights** while playing (§3.1).
3. **Hidden TDK hotspot** (wms:56-66): the TDK logo printed under the LCD (190,269) is an invisible button that opens www.tdk.com, with a hand cursor and no tooltip.
4. **The repeat cap toggles shuffle**: the repeat button's `onClick` is `shuffleClick()` (wms:307; the shuffle button's is the same, wms:279), not `repeatClick()` (js:294-300, never used). Its own "down" art just flips with each click (sticky; its `down` binding is a one-off `JScript:` expression read at load), so repeat is never turned on, shuffle flips instead, and the shuffle cap's art (also bound once) no longer matches the real shuffle state.
5. **Mute cap drift**: the ◄ cap is sticky with a one-off `down`; − / + / the arc pop it back up and unmute, but nothing else re-syncs it.
6. **Double-click to reopen**: closing the playlist or info window with its own ⊠ leaves `plStatus` / `infoStatus` true in the main view, so the next ☰ / ⓘ click only "closes" the already-closed window; a second click opens it. The stale flag is also what `shutdown()` saves, so a window closed by its ⊠ reopens at the next start.
7. **Playlist ⇄ Info in one window**: both windows are the same module with Playlist / Info tabs, so you can have two Info windows (or two playlists) side by side.
8. **Visualization ambush**: the vis pops up over the LCD whenever playback starts (or pauses) and vanishes on stop; ✲ toggles it (and can force it on while stopped); clicking it cycles presets.
9. **EQ drawer** slides out from behind the disc (§3.2); its sliders only reach ±10 dB.
10. **Volume ±7**: the − / + caps step by 7 and grey out at 0 / 100.
11. **Info pages**: ten pages with wrap-around paging; the Menu's links; the Credits page with Ilmari Heikkinen's blinking pixel avatar and a thank-you to "Roman (Alfonso Roman, The Unit), Löwenadler and Kinwashi"; both rows of "THE SKINS FACTORY" link to theskinsfactory.com.
12. **Leftovers from "Portals"**: `toggleRipple()` (js:58-83) drives `ripple_button`, `vis`, `visbuttons` — the Portals skin's ripple toggle; none of those exist here and nothing calls it. `rippleStatus`, `playlistStatus`, `eqTop/eqLeft`, `videoWinOpen` are unused globals.
13. **Dead code**: a commented-out bitrate text and its script (wms:128-143, js:283-291); `launchInfo` recurses only if `theme.closeview()` returns true, which it never does (js:233); `SnapToVideo` writes `vidinfo`, which doesn't exist; content-page constants `OVERVIEWPG`… and `CONTENTLENGTH` are unused; `module_pl` sets `content_image.height=152` vs `0` in `module_info`.
14. **Unreferenced images**:
    - `info_pics_mojo.gif` (125×86, the MOJO CD-MP3 jukebox): a **cut review page**; the Products page still advertises MOJO, but no review or image slot uses it.
    - `main_cbuttons.gif` (102×75): the transport pod's normal-state art; the group has no `image`, because the same art is already in `main_bg.jpg`.
    - `video_bg.jpg` / `video_bgmask.gif` (336×314): an earlier one-piece video window, replaced by the 9-slice frame.
15. **Custom cursor**: `resize.cur` (1999) on the video window's resize grip only.
16. **Video window** (not reachable with audio): opens itself and turns the visualization off for the rest of the session (`visOn=false`), hides the ring of lights; click the video to cycle zoom 50 / 100 / 200 %; a drawer with brightness / contrast / hue / saturation (click a label row to reset); its × pauses rather than stops.

---

## 9. Runtime requirements

- Buttons with no `image` (hover / down / disabled only), clipped by `clippingImage`; an image-less button as an invisible hotspot.
- `customSlider` with vertical strips and an inverted range (`min=100 max=0`).
- `subview.moveTo` with `onEndMove`, including a zero-distance move.
- Sticky buttons whose `down` is a one-off `JScript:` expression (not `wmpprop`), `enabled="jscript:…"` likewise.
- `visible="wmpenabled:player.controls.pause"` and `visible="wmpprop:viseffects.visible"` bindings.
- Word-wrapped TEXT with `\n` line breaks; buttongroup link rows over text.
- `player.launchURL`, `theme.openDialog`, `theme.openview/closeview`, `eqsettings.*`, `mediacenter.*`, `vidset.*`; preferences `eqStatus`, `plStatus`, `infoStatus`, `videoStatus`.
- Fonts: Tahoma 8 bold, Impact 12, Trebuchet MS 12/18 bold, Arial 7.

---

## 10. Web-port notes

1. No sounds: the intro can run as soon as the images are in.
2. Clip `main_bg.jpg` with `main_bgmask.gif`'s region and `info_bg.jpg` with `info_bgmask.gif`'s; clip the visualization to `main_vis_mask.gif`'s.
3. The strip slider must support stacked frames and an inverted range.
4. Port the one-off `down` bindings literally (local sticky state seeded from the player at mount) to keep §8.4-8.5.
5. Keep `plStatus` / `infoStatus` separate from whether the window is actually open (§8.6), and persist them as `shutdown()` did.
6. EQ drawer: timer-based end of move (200 ms), contents shown on arrival.
7. Info text: 12-px lines so the link rows line up with the text.
8. Video window left out (and with it `resize.cur`). "Open File" → the library.
9. Dead links → `https://web.archive.org/web/2001/<url>` (tdk.com, tdkestore.com, theskinsfactory.com).

---

## Port notes

Ported 2026-12-01 to `components/skins/tdk-mixmaster/` (`index.tsx`, `main-view.tsx`, `module-view.tsx`, `pages.ts`, `art.ts`, `extras.tsx`), using `StripSlider`, `wmpTimed` and `openLink` from `components/skins/the-unit/extras.tsx`. Preview: `public/previews/tdk-mixmaster.png` (the disc through its mask).

Album window: the video window's frame (`album-view.tsx`; `module_video`'s eight slices, ⊠ and `resize.cur` grip, with the drawer tab's ▼ flipping between info and art under its "VIDEO CONTROLS" label relettered "ALBUM ART" / "ALBUM INFO"; the info module's beige page and colours), 336×313 and resizable, right of the disc in the EQ drawer's room (under it on phones, album first), opened by clicking the LCD's scrolling title.

**Ported**
- Main window (610×420): the masked disc, the transport pod (image-less group: hover / pressed / disabled states only, stock enabled rules), shuffle and repeat caps, ring buttons (close / full mode = skin chooser / minimize / visualization / info), volume arc (15 stacked frames, inverted range), − / + (±7, disabled at 0 / 100) and the sticky mute cap, the 27-frame position strip (seeks on release), scrolling "artist - title" (padded when it scrolls), Impact time, the ring of lights while playing, and the visualization popping up over the LCD while playing / paused (shaped by `main_vis_mask.gif`, click for the next preset, ✲ toggles it, even while stopped).
- The intro (`main_introanim.gif`, once on load, ending transparent); all GIFs re-timed to WMP's 1/64 s tick.
- EQ drawer: `showEq` / `chkEq` literally (200 ms slide, end of move on a timer, contents shown on arrival and hidden after the slide back), `loadPrefs`' inverted-then-toggled start-up (a drawer left open slides out again on load), ten ±10 sliders, PREV / NEXT, EQ ON (sticky), the blinking ⊠, the big preset name.
- Playlist and TDK Information windows as one tabbed module (each can switch tabs), the module's own ⊠, the library in the Playlist tab, and all ten info pages from `tdk.js` (titles, labels, text, images, underlined links on the 12-px link-map rows, menu sub-page links, wrap-around paging, "Info Menu").
- `plStatus` / `infoStatus` / `eqStatus` persist, as `shutdown()` saved them.

**Easter eggs implemented (how to trigger)**
1. Power-on intro: load the skin.
2. Ring of lights: press play.
3. Hidden TDK link: click the TDK logo under the LCD (hand cursor, no tooltip).
4. Repeat cap flips shuffle: click the cap under the pod (⟲); its art toggles, repeat never turns on, shuffle flips, and the shuffle cap above it doesn't follow.
5. Mute cap drift: the ◄ cap stays down until − / + / the arc pops it up.
6. Double-click to reopen: close the playlist with its own ⊠, then press ☰ on the disc: nothing; press again: it opens.
7. Visualization ambush: press play (it covers the LCD's lower half); ✲ on the ring toggles it; click it for the next preset.
8. EQ drawer: the bars tab right of the LCD (or ⊠ on the drawer to close).
9. Credits: ⓘ on the ring → Menu → Credits (Ilmari's blinking avatar; "THE SKINS FACTORY" links to the archived site); Products still mentions the MOJO jukebox whose review page was cut.

**Deviations**
- Video window left out, so `resize.cur` (used only on its resize grip) never shows; "Open File" opens the library.
- The playlist starts open with no saved state (the original started with both modules closed), because it is the library. Window placement is mine.
- `eqsettings.enable` is kept as this skin's own preference (`eqEnable`, default off); the shared EQ state has no on/off.
- The module's playlist is the kit's `PlaylistControl` on a flat #d2d0c4 (the `main_playlist_frame.jpg` gradient's centre colour), with a header row (`columnsVisible=false` isn't available) and no edit buttons.
- Clipping masks of the shuffle / repeat caps aren't applied (the caps take the mouse on their whole 52×21 box).
- − / + enablement is computed live from the volume rather than updated only by the skin's own handlers (same result inside this app).

**Kit gaps worked around locally**: `extras.tsx` `blank()` (transparent stand-in image for image-less buttons) and `WrapText` (word-wrapped text with "\n" and a fixed line pitch); `StripSlider` gained inverted ranges in `the-unit/extras.tsx`.

**Not verified**: the exact look of the disc's dark ring gaps at the browser's scaling (they're in `main_bg.jpg`); Trebuchet MS / Impact fallbacks on systems without them; the archived tdk.com / tdkestore.com pages.

### Kit migration

`extras.tsx` is gone: `blank(w, h)` buttons are kit `ImageButton`s without an image (`w` / `h`), and `WrapText` is the kit `WrapText` (`font="Arial"`, `fallback="Arial, Tahoma, sans-serif"`, `preserveBreaks`, `linePx={12}`). No longer imports from `the-unit`: `StripSlider` → kit `CustomSlider` (the inverted `min={100} max={0}` volume arc works as before), `wmpTimed` → `gif-timing` `wmpTimedImages`, `openLink` → `links`. The EQ drawer's move is the kit `useMover` (200 ms, end of move on a timer even for a zero-distance move; the end event is now dropped on unmount instead of its timer being cleared, same result).
