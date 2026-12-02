# Tomb Raider: The Cradle of Life (WMP 9 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`, `readme:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/tomb-raider-2/source/` (`tombraider.wms`, 325 lines; `tombraider.js`, 157 lines; `readme.txt`, 106 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `tomb-raider-2.wmz` (files dated 30 Jun – 8 Jul 2003). No sounds; one missing cursor (`resize.cur`).

---

## 1. Identity

| Field | Value |
|---|---|
| theme title | `TombRaider` (wms:2), no id |
| author | `Petrol Designs` (wms:3; readme: "All original graphics and design are ©2003 by Petrol Designs", http://www.petroldesigns.com) |
| copyright | `(c) 2003 Paramount Pictures - All Rights Reserved` |
| readme | "Tomb Raider - The Cradle of Life / Official Windows Media Player Skin for Tomb Raider", visit http://www.tombraidermovie.com, "Skin Completed on 07/07/03"; ASCII-art Petrol Designs logo, "COMBUSTIVE DESIGN INNOVATIONS" (readme:1-104) |
| scriptFile | none on the views: the theme loads `tombraider.js` by name (same-named .js auto-loads) |

**Views** (only the main view has an id-less tag; it is the start view):

| view | size | notes |
|---|---|---|
| main | 343×351 art (`width="543" height="551"`, wms:13) | mainwindow.bmp, `clippingColor="#ff0000"`; the declared size is 200 px larger than the art in each direction, but the window is cut to the background's shape, so only the 343×351 picture exists |
| `viewPL` | 325×296, resizable, min 309×174 | playlist in a chrome frame (wms:144-171) |
| `viewVid` | 325×296, resizable, min 309×274 | video (wms:174-204) |
| `viewEffects` | 325×296, resizable, min 309×174 | visualization (wms:206-235) |
| `viewEQ` | 414×230 (eq.bmp) | equalizer + SRS + balance (wms:237-299) |
| `links` | 372×254 (links.bmp) | "web links" card with Lara Croft (wms:301-323) |

## 2. Look

A chrome **machine** in the style of the film's artifact hunt: a ring of white chrome with mechanical arms and cables cradles a **burning golden orb** stamped with the "LARA CROFT TOMB RAIDER – THE CRADLE OF LIFE" logo; a small green LCD shows the time; orange LED arcs on the left (volume) and right (seek) of the ring; square chrome keys around the ring (transport, window buttons, view buttons). Pressed keys darken (down.bmp); there is no hover art except the glowing logo.

Side views share a chunky white chrome frame with rounded corners and an orange dot close button (green on hover, grey pressed). The EQ is a white chrome panel with ten orange LED bars on a grid, WOW / TruBass bars, a balance groove, round SRS and "III" (reset) buttons. The links card is a movie still of Lara (Angelina Jolie) by the sea with the logo, and gold link text.

## 3. States & modes

### 3.1 The burning orb

`<subview left="73" top="74" visible="wmpenabled:player.controls.pause" backgroundImage="Orb.gif">` (wms:25-27): the orb animation (25 frames × 10 cs, looping, keyed #ff0000) covers the still orb **only while pause is available, i.e. while playing**. Paused or stopped, the sun stops burning.

### 3.2 Side views

Each opens with `theme.openView(id)` from a key on the ring; each `onLoad` stores `<x>Viewer = "true"` and each close button stores `"false"` then closes. `skin_init()` (js:5-12) reopens at load every view whose preference is "true": `plViewer`, `videoViewer`, `visViewer`, `EQViewer`, `webViewer`.

The resizable views restore their size in `onLoad` (`loadPlPrefs` / `loadVisPrefs` / `loadVidPrefs`, js:69-142) and save it in `onClose` (`savePlPrefs` / `saveVisPrefs` / `saveVidPrefs`, js:90-147). Size keys: `PlaylistWidth/Height`, `visWidth/Height`; the video view **loads** `VidWidth/Height` but **saves** into `visWidth/Height` (js:117-120), so it never remembers its own size and overwrites the visualization window's.

### 3.3 Links card: Showtimes

"Showtimes" shows two sub-links, MOVIEFONE and FANDANGO (`text1`, `text2`, hidden at load) and then calls `showShowtime()`, which doesn't exist (wms:315). Hovering any other link hides them again (`onmouseover`, wms:307-320); clicking either sub-link hides both and opens its site.

## 4. Intro/outro & animations

- No intro, no timers. `skin_exit()` is empty.
- Orb.gif loops (25 × 10 cs ≈ 2.7 s per cycle in WMP's 1/64 s ticks) while playing.

## 5. Sounds

None.

## 6. Controls map

### Main view (map.bmp regions, abs coordinates)

| colour | box | action | tooltip |
|---|---|---|---|
| #ff7e00 | 43..94 × 269..327 | `player.controls.play()` | "Play" |
| #e4ff00 | 84..141 × 294..345 | `pause()` | "Pause" |
| #48ff00 | 137..195 × 309..349 | `next()` | "Next" |
| #ff0000 | 0..30 × 199..261 | `previous()` | "Prev" |
| #ff3c00 | 15..57 × 238..298 | `stop()` | "Stop" |
| #0006ff | 72..97 × 222..252 | `view.minimize()` | "Minimize" |
| #0072ff | 41..56 × 180..208 | `view.close()` | "Close" |
| #0048ff | 52..73 × 201..234 | `view.returnToMediaCenter()` | "Return to Full Mode" |
| #00ffd8 | 253..292 × 281..324 | `theme.openView('viewEQ')` | "Equalizer" |
| #7e00ff | 99..126 × 239..267 | `theme.openView('links')` | "Weblinks" |
| #ff00c6 | 169..197 × 257..276 | `theme.openView('viewEffects')` | "Visualizer" |
| #00d8ff | 285..319 × 259..306 | `theme.openView('viewPL')` | "Playlist" |
| #de00ff | 132..160 × 251..275 | `ShowGallery()` — **undefined** | "Repeat Song" |
| #00ff5a | 217..259 × 296..337 | `openFile()` (dialog, then play) | "Open File" |

The buttongroup has only `downImage="down.bmp"` (no image, no hover) and `zindex="1"`; plain BUTTONELEMENTs, so every key is always enabled.

| control | pos | size | notes |
|---|---|---|---|
| orb | 73,74 | 202×190 | §3.1 |
| `timer` CURRENTPOSITIONTEXT | 109,205 | auto | Arial Bold 12 pt #FFFF00 on the green LCD; empty when stopped |
| `metadata` text | 84,157 | w170 | in a 271×176 subview; Arial Bold 12 pt black, centred; "Artist -- Title" (`UpdateMetadata()`, js:29-44, on load and every open/play-state change); `scrolling = textWidth > width`, 1 px per step (`scrollingDelay="8"` is under WMP's 30 ms minimum, so 85 ms) |
| logo button | 116,109 | no image (§8.1) | hover logohov.bmp (117×52, the logo glowing), click `player.launchURL('http://www.tombraidermovie.com/')` |
| `dialvol` customslider | 18,196 | 161×116 | volumeComp.bmp (12 frames) + volumemap.bmp, key #ff0000: the left LED arc |
| `seek` customslider | 213,248 | 96×58 | seekcomp.bmp (18 frames) + seekmap.bmp: the right LED arc; seeks on drag end |
| `video` | – | – | hidden; `onvideostart` opens `viewVid` |

### viewPL / viewEffects / viewVid frame (W×H)

| piece | pos | size | z |
|---|---|---|---|
| f_top_left | 0,0 | 164×138 | 5 |
| f_left_s (tiled) | 0,138 | 40 × (106 + H − 296) | 4 |
| f_bot_left | 0,H−140 | 162×140 | 5 |
| f_bot_s (tiled) | 112,H−49 | (100 + W − 325) × 49 | 4 |
| f_bot_right | W−155,H−140 | 155×140 | 5 |
| f_right_s (tiled) | W−41,131 | 41 × (101 + H − 296) | 4 |
| f_top_right | W−152,0 | 152×131 | 5 |
| f_top_s (tiled) | 154,0 | (35 + W − 325) × 40 | 4 |
| close | W−42,2 | 15×14 | 20; closebuttonreg / hov / closebutton.gif; "Close" |
| resizer | W−30,H−29 | 30×29 | 20; `view.size('bottomright')`, `cursor="resize.cur"` (missing file), `onkeydown="viewResizer(event)"` (undefined), tooltip "Resize - [use mouse or arrow keys]" |
| content | PL 34,39 (W−67)×(H−84); vis/vid 31,38 (W−64)×(H−85) | | black |

Playlist (wms:165-169): columns Name / Artist / Album / Time, visible headers, sortable, editable, drop-down; text #ffe988, playing white on #461919. Visualization (wms:228-230): an EFFECTS with no click handler and no preset buttons anywhere.

### viewEQ (414×230, eq.bmp, `clippingColor="#ff0000"`)

| control | pos | size | notes |
|---|---|---|---|
| close | 354,12 | 15×14 | stores `EQViewer = 'false'` |
| `eq1..eq10` | subview 6,15 + x 62,80,96,112,128,144,162,178,195,211, y 45 → abs 68..217, 60 | 14×106 each | vertical −20..20, borderSize 10, `foregroundImage="eqbarfull.bmp"` (bright bar) revealed from the bottom (`slide="false"`), `thumbImage="thumb.bmp"` (1×1 key red: **invisible thumb**); `onPositionChange` → `setEqBand(n, value)` → `eq.gainLevels(n) = value` (js:149-151). Spacing is uneven (16-18 px) |
| `balance` balanceSlider | 264,107 | 103×20 | borderSize 4, thumb thumb2.bmp (6×10 orange tick), −100..100 |
| `wowEffect` | 263,37 | 106×14 | eqbarfull2.bmp revealed from the left, invisible thumb, 0..100, enabled only with SRS on |
| `truBass` | 263,69 | 106×14 | same |
| buttongroup (eqmap.bmp; hover eqhov, down eqdown) | | | #ff0000 ◄ previous preset (89..101 × 175..183), #f6ff00 ► next preset (200..211 × 175..183), #ffcc00 SRS (sticky, `down="wmpprop:eq.enhancedAudio"`, toggles), #002aff "III" reset (`eq.reset(); balance = 0`) |
| `pretitle` | 116,172 | w73 | `eq.currentPresetTitle`, Arial Bold 8 pt #7C7C7C, centred |

### links (372×254, links.bmp)

Close at 330,2 (stores `WebViewer = 'false'`; preference names are case-insensitive). Gold texts (#FCF49D, hover #F9F6E8, Arial Bold 10 pt) over black copies 1 px right/down:

| text | pos | action |
|---|---|---|
| Official Website | 198,116 | http://www.tombraidermovie.com/ |
| Showtimes | 198,130 | show MOVIEFONE / FANDANGO (§3.3) |
| MOVIEFONE (8 pt) | 280,132 | http://www.moviefone.com/showtimes/movie.adp?movieid=14228 |
| FANDANGO (8 pt) | 280,144 | http://www.fandango.com/movie_page.asp?mv=64426 |
| MSN Music | 198,144 | http://entertainment.msn.com/netcal/?netcal=101 |
| Windows Media Player / 9 Series | 198,158 / 293,172 | http://go.microsoft.com/fwlink/?LinkId=17562 |

## 7. Media features

Transport, volume and seek arcs, elapsed time, artist/title line, playlist window (the library), visualization window, 10-band EQ with presets, SRS WOW (WOW / TruBass), balance, video window. No shuffle/repeat (the "Repeat Song" key is dead, §8.3), no mute.

## 8. Easter eggs & hidden behaviours (exhaustive)

No key handlers, timers, counters or random behaviour.

1. **The whole middle is a link.** The logo button (wms:42) has no `image` and no size. WMP makes a picture-less BUTTON 192×192 (measured), so the area from 116,109 to 308,301 (the orb, the LCD and the inner ring) shows the glowing logo on hover and opens tombraidermovie.com on click, wherever no key or slider sits on top.
2. **The sun burns only while music plays** (§3.1).
3. **The dead "Repeat Song" key** (↻, wms:110-113) calls `ShowGallery()`, which doesn't exist (probably a gallery view dropped from the template). It shows its pressed art and nothing happens.
4. **Showtimes sub-links** (§3.3): MOVIEFONE and FANDANGO appear only after clicking "Showtimes" and vanish when you hover another link.
5. **Fixed visualization.** The visualizer window has no click handler and no buttons, so it shows whatever WMP's current visualization is.
6. **Invisible EQ thumbs.** The EQ, WOW and TruBass sliders use a 1×1 key-red thumb: only the lit bar shows the value. WOW and TruBass are blank until SRS is on (disabled sliders draw no foreground).
7. **A preset that isn't.** eqhov.bmp and eqdown.bmp were cut from a screenshot showing "◄ TRANCE ►" in the preset window, but they only ever show inside the hovered or pressed button's region, so "TRANCE" (not a WMP preset) never appears.
8. **Lying resize tooltip.** "Resize - [use mouse or arrow keys]", but `viewResizer()` is undefined (and `resize.cur` isn't in the archive), so only the mouse works.
9. **Remembered windows.** Side windows reopen at load if they were open when the skin closed, at their saved size (except the video window, §3.2).
10. **Oversized main view.** `width="543" height="551"` vs the 343×351 art (wms:13).
11. **Video auto-opens** its window (`checkVideoPlayerState()`, js:46-60, and the hidden `<video onvideostart>`, wms:140); closing it stops playback (`closevid()`, whose missing braces make `g_vswitch=0` unconditional, js:62-66). Video only.
12. `setColumnResizeMode` on a video (`vidFrame`) and an effects element (`visFrame`) throws at the end of `loadVidPrefs` / `loadVisPrefs` (after the sizes are restored). `tootip="Volume"` / `tootip="Seek"` (sic) give the arcs no tooltip. `max` is given twice on the seek slider (wms:131-133).
13. **Unused images** (checked against string-built names: the js builds none):
    - `orbmap.bmp` (250×235): a red square with a white disc, the shape of the orb; probably meant as its `clippingImage`.
    - `seek.bmp` (96×58) and `volume.bmp` (161×116): single frames of the two LED arcs, the stills the customslider strips were built from.

## 9. Runtime requirements

- `theme.openView`, `loadPreference` / `savePreference` (case-insensitive names), `openDialog`, `view.size('bottomright')`, `view.width/height` set from strings.
- Predefined CURRENTPOSITIONTEXT and BALANCESLIDER; buttongroup with only a down image; `wmpenabled:` on a subview's `visible`; `wmpprop:` on `enabled` and on a sticky `down`.
- EQUALIZERSETTINGS `gainLevels(n) = v` (JScript parameterized assignment), `enhancedAudio`, `truBassLevel`, `wowLevel`, presets.
- A picture-less BUTTON's default 192×192 hit box.

## 10. Web-port notes

- Main window 343×351; side windows as separate SkinWindows (compact: one at a time under the main window).
- "Open File" opens the playlist window (the library).
- Dead 2003 links → Internet Archive.
- Video window left out (music only).

## Port notes

Hand-ported to `components/skins/tomb-raider-2/` (2026-12-01): `index.tsx` (windows and the `<x>Viewer` preferences), `main-view.tsx` (the machine), `side-views.tsx` (the shared resizable frame, playlist, visualizer, equalizer), `links.tsx` (the web-links card and the archived URLs). `WmpSlider` and `wmpGif` come from `components/skins/gorillaz/extras.tsx`.

Album window: the playlist's chrome frame and close button (`side-views.tsx` `AlbumView`; the frame's size keys are now optional, so the album's size isn't saved), 340×310 (min 309×174) left of the machine (where the closed-by-default Weblinks window also opens; no other side window starts open here), opened by clicking the black "Artist -- Title" line. That click is a box over the line's 170×18 (`main-view.tsx`): the line itself stays under the burning orb and the 192×192 logo hotspot, which keeps the rest of the orb. Unlike the original's view keys (`theme.openView`, open only), the line toggles. The frame has no spare buttons, so the cover click flips between info and art. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

**Ported**
- Main window at its real 343×351: the 14 keys with their pressed art, the two LED-arc customsliders (volume, seek on release), the yellow elapsed time seen through the orb's LCD hole, the black "Artist -- Title" line (scrolls 1 px per step when wider than 170 px), the burning orb while playing.
- Playlist and visualizer windows in the eight-slice chrome frame, resizable from the corner grip (min 309×174), with their sizes stored under the original keys (`PlaylistWidth/Height`, `visWidth/Height`); the playlist is the library (pale-yellow #ffe988 text, playing white on #461919, Title/Artist/Length columns, Album when wide).
- Equalizer window: ten bright bars rising from the bottom with invisible thumbs (±20, uneven spacing as authored), balance, SRS toggle with WOW and TruBass bars that only appear while SRS is on, preset ◄ ►, "III" reset (EQ and balance), grey preset name.
- Links card with gold/black double texts and hover colour.
- `skin_init()`: each side window reopens at load if it was open (prefs `plViewer`, `visViewer`, `EQViewer`, `webViewer`).

**Easter eggs / hidden behaviours implemented**
1. The 192×192 logo hotspot: hover anywhere over the orb and inner ring (116,109 to 308,301, wherever no key or slider is on top) to light the logo; click to open tombraidermovie.com (Internet Archive, 2003).
2. The sun burns only while playing.
3. "Repeat Song" presses and does nothing (`ShowGallery()` is undefined).
4. Showtimes reveals MOVIEFONE / FANDANGO, which vanish when you hover another link.
5. No way to change the visualization from the visualizer window (no handler, no buttons).
6. The resize grip ignores the arrow keys its tooltip promises.

**Deviations**
- "Open File" opens the playlist window (the library).
- No video window (and so none of its size-pref mix-up).
- Side windows open next to the main window (WMP used each view's last position); compact screens show one at a time under it.
- Sizes are stored as they change (WMP stored them when a window closed).
- All links go to Internet Archive snapshots (2003).
- Chooser preview is mainwindow.bmp itself (the full main window).

**Not verified**: the 192×192 hit box of an image-less button that has a hoverImage (measured for picture-less buttons in general); the exact foreground placement of the 12 px WOW/TruBass bar in its 14 px slider (drawn at the top).

### Kit migration

Now on the shared kit (2026-12-01): `wmpGif` (`components/wmp/gif-timing`) for the orb and `WmpSlider` (`wmp/sliders`) for the EQ / balance / WOW / TruBass sliders, previously imported from gorillaz' folder; the 2003 link URLs use `archiveUrl` (`wmp/links`), and the links' hover handlers use `SkinText`'s `onHover` instead of wrapper divs. Kept local: the mouse-only frame resizer (the kit `ResizeGrip` adds arrow keys and a resize cursor, which this skin's broken `viewResizer` / missing `resize.cur` never had) and the picture-less logo button (the kit `ImageButton` would add a tooltip where the original has none).
