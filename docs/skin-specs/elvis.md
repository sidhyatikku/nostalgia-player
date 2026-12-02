# Elvis (WMP 8 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/elvis/source/` (`elvis.wms`, 83 lines; `elvis.js`, 341 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `elvis.wmz` (21 images dated May 2002, .wms/.js 14 Jun 2002). No sounds, no cursors, no hotkeys. The importer needs `extraKeys`/`shapes` for the three masks, which key out `transparencyColor="white"` (a named colour).

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `Elvis` (wms:1) |
| author | `Designer: Joe Walker, Developer: Jon Munro` (wms:1) |
| copyright | `(c)2002 Tattoo Media, Inc. All rights reserved.` (wms:1); the js header says `(c)2000 Tattoo Media … Dev work: robwest jon munro` (js:1-4) |
| promotes | RCA's 2002 compilation **ELV1S: 30 #1 Hits** (the logo on the body) |
| scriptFile | `Elvis.js;res://wmploc.dll/RT_TEXT/#132;` |
| view events | `onLoad="Init()"`, `onClose="OnClose()"`, `onTimer="OnTimerTick()"` with `timerInterval="333"` |
| player events | `PlayState_onchange="OnPlayStateChange()"`, `OpenState_onchange="OnOpenStateChange()"`, `<CONTROLS currentPosition_onchange="updateProgress()">` (wms:4-6) |

**One view**, `ElvisSkin`, 543×396, `titleBar="false" resizable="false" backgroundColor="none"`, no clippingColor: the window is the union of four colour-keyed subviews.

| id | pos | size | z | notes |
|---|---|---|---|---|
| `ElvisBody` | 208,0 | 335×396 | 2 | bg elvis_body_mask.gif (key white); a buttongroup draws elvis_body.jpg cut by the same mask (`showBackground="true"`), hover/down elvis_body_down.jpg (wms:8-36) |
| `Elvis_fx` | 256,267 | 228×127 | 2 | **hidden**; bg viz_mask.gif (the vinyl record minus Elvis's legs and the label); `effects` 228×127; `fx_btn` subview 100,53 with `btnViz` (wms:39-44) |
| `ElvisVolumeTray` | 238,310 ↔ 121,310 | 147×34 | 1 | volume drawer behind the body (wms:47-53) |
| `ElvisTray` | 238,60 ↔ 3,60 | 274×252 | 1 | the main drawer behind the body: EQ, "video" screen or playlist; `onEndMove="onEndPLMove()"` (wms:56-81) |

## 2. Look

A gold **guitar-pick** shaped body with the ELV1S "30 #1 HITS" logo, a black-and-white photo of Elvis mid-jump in his "Jailhouse Rock" striped shirt, ghosted portraits of his face, and a black **vinyl record** at his feet (gold label with a yellow asterisk). On the left edge a chrome crescent holds the transport (▶▶, ‖, ■, ◀◀ and a big green ▶); tiny black icons on the gold (EQ bars, playlist, folder, camera) open things; at the right edge, minimize, "two windows" (return) and ✕. A blue LCD bar near the top is the progress slider (small gold diamond thumb), with tiny white status text above and below it.

Behind the body: a chrome **drawer** (a rounded grey wing) slides out to the left holding the EQ (8 gold slots with diamond knobs and a RESET plate), a black "video" screen with a gold border, or the playlist (gold #C2971B list); and a slim chrome **volume drawer** with a speaker tab slides out at the bottom.

Hover/press: each body button's region swaps to elvis_body_down.jpg (icons and transport light up: green ▶ brighter, label orange, etc.); the volume tab uses elvis_volumetab_MO.jpg; RESET and the drawer's ✕ have their own hover art.

## 3. States & modes

Script globals (js:5-12): `vidIsRunning`, `playlistIsVisible`, `eqIsVisible`, `vidIsVisible`, `eqStatus`, `plStatus`, `vidStatus`, `efStatus` (all false).

### 3.1 The drawer (`ElvisTray`)

- `openElvisTray()` (js:198-201): `moveTo(3, 60, 300)`.
- `closeElvisTray()` (js:203-216): only if `ElvisTray.left < 238`: clear the three `…IsVisible` flags and the three statuses, `moveTo(238, 60, 300)`.
- `hideTrayItems()` (js:218-224): hide playlist, EQ, video panes at once.
- `onEndPLMove()` (js:226-233), at the end of every drawer move: show exactly the panes whose flags are set.
- `show(panItem)` (js:235-320):
  - `'playlist'`: if the playlist is showing, `hideTrayItems(); closeElvisTray()`. Otherwise, if the drawer is closed (`left >= 238`), set the flags and `openElvisTray()` (the pane appears when the move ends); if it is open, set the flags and `onEndPLMove()` at once.
  - `'vid'` / `'eq'`: if that pane is showing, `closeElvisTray()` (the pane stays visible while the drawer slides in and vanishes at the end). Otherwise open the drawer if closed, set the flags and call `onEndPLMove()` **immediately** (the pane rides out with the drawer).
- The drawer's ✕ (`btnTrayClose`, 15,84 in the drawer): `hideTrayItems(); closeElvisTray();` (wms:80).

### 3.2 The volume drawer

`slideVolumeTray()` (js:322-330): `left < 238` → `moveTo(238, 310, 300)` (close), else `moveTo(121, 310, 300)` (open). Trigger: the speaker tab (map #FF0404, 1..28 × 0..33 of the tab).

### 3.3 Visualization (`Elvis_fx`)

`fx()` (js:332-342) toggles `Elvis_fx.visible` and `efStatus`. Its only caller is `btnViz`, which lives **inside** `Elvis_fx` (wms:41-43), so with `Elvis_fx` hidden at load there is no way to turn it on (§8.1).

### 3.4 Preferences

`savePrefs()` (js:32-39) stores `eqStatus`, `plStatus`, `vidStatus`, `efStatus` (booleans → "true"/"false") and the vis preset; it runs from `OnClose()` and from the return / exit buttons. `loadPrefs()` (js:41-84) reads them back at load and re-opens the drawer on the remembered pane (`show(…)`), and shows `Elvis_fx` if `efStatus` was true.

## 4. Intro/outro & animations

- No intro. At load the drawer re-opens if a pane was open when the skin was closed (§3.4), as a normal 300 ms slide.
- Drawer and volume drawer: linear 300 ms `moveTo`.
- No animated GIFs.

## 5. Sounds

None.

## 6. Controls map

### ElvisBody (abs = 208,0 + rel; regions from elvis_body_map.gif)

| region colour | rel box | action | tooltip |
|---|---|---|---|
| #00CC00 | 42..85 × 209..299 (big green ▶) | playelement | (Play) |
| #33CC33 | 20..63 × 175..228 (▶▶) | nextelement | (Next) |
| #669966 | 3..44 × 203..256 (‖) | pauseelement | (Pause) |
| #339933 | 2..44 × 247..287 (■) | stopelement | (Stop) |
| #009900 | 15..62 × 281..318 (◀◀) | prevelement | (Previous) |
| #CCFFCC | 33..49 × 146..158 (EQ bars) | `show('eq')` | "Display Graphic  Equalizer" (two spaces) |
| #99FF99 | 45..61 × 161..173 (list) | `show('playlist')` | "Show Playlist" |
| #66FF66 | 57..68 × 176..186 (folder) | `player.URL = theme.openDialog('FILE_OPEN','FILES_ALL')` | "Open File" |
| #336633 | 66..81 × 190..199 (camera) | `show('vid')` | "Show Video" |
| #33FF33 | 312..323 × 154..166 | `view.minimize()` | "Minimize To Task Bar" |
| #00FF00 | 303..319 × 175..187 | `savePrefs(); view.returnToMediaCenter()` | "Return To Media Center" |
| #99CC99 | 298..314 × 196..208 (✕) | `savePrefs(); view.close()` | "Exit Windows Media Player" |
| #66CC66 | 149..169 × 320..333 (record label) | **no element** (§8.1) | |

| control | rel | size | notes |
|---|---|---|---|
| `ElvisProgress` slider | 52,92 | 130×12 | borderSize 7, thumb progress_slider.gif (11×10, key #CCCCCC), max = duration, `onmouseup` seeks; no track image (the blue bar is in the body art); value set by `updateProgress()` (wms:25) |
| `metadataBufferingProg` | 66,75 | w25, right | `wmpprop:player.network.bufferingProgress` |
| `tBufferPercent` "%" | 91,75 | | |
| `tAtSign` "@" | 102,75 | | |
| `metadataBandWidth2` | 112,75 | w30, right | set by `OnTimerTick()` |
| `tBandWidthUnits` "kbps" | 142,75 | | |
| `ElvisTime` | 170,75 | w30, centred | set by `updateProgress()`; fontSize 8, no fontFace (Tahoma) |
| `tNet` "NET" / `tLocal` "LOCAL" / `tCD` "CD" | 57/90/140, 105 | | source flags, `checkLocality()` |

All texts white, Verdana 7 pt unless noted (positions of the chained ones come from `jscript:` attributes evaluated once).

### ElvisTray (abs = tray left,60 + rel)

| control | rel | size | notes |
|---|---|---|---|
| art | 0,0 | 274×252 | elvis_tray.jpg cut by elvis_tray_mask.gif; the buttongroup has no elements (its "Open/Close Drawer" element is commented out, wms:58) |
| `Elvis_eq` | 60,50 | 150×200 | hidden; `elvis_eqslots.gif` image button 4,0; sliders `eq1..eq8` at x 0,20,…,140, y 0, 10×75, borderSize 5, thumb elvis_eqknob.gif, −14..14, vertical; `btnEQReset` 40,90 (reset_bttn / _MO) → `ElvisEQS.Reset(); balance.Reset();` |
| `Elvis_vid` | 40,33 | 172×132 | bg video_screen.jpg (black, gold border); `Elvis_video` 5,5 160×120 hidden |
| `Elvis_pl` | 40,38 | 170×120 | hidden; playlist: Name column only, `columnsVisible=false`, drop-down, bg #C2971B, text black, playing background #663366 |
| `btnTrayClose` | 15,84 | 14×13 | image transparent.bmp (fully keyed), hover tray_closebttn.gif over the ✕ baked into the drawer art; "Close" |

### ElvisVolumeTray (abs = tray left,310 + rel)

| control | rel | size | notes |
|---|---|---|---|
| tab | 0,0 | 147×34 | elvis_volumetab.jpg / _MO.jpg, map #FF0404 (the speaker end) → `slideVolumeTray()`, "Open/Close Volume Drawer" |
| `ElvisVolControl` | 28,12 | 100×15 | borderSize 5, thumb elvis_volume_slider.gif (13×12), 0..100, sets volume and unmutes |

### Elvis_fx (hidden)

| `Elvis_effects` | 0,0 | 228×127 | click `next()` |
| `btnViz` | 100,53 (abs 356,320) | 21×15 | viz_btn.gif / viz_btn_MO.gif (the record label), `fx()`, "Show Visualization" |

## 7. Media features

- Transport on the body; seek on the blue LCD bar; volume in its drawer; 8-band EQ (bands 9 and 10 have no slider) with reset; playlist (the only library UI); a visualization that can't be switched on (§8.1); video in the drawer's screen.
- **Time** (`updateProgress()`, js:147-164): `m:ss` with `Math.round` on the seconds (59.6 s → "1:00").
- **Bandwidth** (`OnTimerTick()`, js:166-175, every 333 ms): `bandWidth/1000` as a string, cut to one decimal with `substring(0, indexOf('.') + 2)`. A whole number has no '.', so `indexOf` is −1 and only the **first digit** survives: 128 kbps shows "1".
- **Source flags** (`checkLocality()`, js:178-196): the matching flag turns black (#000000), the others white: `cd:` URL → CD, a backslash → LOCAL, anything else → NET.
- Buffering progress (0..100 %).

## 8. Easter eggs & hidden behaviours (exhaustive)

No key handlers, no click counters, no random behaviour.

1. **The spinning-record visualization that never was.** `Elvis_fx` puts a visualization inside the vinyl record at Elvis's feet (viz_mask.gif cuts out his legs and the label), with the record label as its toggle button. It starts hidden and its only switch (`btnViz`) is inside it. The body map even paints the label as a region (#66CC66) and elvis_body_down.jpg has an orange "lit" label, but no buttonelement was ever wired to it. The only way in is the `efStatus` preference (`loadPrefs()`, js:79-83), which nothing in the skin can set to true. Trigger in WMP: none (edit the registry preference). Trigger in the port: set `wmp:elvis:efStatus` to `true`.
2. **The invisible ✕.** The drawer's close button is a fully transparent bitmap over the ✕ printed on the drawer; it lights only on hover (tray_closebttn.gif).
3. **Remembered drawer.** The skin reopens the drawer on the pane that was open when it was closed (prefs `eqStatus` / `plStatus` / `vidStatus`).
4. **"1 kbps".** The bandwidth readout keeps only the first digit of any whole-number rate (§7).
5. **Always "NET".** Anything not from a CD or a Windows path lights NET.
6. **Init stops early.** `Init()` calls `UpdateMetaData()` but the function is `UpdateMetadata()` (js:17 vs 113; JScript is case-sensitive), so after `loadPrefs()` it throws: the playlist column modes, the (non-existent) `volume_slider`, `EndVideo()` and `OnPlayStateChange()` never run. Because `EndVideo()` never hides `Elvis_vid` (visible by default), the **first** time the playlist drawer opens from closed, the empty video screen slides out and swaps to the playlist only when the move ends.
7. **Panes ride or pop.** EQ and video panes show at once and slide out with the drawer; the playlist pane (from closed) appears only when the drawer stops. Closing by clicking the EQ or camera icon again leaves the pane visible while the drawer slides in; closing with the playlist icon or ✕ hides it first.
8. **Auto-play.** Every `MediaOpen` runs `Play()` → `player.controls.play()` (js:94-106), and so does a play-state change to Undefined (js:86-92): opening media always starts it. (`case osUndefined: break; Play();` has dead code after the break.)
9. **Reset EQ throws halfway.** `ElvisEQS.Reset(); balance.Reset();` (wms:71): there is no `balance` element, so the EQ resets and the rest of the handler errors out.
10. **Eight bands.** Only `gainLevel1..8` get sliders; 8 kHz and 16 kHz can't be set.
11. **Dead drawer handle.** The drawer's buttongroup element ("Open/Close Drawer", wms:58) is commented out; elvis_tray_down.jpg (byte-identical to elvis_tray.jpg) and the #CC6666 region of elvis_tray_map.gif (the ✕ area) are therefore unused.
12. `<equalizerSettings enable="true">` (not an attribute) and the EQ slots image is an enabled BUTTON with no action, so it swallows clicks between the sliders.
13. Unreferenced images: none (all 21 are referenced).

## 9. Runtime requirements

- `player`: `PlayState`, `OpenState`, `controls.play/stop/currentPosition`, `currentMedia.sourceURL / ImageSourceWidth / duration`, `network.bandWidth / bufferingProgress`, `settings.volume / mute`, `URL`.
- `theme.loadPreference` (returns `"--"` when missing), `savePreference`, `openDialog`; `view.minimize/close/returnToMediaCenter`; `mediacenter.effectType/effectPreset`.
- `moveTo` with `onEndMove`, reading `left` during a move; text `foregroundColor` at run time; slider `onmouseup`; `CONTROLS currentPosition_onchange`.
- Named colours (`white`) as transparency keys; `clippingImage` on a buttongroup.

## 10. Web-port notes

- The drawer needs a timer-based end event (`onEndPLMove`) and its live `left` (the 238 checks).
- Music only: "Show Video" still opens the drawer on the empty screen art.
- "Open File" opens the drawer on the playlist (the library).
- Bandwidth/buffering/source are simulated: a 128 kbps network stream (so "1 kbps", "100 %", NET).

## Port notes

Hand-ported to `components/skins/elvis/` (2026-12-01): `index.tsx` (the window) and `main-view.tsx` (the view and elvis.js, function for function). Shared helpers (`ClippedArt`, `WmpSlider`, `MiniPlaylist`, `useLiveMover`) come from `components/skins/gorillaz/extras.tsx`. The import config gained `extraKeys` + `shapes` for the three white-keyed masks.

Album window: `album-view.tsx`, a chrome plate cut from the drawer (elvis_tray.jpg through its mask: the rounded end at both ends, mirrored on the right, the straight run and the end's vertical middle stretched) holding the drawer's gold-rimmed screen (video_screen.jpg as a nine-slice border); the mirrored end's printed ✕ closes it (the drawer's transparent bitmap and hover art), the record-label button (btnViz's art) flips between the info page and the art, plus an invisible resize grip; 320×290 (min 260×200), left of the pick, past where the drawers slide out (under it on phones, where it grows with the stage's smaller scale); the skin shows no track title, so it is opened by clicking the vinyl record (a click area cut to viz_mask.gif, under the transport's hot spots; while the hidden record visualization shows, that keeps its click). The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button).

**Ported**
- Body: elvis_body.jpg cut to its mask, all 12 mapped buttons with the elvis_body_down.jpg hover/press art (transport enabled from the player state), the progress diamond on the blue bar (seeks on release), and the status line: buffering %, bandwidth, time (`m:ss` with the script's rounding), NET / LOCAL / CD flags.
- Drawer: 300 ms linear slides with a timer-based `onEndPLMove()` and the live `left` the script tests (`< 238`), `show()` / `closeElvisTray()` / `hideTrayItems()` literally: EQ (8 bands, ±14, diamond knobs, RESET), the empty screen, the playlist (the library: gold #C2971B, black text, playing on purple #663366), the invisible ✕ with its hover art.
- Volume drawer: speaker tab with hover art, 300 ms slide, volume slider (unmutes).
- Preferences: `eqStatus` / `plStatus` / `vidStatus` / `efStatus` in `wmp:elvis:*`, read at load exactly like `loadPrefs()`, so the drawer reopens on the remembered pane.

**Easter eggs / hidden behaviours implemented**
1. The record visualization: unreachable as in the original (the label has no button). To see it, set `localStorage["wmp:elvis:efStatus"] = "true"` and reload: the visualization plays inside the vinyl, cut around Elvis's legs; click it for the next preset; the label button (`fx()`) hides it again and stores `false`.
2. The invisible ✕ on the drawer.
3. Remembered drawer at load, including the Init() bug: opening the playlist from closed slides out the empty screen first and swaps to the playlist when the drawer stops.
4. "1 kbps" bandwidth (the first-digit truncation of a simulated 128 kbps stream), "100 %" buffering, NET lit.
5. Panes that ride out with the drawer (EQ, screen) vs the playlist that pops in at the end; closing via the EQ/camera icon keeps the pane visible while the drawer slides in.
6. Only eight EQ bands; RESET resets the EQ only (the `balance.Reset()` half errors out).
7. Time and progress stay blank/at zero until the position first changes.

**Deviations**
- "Open File" opens the drawer on the playlist (the library) instead of a file dialog.
- No video: "Show Video" opens the drawer on the empty screen art.
- Preferences are saved as they change (WMP saved them when the skin closed or via the return/exit buttons).
- The auto-play on media open (`OnOpenStateChange` → `Play()`) needs no code: every track change here already plays.
- Playing-item text colour in the playlist is green (#00FF00, WMP's default); the skin doesn't set one.
- Chooser preview composed from the skin's parts with the EQ and volume drawers open (`public/previews/elvis.png`).

**Not verified**: whether WMP's `left` really reads the in-between position during `moveTo` (the port interpolates it, so a second click mid-slide behaves as "open"); WMP's real `network.bandWidth` value for a stream.

### Kit migration

Now on the shared kit (2026-12-01): the tray and volume-drawer moves with live mid-move positions `useMover` (`components/wmp/motion`, `[pos, moveTo, current]`), the masked art `Clipped` (`wmp/clip`), `MiniPlaylist` (`wmp/playlist`) and `WmpSlider` (`wmp/sliders`, whose defaults are this port's), all previously imported from gorillaz' folder. Nothing kept local.
