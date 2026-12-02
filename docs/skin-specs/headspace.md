# Headspace (WMP 7 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/headspace/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `skins/Headspace/headspace.wms` (530 lines), `headspace.js` (146 lines), 80 BMPs (24-bit/8-bit, dated Jan–Mar 2000; wms Jun 2000). Line numbers from `text/Headspace/`.
My preview composites: `previews/hs_closed.png`, `previews/hs_open.png` (both drawers out; red = clipped area), `previews/hs_vis.png` (vis chooser dropped), sheets `hs_pc.png`, `hs_small.png`, `hs_handles.png`, `hs_prog.png`.

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `headspace` |
| author | `Microsoft Corporation` |
| copyright | `©2000 Microsoft Corporation. All rights reserved.` (also in wms/js header comments) |
| scriptFile | `headspace.js;res://wmploc.dll/RT_TEXT/#132;` |
| view events | `onLoad="Init();"`, `onClose="OnClose();"` |
| player events | none (no `<player>` element) — video state comes only from the video element's `OnVideoStart/OnVideoEnd` |

**One view**, `width=760 height=394` (script later toggles width 760 ⇄ 549), `backgroundColor="none"`, `titleBar="false" resizable="false"`.

Element tree (abs = view coords; the head subview is at 261,0):

| id | parent | rel pos | abs | size | notes |
|---|---|---|---|---|---|
| (head, no id) | view | 261,0 | 261,0 | 234×394 head.bmp | clippingColor **#FF0000** (outside head = not window), transparencyColor **#FF00FF** (forehead screen hole 10..223 × 59..215), zIndex 0 |
| (screen, no id) | head | 9,59 | 270,59 | 216×158 explicit, bg vid_bkgd.bmp | **zIndex -2** (beneath head bitmap, seen through the hole); clippingColor #FFFFFF (rounds the top corners) |
| `visEffects` | screen | 0,0 | 270,59 | 216×158 | effects, initially hidden |
| `vid` | screen | 12,11 | 282,70 | 193×135 | video, initially hidden |
| `visDrop` | head | 30,33 → 30,59 | 291,33 → 291,59 | 174×26 viz_drop.bmp | **zIndex -1** (slides out from *under* the top bezel), clippingColor #FF00FF, hidden; `onEndMove="VisDropOnEndMove();"` |
| `sEqEar` | view | 207,86 (closed) / 0,86 (open) | | 269×170 explicit, bg none, transp #FF00FF | zIndex -1 (behind head), `onEndMove="EqOnEndMove();"` — left ear + EQ drawer |
| `sEqView` | sEqEar | 84,10 | | 171×140, bg #285F03 | hidden until opened; EQ controls |
| `sPlEar` | view | 277,86 (closed) / 488,86 (open) | | 272×170 explicit | zIndex -1, `onEndMove="PlOnEndMove();"` — right ear + playlist drawer |
| (pl container) | sPlEar | 13,10 | | 172×140, bg #285F03 | holds `pl` |
| `xEqTt`, `xPlTt`, `xVisTt` | view | – | – | – | invisible, disabled text elements used as a **string table** for tooltips |

Main window: 760×394 at load (both drawers closed but the window is still full width — see §3), 549×394 after the playlist drawer has been closed once, 760 while it is open.

## 2. Look

A **lime-green 3D-rendered bald human head** (calm face, eyes closed/downcast, meditative, slightly ominous) seen from the front; the whole cranium is a monitor: a large black rounded screen in the forehead, four **purple glass orbs** (prev/play/stop/next) and an **orange orb with a starburst** (visualizations) across the top of the skull, tiny "_ X" tabs at the crown, a purple segmented progress tube across the brow, EQ (bar-graph) and playlist (page) icons at the temples, a "two windows" return button between the eyebrows. The **ears are loudspeakers** (three chrome speaker cones in a green capsule each) with leaf-shaped striped green handles bearing ◀/▶ arrows. Pulling an ear slides it outward, revealing a dark-green drawer (#285F03) between ear and head: EQ on the left, playlist on the right.

Button states: orbs **purple = normal, cyan-blue = hover, green = pressed, faded/translucent = disabled**; temple icons lime / cyan hover / darker pressed / faded disabled; ear handles brighten on hover.

Assets (all .bmp):
| asset | size | use |
|---|---|---|
| head.bmp | 234×394 | head; red = clip, magenta = screen hole |
| vid_bkgd.bmp | 216×159 | black screen, white top corners clipped |
| play_controls_{01_default,02_rollover,03_down,04_disabled,map}.bmp | 144×25 | transport orb strip + map |
| pause_{01,02,03}.bmp | 23×23 | pause orb (magenta corners) |
| minimize_close_{01..04,map}.bmp | 29×16 | "_ X" pair + map |
| EQ_{01_DF,02_RV,03_Dwn,04_Dis}.bmp | 20×19 | EQ icon |
| PL_{01_DF,02_RV,03_Dwn,04_Dis}.bmp | 19×20 | playlist icon |
| themebutton_{01,02,03}.bmp | 35×31 | return to full mode |
| progressbar.bmp / progressbar_foreground.bmp | 163×9 | grey / purple segmented tube |
| thumb_{01,02,03}.bmp | 18×9 | purple pill thumb with ◀▶ |
| viz_drop.bmp | 174×26 | green vis-chooser bar |
| viz_drop_L/R_{01..04}.bmp | 22×21 | gold ◀ / ▶ orbs |
| viz_drop_X_{01..04}.bmp | 13×13 | close X |
| left_ear.bmp / right_ear.bmp | 84×170 / 87×170 | speaker ears |
| L_drwr_open/close_{01,02,03}.bmp | 18×66 | left handle with ◀ (open) / ▶ (close) |
| R_drwr_open/close_{01,02,03}.bmp | 18×67 | right handle ▶ (open) / ◀ (close) |
| left_X_{01,02,04}.bmp, right_X_{01,02,04}.bmp | 11×11 | drawer close X |
| left_drawer_top/bottom/right.bmp, right_drawer_top/bottom/left.bmp | frame pieces | drawer frames |
| drawer_bkgrnd_{left,top,bottom,right}.bmp | 10×140,157×11,157×3,5×140 | inner bevel of drawers |
| horizontal_slider.bmp / horizontal_thumb.bmp | 15×11 / 9×11 | tiled horizontal track / chrome ball thumb |
| vertical_slider.bmp / vertical_thumb.bmp | 11×15 / 11×11 | tiled vertical track / thumb |
| **unused**: L_drwr_04_disabled.bmp, R_drwr_04_disabled.bmp | 18×66/67 | arrow-less handle (disabled state art) |

## 3. States & modes

Globals (js l.5-19): `eqClosedPos=207, eqOpenedPos=0, plClosedPos=277, plOpenedPos=488, visClosedPos=33, visOpenedPos=59, widthClosed=549, widthOpened=760, speed=120` (ms). All three panels use `moveTo(x,y,120)` — **fast 120 ms linear slides**.

### 3.1 Left ear / EQ drawer — `ToggleEqView()` (l.61-81)
Open (eqIsOpen false): `sEqView.visible = bEqClose.visible = true;` → `sEqEar.moveto(0, 86, 120)`; handle images → `L_drwr_close_*` (▶); tooltips of `bEq` and `bEqHandle` → `xEqTt.value` ("Close graphic equalizer controls").
Close: `sEqEar.moveto(207, 86, 120)`; handle → `L_drwr_open_*` (◀); tooltips → `xEqTt.toolTip` ("Open graphic equalizer controls").
`EqOnEndMove()` (l.134-138): `sEqView.visible = bEqClose.visible = eqIsOpen;` (hides contents after closing).
Triggers: temple EQ icon `bEq`, ear handle `bEqHandle`, drawer "x" `bEqClose`.

### 3.2 Right ear / playlist drawer — `TogglePlView()` (l.83-105)
Open: `view.width = 760; bPlClose.visible = true; sPlEar.moveto(488, 86, 120)`; handle → `R_drwr_close_*`; tooltips → `xPlTt.value` ("Close playlist").
Close: **`pl.visible = false` first**, then `sPlEar.moveto(277, 86, 120)`; handle → `R_drwr_open_*`; tooltips → `xPlTt.tooltip` (lower-case! "Open playlist").
`PlOnEndMove()` (l.124-132): `pl.visible = bPlClose.visible = plIsOpen; if(!plIsOpen) view.width = 549;`
→ the playlist list appears only **after** the drawer finishes opening and vanishes **before** it closes (because in WMP the playlist was a real child window that would otherwise paint over the head while sliding).
→ The window is 760 wide at load even though the drawer is closed; it only shrinks to 549 after the first close.

### 3.3 Visualization chooser — `ToggleVisView()` (l.107-122)
Open (only if `!vidIsPlaying`): `visDrop.visible = true; visDrop.moveto(30, 59, 120)` — bar slides **down from under the top bezel** into the top of the screen. Close: `visDrop.moveto(30, 33, 120)`; `VisDropOnEndMove()` (l.140-147) hides it and, if a video started meanwhile, calls `StartVideo()`.
Triggers: orange orb (`vis` buttonelement) and the bar's own "X".

### 3.4 Video vs visualization
* `Init` (l.21-31): copies mediacenter effect into `visEffects`, `vidIsPlaying = (OpenState==osMediaOpen) && ImageSourceWidth>0` → `StartVideo()` or `EndVideo()`.
* `StartVideo` (l.39-52): if the chooser is open, close it first (`ToggleVisView()`), and the chain `VisDropOnEndMove → StartVideo` then swaps vis→video **after** the bar has retracted; otherwise immediately `visEffects.visible=false; vid.visible=true`.
* `EndVideo` (l.54-59): `visEffects.visible = true; vidIsPlaying = vid.visible = false;`.
* Effects remain visible when stopped (no play-state logic at all).

## 4. Intro/outro & animations

* No intro/outro, alphaBlend, timers or frame animations.
* Slides: EQ ear 207→0 (open) / 0→207 (close); playlist ear 277→488 / 488→277; vis bar y 33→59 / 59→33. All 120 ms, linear, horizontal or vertical only. Drawers are zIndex -1 siblings behind the head, so the ears appear to **pull out from behind the head**; the vis bar is a negative-zIndex child of the head so it emerges from under the bezel.
* Sequenced animation: video start while chooser open → bar retracts (120 ms) → then video replaces visualization.

## 5. Sounds
None.

## 6. Controls map

### Head (abs coords)
| control | element (wms line) | abs | hit area | action | images | tooltip |
|---|---|---|---|---|---|---|
| Minimize | buttonelement mappingColor **#FF00CC** (l.30) in buttongroup l.23 (zIndex 2) | 362,4 | map x 0–13 | `view.minimize()` | minimize_close_01/02/03/04 | "Minimize" |
| Close | buttonelement **#CC0066** (l.35) | 377,4 | map x 15–28 | `view.close()` | | "Close" |
| Previous | prevelement **#FF0033** (l.48) in buttongroup l.41 (zIndex 2) | 309,31 | circle in x 1–23, y 1–23 | previous | play_controls_01_default / 02_rollover / 03_down / 04_disabled; map play_controls_map.bmp | (built-in) |
| Play | playelement **#FFFF00** (l.50), `tabStop="wmpenabled:player.controls.play"` | 335,31 | x 26–48 | play | | |
| Stop | stopelement **#00FF00** (l.54) | 361,31 | x 52–74 | stop | | |
| Next | nextelement **#00FFFF** (l.56) | 386,31 | x 77–99 | next | | |
| Vis chooser | buttonelement `id="vis"` **#0000FF** (l.58) | 428,31 | x 119–141 | `ToggleVisView()` | | "Open visualization chooser" (then stuck on "Close…", §8) |
| Pause | pausebutton l.64, zIndex 3, `visible="wmpenabled:player.controls.pause"` | 335,32 | 23×23 (magenta corners transparent) | pause; sits exactly over the play orb while playing | pause_01/02/03 | |
| EQ | button `bEq` l.72 | 276,214 | 20×19 | `ToggleEqView()` | EQ_01_DF / 02_RV / 03_Dwn / 04_Dis | "Open graphic equalizer controls" ⇄ "Close…" |
| Playlist | button `bPl` l.82 | 465,214 | 19×20 | `TogglePlView()` | PL_01_DF / 02_RV / 03_Dwn / 04_Dis | "Open playlist" ⇄ "Close playlist" |
| Seek | slider `seek` l.92 | 300,223 | 163×9 | `onDragEnd: player.controls.currentposition=value`; max=duration; slide=false; borderSize 9; **fg = download progress** (`useForegroundProgress="true" foregroundProgress="wmpprop:player.network.downloadProgress"`) | bg progressbar.bmp (grey), fg progressbar_foreground.bmp (purple), thumb thumb_01/02/03, transp #FF00FF | "Seek" |
| Return to full mode | button l.108 | 362,232 | 35×31 | `view.returnToMediaCenter()` | themebutton_01/02/03 | "Return to Full Mode" |
| Screen | effects `visEffects` l.122 / video `vid` l.126 | 270,59 / 282,70 | 216×158 / 193×135 | effects have no onClick (clicking does nothing) | | |
| Vis prev | button l.143 (in visDrop) | 300,62 open | 22×21 | `visEffects.previous()` | viz_drop_L_01..04, transp #FF00FF | "Previous visualization" |
| Vis next | button l.153 | 426,62 | 22×21 | `visEffects.next()` | viz_drop_R_01..04 | "Next visualization" |
| Vis close | button l.162 | 448,67 | 13×13 | `ToggleVisView()` | viz_drop_X_01..04 | "Close visualization chooser" |
| Preset title | text l.171 | 321,65 w105 centred zIndex 2 | | `wmpprop:visEffects.currentPresetTitle` (default font/colour) | | |

### Left ear (rel to `sEqEar`; abs x = 207+rel closed, 0+rel open; abs y = 86+rel)
| control | element | rel | action | images | tooltip |
|---|---|---|---|---|---|
| Ear handle | button `bEqHandle` l.193 | 8,66 (18×66) | `ToggleEqView()` | L_drwr_open_01/02/03 ⇄ L_drwr_close_01/02/03 (script-swapped `image/hoverImage/downImage`), transp #FF00FF | "Open graphic equalizer controls" ⇄ "Close…" |
| Drawer X | button `bEqClose` l.203 (hidden until open) | 72,7 (11×11) | `ToggleEqView()` | left_X_01 / 02 / 04(disabled); no down image | "Close graphic equalizer controls" |
| Balance | slider `balance` l.254 (in sEqView 84,10) | sEqView 8,11, w71 | `player.settings.balance=value` (−100..100) | `tiled="true"` bg horizontal_slider.bmp, thumb horizontal_thumb.bmp, borderSize 7 | "Balance" |
| "Balance" label | text l.265 | 25,22 | – | #77CE07, 7pt, `fontType="Verdana"` (invalid attr → default font) | |
| Volume | slider `volume` l.271 | left `jscript:balance.left+balance.width+10;` = 89, top = 11, w71 | `player.settings.volume=value;player.settings.mute='false';` | same images, 0..100 | "Volume" |
| "Volume" label | text l.282 | left `jscript:volume.left+19` = 108, top 22 | – | #77CE07 7pt | |
| EQ bands 1–10 | sliders `eq1..eq10` l.292-421 | eq1 at `jscript:balance.left+3;`,`jscript:balance.top+33;` = (11,44); each next +15 px → x 11,26,41,56,71,86,101,116,131,146; height 76 | `eq.gainLevelN=value` (−14..14) | vertical, tiled vertical_slider.bmp, vertical_thumb.bmp, borderSize 7 | "Graphic equalizer control" (all ten) |
| reset | text l.422 | `jscript:eq10.left-6;` = 140, `jscript:eq1.top+83;` = 127 | `eq.reset()` | #DDDDDD, 7pt underline, `cursor="hand"` | "Reset graphic equalizer controls" |

### Right ear (rel to `sPlEar`; abs x = 277+rel closed, 488+rel open)
| control | element | rel | action | images | tooltip |
|---|---|---|---|---|---|
| Ear handle | button `bPlHandle` l.460 (inside right_ear subview at 185,0) | 246,65 (18×67) | `TogglePlView()` | R_drwr_open_* ⇄ R_drwr_close_* | "Open playlist" ⇄ "Close playlist" |
| Drawer X | button `bPlClose` l.470 | 189,7 (11×11) | `TogglePlView()` | right_X_01 / 02 / 04 | "Close playlist" |
| Playlist | playlist `pl` l.501 | 13,10 (172×140) | list | bg #285F03, fg white, columnsVisible=false, columns `name=Name;Duration=Time`, dropDownVisible=true, hidden until drawer open | |

Mapping-image semantics: a buttongroup draws one composite image for each state; each `*element` owns the pixels of its `mappingColor` in `mappingImage`; hover/down/disabled appearance for an element = the corresponding region of the hover/down/disabled image, clipped to that element's mapped pixels; hit-testing uses the mapped pixels (orbs are circles of 461 px).

## 7. Media features

* **Visualization**: `visEffects` fills the 216×158 forehead screen (rounded top corners). No click-to-cycle on the screen; use the chooser bar (prev/next + **current preset title** text). Init/OnClose sync with `mediacenter.effectType/effectPreset`.
* **Video**: 193×135 inside the screen, replaces vis; vis chooser refuses to open while video plays.
* **Playlist**: dark-green list with white text, Name + Time (duration) columns (headers hidden), drop-down visible. `Init`: `pl.setColumnResizeMode(0,"Stretches"); pl.setColumnResizeMode(1,"AutoSizeData");`
* **EQ**: full 10-band vertical-slider graphic EQ + balance + volume + reset. `<equalizerSettings id="eq" enable="true">` (typo `enable`).
* **Seek**: purple foreground shows **download/buffer progress**, not playback (thumb shows playback). For local files WMP reported 100 → bar fully purple.
* **No title/artist/time text anywhere** — Headspace shows no metadata at all except the vis preset name.

## 8. Easter eggs & hidden behaviours (exhaustive)

No key handlers, click-sequences, timers, random behaviour or preferences. Hidden/quirky behaviour:

1. **Speaker ears slide out** to reveal drawers (handle on each ear, plus temple icons and drawer X's — three ways to toggle each drawer).
2. **Vis chooser drops out of the skull bezel**, shows the current preset title, and is blocked during video; starting a video auto-retracts it before the video appears (js l.43-46 + l.140-147).
3. **Tooltip bug** — the vis orb's tooltip is set to the "Close" string in both branches:
   ```js
   111 visDrop.moveto(visDrop.left, visClosedPos, speed);
   112 vis.upToolTip = xVisTt.value;          // should be xVisTt.toolTip
   ...
   119 vis.upToolTip = xVisTt.value;
   ```
   After the first click the orb says "Close visualization chooser" forever.
4. **Window-width asymmetry** — width is 760 at load; 549 only after the playlist drawer has been opened and closed once (js l.16-17, l.96, l.130).
5. **Volume slider force-unmutes** — `player.settings.mute='false'` (wms l.279): moving the EQ-drawer volume un-mutes. Note the *string* `'false'`: COM coerces it to boolean false; in JS it is truthy — your `mute` setter must parse `"false"`/`"true"` strings or this line **mutes** the player.
6. **String-table text elements** (`xEqTt`, `xPlTt`, `xVisTt`, wms l.515-529) hold localisable tooltip pairs in `toolTip` (Open…) and `value` (Close…).
7. `fontType="Verdana"` on the Balance label is not a valid attribute → default font (Volume label has none) — both render in the default face.
8. **Unused bitmaps** (case-insensitive check; no names are built by concatenation — the script only uses literal names `L_drwr_open/close_*`, `R_drwr_open/close_*`): `L_drwr_04_disabled.bmp`, `R_drwr_04_disabled.bmp` (arrow-less handles: disabled-state art never wired). Also `left_X_04_disabled`/`right_X_04_disabled`/`*_04_*` disabled images are referenced but only shown if those controls are ever disabled (never happens).

## 9. Runtime requirements

* `player.OpenState`, `player.currentMedia.ImageSourceWidth`, `player.controls.currentposition` (r/w), `player.currentmedia.duration`, `player.network.downloadProgress`, `player.settings.volume/balance/mute` (mute with COM string→bool coercion), controls availability (prev/play/stop/next/pause).
* `mediacenter.effectType/effectPreset`; effects `next()`, `previous()`, `currentEffectType`, `currentPreset`, **`currentPresetTitle`** (bindable via `wmpprop:visEffects.currentPresetTitle` — bindings to *element* properties, not only player).
* `view.width` (set), `view.minimize()`, `view.close()`, `view.returnToMediaCenter()`.
* Elements: `visible`, `upToolTip` (set), `image`/`hoverImage`/`downImage` (set at runtime), `moveto`, `left`, `top`, `width`; text `toolTip`/`tooltip`/`value` (read; **case-insensitive** — `xPlTt.tooltip` vs `xEqTt.toolTip`).
* `eq.gainLevel1..10`, `eq.reset()`.
* `jscript:` attribute expressions evaluated at load in document order, referencing earlier elements' `left/top/width` (`balance.left+balance.width+10;` with or without trailing `;`).
* `onEndMove` on subviews; `OnVideoStart/OnVideoEnd` (mixed case).
* Slider: `tiled="true"` (repeat background along the track), `direction` vertical/horizontal, `borderSize`, `useForegroundProgress`/`foregroundProgress` (interpret as 0–100 % of the track; download progress is a percentage even though `max` = duration).
* Constants: `osMediaOpen` only (presumably from `res://wmploc.dll/RT_TEXT/#132`, which this skin otherwise doesn't call into).
* Rendering: negative-zIndex children of the head (screen -2, visDrop -1) render **beneath** the head bitmap and show through its magenta hole; clippingColor #FF0000 removes everything outside the head; the drawers are view-level siblings at zIndex -1 behind the head.
* Built-in elements used:
  * `<buttongroup>` + `<buttonelement>`, `<prevelement>`, `<playelement>`, `<stopelement>`, `<nextelement>` — elements bind automatically to `player.controls.previous()/play()/stop()/next()` with enabled = availability and default tooltips; disabled state uses the group's `disabledImage` region.
  * `<pausebutton>` — `controls.pause()`.
  * `<playlist>`, `<effects>`, `<video>`, `<equalizerSettings>`.

## 10. Web port notes

* **Playlist must sit in a top layer but only appear when the drawer has finished opening** (replicate the `pl.visible` timing, or simply render it inside the drawer since DOM elements clip naturally — then the timing becomes cosmetic).
* `view.width` changes (760 ⇄ 549) — anchor the skin at its left edge in the carousel; if you centre by width the head will jump 105 px when the playlist drawer closes. Easiest: treat the logical canvas as 760×394 always.
* YouTube: report `ImageSourceWidth=0` by default so the forehead shows visualizations; optional video mode puts the iframe at (282,70) 193×135. The download-progress foreground maps nicely to `getVideoLoadedFraction()*100`.
* EQ/balance are cosmetic for YouTube audio.
* `mute='false'` coercion bug risk (§8.5).
* Need effect preset titles for the chooser text (simulated visualizer must expose `currentPresetTitle`).
* Tiled slider tracks and mapping-image buttongroups are required features.
* **Library browsing (Artist → Album → Song)**: the right-ear playlist drawer (172×140, dark green, drop-down already visible) is the obvious home — make the drop-down an Artist/Album selector and the list the songs (Time column already defined). The left drawer is fully used by the EQ.

## Port notes

Hand-ported to `components/skins/headspace/` (2026-12-01): `index.tsx` (window), `main-view.tsx` (the head and headspace.js, function for function), `drawers.tsx` (both ears and their drawers), `extras.tsx` (local kit gaps).

Album window: `album-view.tsx`, a drawer of its own (the playlist drawer's left edge and rails, the equalizer drawer's right edge and the inner bevel, stretched) on the dark-green face, closed by the drawer's little X; 300x270, resizable, right of the view's full width so the playlist drawer can still slide out (under the head on phones), opened by clicking the forehead screen, since the skin shows no track name.

**Ported**
- The head with its mapped transport orbs (prev/play/stop/next with hover, pressed and disabled art; pause covers play while playing), "_ X", EQ / playlist temple icons, return-to-full-mode, and the seek tube (thumb with hover/pressed states).
- Ears: `ToggleEqView` / `TogglePlView` slide the ears 207⇄0 and 277⇄488 in 120 ms (linear), swap the handle art (◀/▶), swap the tooltips from the `xEqTt` / `xPlTt` string table, and show/hide the drawer contents in `EqOnEndMove` / `PlOnEndMove`. The playlist appears only after its drawer has finished opening and disappears before it starts closing. Three ways to toggle each drawer (temple icon, ear handle, drawer X).
- Vis chooser: drops from y 33 to 59 under the bezel in 120 ms, previous/next visualization, the current preset title, hides in `VisDropOnEndMove`. The screen is clipped to vid_bkgd.bmp's rounded shape and has no click action, as in the original.
- EQ drawer: balance, volume, ten vertical band sliders (positions from the `jscript:` expressions), underlined "reset".

**Quirks implemented**
1. The vis orb's tooltip reads "Close visualization chooser" for good after the first click (both branches assign `xVisTt.value`).
2. The EQ drawer's volume slider un-mutes the player (`player.settings.mute='false'`, which COM coerced to `false`; the port calls `setMute(false)`, never a truthy string).
3. The Balance label's `fontType="Verdana"` is ignored (default face).

**Deviations**
- No video element: music plays as audio, so `StartVideo` / the "video retracts the chooser first" chain never runs.
- `view.width` 760 ⇄ 549 is not applied: the window stays 760 wide (nothing draws past 549 while the playlist drawer is shut, and resizing would rescale the skin on phones).
- onEndMove handlers run on timers (the kit's transitionend never fires in background tabs, which would leave the playlist hidden).
- The seek tube's purple foreground is the download progress; the player gives no buffer fraction, so it is full whenever a track with a known duration is loaded (WMP showed 100 % for local files).
- The playlist shows the kit's header and footer rows (WMP had `columnsVisible="false"`); columns are Title and Length.
- `preview.png` is composed from the skin's parts with both drawers and the chooser out (760×394). Re-running the importer wipes `public/skins/headspace/`.

**Not verified**: slide smoothness in a visible tab (the test pane was hidden; end states checked through the DOM).

### Kit migration

Phase 2 (2026-12-01): `extras.tsx` is gone; everything comes from the kit.
- `useMover` / `showNow` → `components/wmp/motion` (`useMover` returns `[pos, moveTo, …]`; the ears and the chooser use the first two). `Pos` → `MovePos`. End events still fire on timers after `ms`; the old mover cleared its timer on unmount, the kit's ignores it once unmounted (same in production).
- `ProgressSlider` (seek tube) → kit `WmpSlider thumbSize="base" tiled={false} keys="none" label="Seek"` with `progress`, `background`, `foreground`; the arrow keys stay this skin's own (`onKeyDown`: ±10 s, seek at once, no preventDefault) and there is no `onChange`, so drags still seek only on release.
- `ocean` and `protozoa`, which imported `useMover` / `showNow` / `Pos` from here, now use the kit themselves, so no re-exports were needed.
- Verified in the browser: ears 207⇄0 / 277⇄488 with the playlist appearing on the end event, the chooser drop and hide, seek drag (released at 149 s, thumb rounding matches) and arrow keys (+10 s), no console errors.
