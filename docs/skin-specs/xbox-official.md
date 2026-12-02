# Official Xbox Skin (Official_Xbox_MP71) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/xbox-official/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `text/Official_Xbox_MP71/xbox.wms` (381 lines), `text/Official_Xbox_MP71/xbox.js` (555 lines). Bitmaps in `skins/Official_Xbox_MP71/`. No `.wav` files.
Line numbers below refer to those text copies.

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `theBox-mp7` |
| title | "Official Xbox Skin for Windows Media Player" |
| author | "The Skins Factory.com" (header comment: "created by : D. Parise & A. Roman", theskinsfactory.com, info@theskinsfactory.com) |
| copyright | "(c)2002 Microsoft Corporation. All rights reserved." |
| version / authorVersion | `version="7"`, `authorVersion="1.5mp7"` (targets WMP 7.x; WMP 7.1 era) |
| JS header comment | "because we love xbox, and xbox loves us... even has the 'double-click bug' fix thanks to Josh Cain for that...." (xbox.js 1-4) |
| scriptFile | `xbox.js;res://wmploc.dll/RT_TEXT/#132;` on every view — also loads WMP's built-in helper script resource #132 (defines the enum constants such as `osMediaOpen`, used at xbox.js:25). |

### Views

| id | Size | Purpose | Opens | Closes |
|---|---|---|---|---|
| `mainBox` (wms 8-117) | **350 x 216**, `titleBar=false`, `backgroundColor=none` | The compact player: Xbox "jewel"-shaped shell with a dome screen | Skin load (first and only primary view). `onLoad=mainLoader()`, `onClose=shutDown()`, `timerInterval=400`, `onTimer=resetCode()` | `closeButton` → `view.close()` |
| `videoBox` (wms 122-243) | `width="player.currentMedia.imageSourceWidth+91"` (NOT jscript-prefixed, so it does not evaluate; fall back to minWidth) x `height=400`; `minWidth=398 minHeight=400`, resizable | Video window with a pull-down settings drawer | (a) hidden `<video onvideostart="theme.openview('videoBox')">` in mainBox (wms 15); (b) `onPlayStateChange()` → `openVidWindow()` when `OpenState==osMediaOpen && ImageSourceWidth>0` (js 25-26, 110-114). `onLoad=OnLoadVideo();loadVidPrefs()` | Close button → `stopVideo()` (js 242-247: stop if video, then `videoBox.close()`); `onClose=OnCloseVideo();saveVidPrefs()` |
| `plBox` (wms 248-328) | `width="398+50"` (not jscript; effectively 448 / or 398 if parsed as int), height 316; `minWidth=438 minHeight=316`; resizable | Playlist window | `plButton` → `togglePL()` (js 158-165), or restored in `loadPrefs()` if pref `plViewer=="true"` (js 458-461). `onLoad=onLoadPL()` (saves `plViewer=true`, restores saved size) | Close button: `theme.savePreference('plViewer','false'); view.close();` or `togglePL()`; `onClose=onClosePL()` saves `PlaylistWidth/PlaylistHeight` |
| `contentBox` (wms 331-380) | **398 x 316**, `minWidth=398 minHeight=316`, `resizable=false` | "XBOX Info" 5-page carousel of promo panels + web links | Click the Xbox X logo (`xBox` → `toggleContent()`, js 167-174), or restored on load if `contentViewer=="true"` (js 463-466). `onLoad` saves `contentViewer=true` | Its close button (saves `contentViewer=false`) or clicking the X logo again |

Main window dimensions: **350 x 216** px.

---

## 2. Look

- `main.png` (350x216, magenta `#ff00ff` = transparent): an organic, sculpted gunmetal/black shell modelled on the original Xbox console's top "jewel", with lime-green glowing edges and a green swoosh behind. Left: a glossy black disc holding the glowing green Xbox **X** logo (`x_pulse.png` 68x56 at 37,99). Centre/right: a large rounded "dome" screen opening (magenta in main.png) framed by `screen_cover.png` (glass bezel). Top centre: a small black pill containing minimize / restore / close glyphs (`_`, two squares, `X`). Bottom: a curved chrome "blade" transport bar (`up.gif` 214x37: play, stop, eject/open, prev, next).
- Screen contents (all inside the dome, 124..299 x 49..170): `time_meta_back.png` (glass top with time + scrolling title in lime `#9ef161` bold 7-8pt), the arc of `vol.png` volume LED meter, `screen_buttons_back.png` (EQ, vis, playlist and vis prev/next buttons), and the display area (`screen_back_blur.jpg` 169x69 — a blurred green "energy" image), over which the ambient animation `nobang2.gif` (pulsing green concentric rings/lens flare) or a WMP visualization plays.
- Idle/initial screen: `intro_anim.png` — a glossy, bright green glowing dome (the Xbox "jewel" lit up) that irises open.
- Secondary windows (video, playlist) share a chunky, rounded black/charcoal bezel built from 9-slice tiles (`x_top_left.png` 77x77 corners, `x_top/x_bot/x_left/x_right` tiled edges, plus an inner green-glow frame `x_f_*`). Video window idle shows `x_logo.jpg` (green 3D X + "XBOX" word on black). The video settings drawer `x_vid_drawer.png` is a black panel with lime text "BRIGHTNESS / CONTRAST / HUE / SATURATION" and a small transport row.
- `content_mode.png` (398x316): bevelled dark-grey frame with notched edges, black inner screen with lime border, big green X logo. Pages show 276-284x100 banner images (Xbox console, games stack, xbox.com disc, two WindowsMedia banners) above lime-green paragraph text GIFs.

---

## 3. States & modes

### 3.1 Screen shutter (reverseButton) — js 422-446
- `reverseButton` (wms 26) sits at absolute (102,149), 19x18 (a small green LED), `sticky="true"`, tooltip "Close Shutter".
- **Close** (`reverseA` false → true): `introAnim.visible=true; introAnim.backgroundImage="intro_anim_rev.gif"` (24 frames, the dome closing back over the screen); tooltips → "Open Shutter"; `introPNG.visible=true` (static dome `intro_anim.png`); `disableVis()`; `plButton.enabled=false; eqButton.enabled=false;` and if EQ is open it is closed (`if(eqViewer = eqViewer) showEQ();` — an assignment used as a truthiness test).
- **Open**: `introAnim.backgroundImage="intro_anim.gif"` (iris open); tooltip "Close Shutter"; `introPNG.visible=false`; re-enable pl/eq; `onPlayStateChange()` to restore vis state.
- Layering intent: `introAnim` (z18) holds the GIF; its child `introPNG` (z17) holds the static closed dome. Both shutter GIFs end on a **100 % transparent frame**, so the static child is what remains visible after the close animation. Implement as: play the close GIF on top, then leave the static dome visible (see §10 on child-vs-parent z-order).
- Duplicate/ambiguous ids: line 48 declares `id="mainIntro"` AND `id="introPNG"` on the same element, and line 52 declares a second `introPNG`. Register both names; the intended `introPNG` for the shutter is the child at line 52.

### 3.2 Visualization cycle (visButton) — js 204-240
`visButton` (wms 60) `onClick="shuffVis(visStatus++);"` — the global is incremented first, then `shuffVis()` switches on the new value (the argument is ignored).
| visStatus | Effect |
|---|---|
| 1 (default; also every 3rd click) | `visAnimation` visible = **`nobang2.gif`** ambient loop (169x69, 36 frames x 100 ms = 3.6 s, loops forever); WMP vis hidden; vis prev/next disabled; tooltip "Vis Effects - Click to change". |
| 2 | Real visualization: `visEffects.visible=true`; `visPrev.moveTo(32,21,500)` and `visNext.moveTo(142,20,500)` — the two vis-preset buttons **slide up 20 px out of the bezel in 500 ms**; enabled; tooltip "Hide Vis Effects". |
| 3 → stored as 0 | Screen blank (only `screen_back_blur.jpg`); prev/next slide back down (`moveTo(32,41,500)` / `moveTo(142,40,500)`); tooltip "Vis Effects  - Click to change". Next click → 1. |
`visStatus` is saved on close (js 474) but **never restored** (`_visStatus` read at js 450 is unused) — always starts at 1.

`disableVis()` (js 14-22) hides animation and vis, disables vis button + prev/next and slides prev/next down (500 ms). Called on stop/buffering/waiting/media-ended and when Stop is unavailable.

### 3.3 Equalizer overlay — js 187-201
- `eqBack` subview (eq_back.png 169x69 at 127,77, z6) overlays the display area. `eqButton` → `showEQ()` toggles it, changes tooltip "Hide Equalizer" / "Show Equalizer", and swaps `visButton` (hidden) for `visButtonEQKiller` (same spot, whose click just closes the EQ).
- Persisted via pref `eqViewer` with an inverted-load-then-toggle trick (js 449-456 + 469): saved `'true'` → variable set false → `showEQ()` flips it to shown.

### 3.4 Video settings drawer (videoBox) — js 321-341, 477-491
- `vidSettings` (x_vid_drawer.png 223x222, z1, under the frame) `top="jscript:view.height-210"` (closed, hidden behind the bottom frame), `horizontalAlignment="center"`.
- Open: `settingsFrame.visible=true; vidSettings.moveTo(0, view.height-111, 500)`; show `xUp`, hide `xDown`, disable `vidDrawerUpS`.
- Close: `vidSettings.moveTo(0, view.height-210, 500)`; show `xDown`, hide `xUp`, enable `vidDrawerUpS`.
- `onEndMove="hideVidSettings()"` → `settingsFrame.visible = vidSets` (contents hidden while closed).
- Note `moveTo(0, …)` uses x=0 although the drawer is horizontally centred — port should keep it centred (`left=(view.width-223)/2`) and animate only `top`.
- Pref `vidSets` inverted-load + `moveVidSettings()` toggle at load; default ends closed (so on first open the drawer animates "closed" over 500 ms).

### 3.5 Content carousel (contentBox) — js 343-414
5 pages, `contentStatus` 1..5; `cNext` → `contentSwitcher(contentStatus++)`, `cPrev` → `contentSwitcher(contentStatus--)` (global already changed when the function reads it).
Text "slots": paragraph GIFs sit at y=235 (hidden behind `c_nav.png` z10 at 59,234), y=172 (visible), y=92 (hidden behind the banner `contentShow` z10 at 59..154). Each step slides the current text 172→92 and the next 235→172 with `moveTo(…,500)` — a vertical "ticker" masked by the banner and nav bar.
| Page | Banner (`contentShow.backgroundImage`) | Text | Click-through (invisible 284x100 button over banner) | Extra link in nav bar |
|---|---|---|---|---|
| 1 | c_xbox.jpg "XBOX VIDEO GAME SYSTEM" | c_xbox_text.gif | `systemLink` → http://www.xbox.com/system/default.htm | `xLink` "XBOX.com" → http://www.xbox.com |
| 2 | c_games.jpg "XBOX GAMES" | c_games_text.gif | `gamesLink` → http://www.xbox.com/games/default.htm | xLink |
| 3 | c_web.jpg "XBOX.COM" | c_web_text.gif | `abcLink` → http://www.xbox.com/ | xLink |
| 4 | c_winmedia.jpg "WindowsMedia.com" | c_winmedia_text.gif | `winmediaLink` → http://www.windowsmedia.com | `wLink` "WindowsMedia.com Games Guide" → http://www.windowsmedia.com/mg/Games.asp |
| 5 | c_winmedia_cs.jpg "WindowsMedia COOL STUFF" | c_winmedia_text_cs.gif | `csLink` → http://www.microsoft.com/windows/windowsmedia/coolstuff.asp | `wLink2` "WindowsMedia Cool Stuff" → same coolstuff URL |
`cPrev` hidden on page 1, `cNext` hidden on page 5. Page 3 also calls `winmediaTextL.moveTo(65,255,300)` — **no such element** → script error at the end of that case (harmless; just swallow).

---

## 4. Intro / outro & animations

### 4.1 Startup sequence (mainLoader, js 116-127)
1. t=0: `visEffects.currentEffectType/Preset` ← `mediacenter.effectType/effectPreset`.
2. `setTrigger()` (js 493-495): `animTrigger.moveTo(102,100,1500)` — a hidden 1x1 subview (wms 45, starts at 100,100) is moved 2 px over **1500 ms purely as a timer**.
3. `loadPrefs()` (restores EQ, playlist window, content window), `onPlayStateChange()`, then `meatData()` — undefined (typo of updateMetadata) → exception ends mainLoader; the following `volume.value = player.settings.volume` never runs (harmless, slider is wmpprop-bound).
4. During 0–1.5 s the screen shows `mainIntro` = `intro_anim.png` (static bright green glowing dome, z19). Underneath, `introAnim` is already visible (attribute typo `visilble="false"`, wms 51) playing `intro_anim_rev.gif` unseen.
5. t=1.5 s: `animTrigger` `onEndMove="pullAnimation()"` (js 497-501): hide `mainIntro`; `introAnim.backgroundImage="intro_anim.gif"`.
   - `intro_anim.gif` 173x121, 24 frames, delays (cs) `[10,1×14,10,1×8]` = **420 ms authored** (≈2.4 s if 1 cs frames are clamped to 100 ms by a browser). Plays once. Content: the green dome turns into a sphere that shrinks to a dot (iris), revealing black glass; green neon outline rings and a yellow-green glow fade in. **Last frame is 100 % transparent** → reveals the live screen underneath (vis/animation, time, metadata, seek).
6. Screen then shows whatever `onPlayStateChange` chose (see §7).

### 4.2 Shutter animations
- `intro_anim_rev.gif` 24 frames, delays `[1×7,10,1×14,0,1]` = 320 ms authored; reverse of the above (screen → dome). Last frame transparent; the static `introPNG` dome must remain afterwards.
- `intro_anim.gif` re-used for opening.

### 4.3 Element animations
- vis prev/next slide in/out: `moveTo` 500 ms (js 20-21, 222-223, 235-236).
- Content text ticker: `moveTo` 500 ms per text block (js 349-410).
- Video drawer: `moveTo` 500 ms.
- Startup timer trick: `animTrigger.moveTo(...,1500)`.

### 4.4 Hover / state GIFs (each GIF plays once when its state is entered, unless looping)
| Element | normal | hover | down | Notes |
|---|---|---|---|---|
| min / full / close (main) | `*_hov.gif` (1 frame) | `*_no.gif` (7 frames x 40 ms = 280 ms glow-up) | `*_do.gif` | Names are swapped in the wms (image=hov, hover=no). `minButton` has typo `donwImage` → no down image. |
| X logo `xBox` | `x_pulse.png` | `x_pulse.gif` 4 frames x 50 ms, NETSCAPE loop=1 (plays twice ≈ 400 ms) — the X logo pulses | `x_pulse_hov.gif` 3 frames x 50 ms, loop=1 | |
| eq / pl buttons | `eq_no.gif`/`pl_no.gif` 6 x 40 ms (fade-down, plays on load & mouse-out) | `*_hov.gif` 6 x 40 ms | `*_do.gif` 3 x 40 ms | |
| vis button | `vis_hov.gif` | `vis_no.gif` | `vis_do.gif` | swapped names |
| vis prev/next | 6 x 40 ms | 6 x 40 ms | 3 x 40 ms | |
| EQ prev/next | 6 x 20 ms | 6 x 20 ms | 3 x 20 ms | |
| pause | 3 x 10 ms | 3 x 10 ms | 2 x 10 ms | |
| transport group `up.gif`/`hover.gif`/`down.gif` | 3 frames, 0 delay | 3 frames, 0 delay | 2 frames | effectively static |
| shuffle / repeat hover | — | 7 x 50 ms | — | |
| content `c_up_hov.gif` / `c_down_hov.gif` | — | 3 x 100 ms, **loop forever** (blinking arrow) | — | |
| video close `x_vid_close_hov.gif` | — | 7 x 10 ms | 3 x 10 ms | |
| Ambient `nobang2.gif` | 36 x 100 ms, loop forever | | | idle "visualization" |

---

## 5. Sounds

**None.** No `.wav` files in the skin and no `theme.playSound` calls. No sound preference.

---

## 6. Controls map

Coordinates are absolute in the view unless noted.

### mainBox
| Control | Pos / size | Images | Action | Tooltip |
|---|---|---|---|---|
| `minButton` | 169,9 · 26x23 | min_hov.gif / hover min_no.gif / (down typo) | `view.minimize()` | Minimize |
| `fullModeButton` | 195,9 · 24x23 | full_hov / full_no / full_do | `view.returnToMediaCenter()` | Return To Full Mode |
| `closeButton` | 219,9 · 26x23 | close_hov / close_no / close_do | `view.close()` | Close |
| `xBox` (Xbox X logo) | 37,99 · 68x56 | x_pulse.png / x_pulse.gif / x_pulse_hov.gif | click `toggleContent()`; `onMouseOver`, `onmousemove`, `onKeyDown` → `pressButton(event)` (EASTER EGG, §8) | XBOX Info |
| `reverseButton` | 102,149 · 19x18 (in 20x20 subview, z150) | reverse_no/hov/do, hoverDown reverse_hov; sticky | `reverseAnim()` shutter | Close Shutter / Open Shutter |
| `pausebutton` | 46,165 · 51x37 (z4) | pause_no/hov/do.gif | WMP pause; `visible="wmpenabled:player.controls.pause"` (covers play while playing) | — |
| transport `buttongroup` (map `bt_map.png` 214x37) | 46,165 | up.gif / hover.gif / down.gif | play `#9900ff` x0-49 · stop `#9900cc` x48-86 · **open** `#990066` x86-123 (`player.URL=theme.openDialog('FILE_OPEN','FILES_ALLMEDIA')`, tooltip "Open File") · prev `#990033` x124-161 · next `#993300` x159-212 | — |
| `min_patch.png` | 207,180 z50 passThrough | overlay | cosmetic | |
| `visPrev` | 156,166 (slides to 156,146) · 17x13 | vis_prev_* | `visEffects.previous()` | Previous Vis Preset |
| `eqButton` | 180,147 · 21x19 | eq_no/hov/do | `showEQ()` | Equalizer → Hide/Show Equalizer |
| `visButton` | 208,148 · 23x22 | vis_hov / vis_no / vis_do | `shuffVis(visStatus++)` | Vis Effects - Click to change / Hide Vis Effects |
| `visButtonEQKiller` | same, hidden | same | `showEQ()` (closes EQ) | Vis Effects |
| `plButton` | 237,147 · 23x18 | pl_no/hov/do | `togglePL()` | Playlist |
| `visNext` | 266,165 (slides to 266,145) · 17x13 | vis_next_* | `visEffects.next()` | Next Vis Preset |
| `volume` CustomSlider | 129,121 · 168x28 | `vol.png` filmstrip 5040x28 = **30 frames horizontal**; `vol_map.gif` gray map (0..255, magenta = no-hit) | `wmpprop:player.settings.volume` (two-way); `onkeydown=volUpDown(event)`: Right +5, Left −5 (clamped 0..100) | Volume |
| `metadata` text | 161,62 · 110x10 | 7pt bold arial/verdana `#9ef161`, centred, scrolling (delay 7, amount 1) | `textwidth_onchange` sets `scrolling=(textwidth>width)` | |
| `time` text | 196,51 · 50 wide | 8pt bold verdana `#9ef161` | `wmpprop:player.controls.currentPositionString` | |
| `progressMain` seek CustomSlider | 150,72 · 131x13 | `seek.png` 4192x13 = **32 frames horizontal**; `seek_map.gif` | `max=wmpprop:player.currentMedia.duration`; value pushed from `currentPosition_onchange`; `onmouseup` seeks; `onKeyDown=seekUpDown(event)` Right +10 s / Left −10 s (quirk: if position ≥ 900 s, Right jumps to 1000 s) | Seek |
| EQ prev preset | 136,102 · 14x18 | eq_prev_* | `eq.previousPreset()` | Previous EQ Preset |
| EQ sliders `eq1..eq10` | x = 153,166,178,190,203,215,228,240,252,265; y 87; 10x42 vertical | thumb.png / thumbDown thumb2.png | `eq.gainLevelN`, −14..14 | 31hz, 63hz, 125hz, 250hz, 500hz, 1khz, 2khz, 4khz, 8khz, 16khz |
| `eqPresetText` | 186,130 · 55 wide | 7pt verdana `#73cc00` | `wmpprop:eq.currentPresetTitle` | |
| EQ next preset | 275,102 | eq_next_* | `eq.nextPreset()` | Next EQ Preset |

### videoBox
| Control | Pos | Action | Tooltip |
|---|---|---|---|
| Close (x_vid_close_*) | (view.width−77)+30, 2 | `stopVideo()` | Close Video Window |
| Resize corner (x_bot_right.png 77x77 as button) | view.width−77, view.height−161 | `onMouseDown`: `AllowResizeVideo(); view.size('bottomright'); g_fUserHasSized=true;` | Resize |
| `videoWin` | in `centerBox` 46,47 · (w−91)x(h−179), black | `onvideostart=SnapToVideo();showmeVid()`, `onvideoend=hideVideo()`, `onclick=ZoomVideo()` (function commented out → no-op/error), `OnDblClick="videoWin.fullScreen=true"` | — |
| `xLogo` | centred in centerBox | `x_logo.jpg`, shown when no video | — |
| Drawer seek `progress` (progressbar) | drawer 20,17 · 184x6, thumb vid_thumb.png | max=duration; `onmouseup` seeks | Seek |
| Drawer transport `buttongroup` (map x_d_map.png 104x18) | drawer 60,25 | prev `#990033` x3-15 · play `#9900ff` x20-32 · pause `#33ffff` x37-49 · stop `#9900cc` x54-66 · open `#990066` x71-83 (Open File) · next `#993300` x88-100 | |
| **Hidden reset buttons** (no image, 60x5) | drawer 23, y 47/57/67/77 (over the BRIGHTNESS/CONTRAST/HUE/SATURATION labels) | `vidset.brightness=0` / `contrast=0` / `hue=0` / `saturation=0` | Reset Brightness / Reset Contrast / Reset Hue / Reset Saturation |
| Sliders brightness/contrast/hue/saturation | drawer 91, y 47/57/67/77 · 111x6 | `vidset.*` −127..127 | Brightness … |
| `xDown` / `xUp` | drawer 100,96 · 26x15 | `moveVidSettings()` | Open / Close Video Settings |
| `vidDrawerUpS` | bottom centre, top = view.height−122 · 13x14 | `moveVidSettings()`; disabledImage while open | Show Settings Drawer |

### plBox
| Control | Pos | Action | Tooltip |
|---|---|---|---|
| `shuffeButton` | 15,3 · 19x17, sticky, `down="jscript:player.settings.getMode('shuffle')"` | `setMode('shuffle',down)` | Enable / Disable Shuffle |
| `repeatButton` | 38,3 · 20x17, sticky, downHoverImage `rep_shuff.gif` (**missing file**) | `setMode('loop',down)` | Enable / Disable Repeat |
| Close | top-right | save `plViewer=false`; `view.close()` | Close Playlist Window |
| Resize corner | bottom-right 77x77 | `view.size('bottomright')` | Resize |
| `plFrame` playlist | 46,47 · (w−91)x(h−96) | columns `name=Name;artist=Artist;album=Album;duration=Time;`, fg `#7ec509`, playing `#ffffff` on `#369108`, disabled `#cccccc`, bg black, dropDownVisible, allowItemEditing, allowColumnSorting, columnsVisible, edit/move buttons & checkboxes hidden; `setColumnResizeMode(0,"stretches")`, 1-3 `"autosizedata"` | |

### contentBox
Close (350,2) · cPrev (310,157) c_up_* "Previous" · cNext (310,235) c_down_* "Next" · xLink (70,245) xbox_text.png/hover xbox_text2.png "XBOX.com" · wLink (70,247) "WindowsMedia.com Games Guide" · wLink2 (70,247) "WindowsMedia Cool Stuff" · 5 invisible 284x100 banner buttons (see §3.5). Hand cursor on links.

---

## 7. Media features

- **Playback state handling** (`onPlayStateChange`, js 24-66): if a video is open → open video window + disable vis; else `visChooserPre()` → `shuffVis()` (restore vis mode) and enable vis button. Then by `playState`: 1 stopped / 6 buffering / 7 waiting / 8 media ended → `disableVis(); hideVideo();` (6 also appends `player.status` to the metadata); 2 paused → vis button disabled. If Stop isn't available → `disableVis(); hideVideo(); shuffVis();` Finally `updateMetadata()`. NB `hideVideo()` references `videoWin`/`xLogo` that live in videoBox → in mainBox it throws, aborting the rest of the handler (see §9).
- **Metadata** (js 68-102): only when `openState==13`: `"<status> - <author> - <name>"` (author from `#author` then `author`); bitrate is computed but its display is commented out. Scrolls only if wider than 110 px.
- **Time**: elapsed `currentPositionString` only.
- **Seek**: custom filmstrip slider + keyboard.
- **Volume**: custom arc LED filmstrip + keyboard.
- **Equalizer**: 10 bands 31 Hz–16 kHz, ±14, preset prev/next + title. No SRS/WOW, no balance, no reset, no crossfade.
- **Visualization**: `effects` element (169x69, windowless) inside the display, type/preset read from and written back to `mediacenter` (js 117-118, 418-419); prev/next preset; plus the ambient `nobang2.gif` mode and an "off" mode.
- **Video**: dedicated `videoBox`; `SnapToVideo()` (js 287-306) resizes the window to `video size × zoom + (91, 179)`; resize corner sets `mediacenter.videoStretchToFit/ShrinkToFit=true`; double-click → full screen; settings drawer with seek, transport and brightness/contrast/hue/saturation (`videosettings` element).
- **Playlist**: separate window (see §6).
- No CD, no library, no rating features.

---

## 8. Easter eggs & hidden behaviours

### 8.1 THE "X" EASTER EGG — secret URL `http://www.xbox.com/downloads/wmskinee`
Code:
```
wms 9:   <view id="mainBox" ... timerInterval="400" onTimer="resetCode()">
wms 22:  <button id="xBox" ... onClick="toggleContent();" upToolTip="XBOX Info"
              onMouseOver="pressButton(event);" onmousemove="pressButton(event);" onKeyDown="pressButton(event);"/>
js 503:  function resetCode(){
js 504:      event.keycode = 65;          // 'A'
js 505:  }
js 507:  function pressButton(event){
js 509:      switch(event.keycode){
js 510:          case 88:                 // 'X'
js 511:          case 120:                // 'x' as a char code; in keydown terms this is VK_F9
js 512:              player.launchURL('http://www.xbox.com/downloads/wmskinee');
```
How it works / how to trigger:
- WMP exposes one shared `event` object whose `keyCode` persists from the last keyboard event; mouse events don't overwrite it.
- **Trigger A (intended):** press (or hold) the **X** key, then within ≤400 ms hover/move the mouse over the Xbox X logo → `onMouseOver`/`onmousemove` see `keycode==88` → launches the secret URL ("wmskinee" = WM skin easter egg).
- **Trigger B:** give the X logo keyboard focus (click it or Tab to it) and press **X** → `onKeyDown` fires with 88.
- The 400 ms view timer resets `event.keycode` to 65 ('A') so the egg doesn't refire on every later mouse move.
- Side effect: keyCode 120 is **F9** in keydown terms → pressing F9 while the logo has focus also triggers it; lowercase 'x' (120) only matters if a char-code is ever delivered.
- Port: keep a per-view persistent `event` object; update `keyCode` (uppercase VK) on keydown anywhere in the skin window; on mouseover/mousemove/keydown of `xBox`, run `pressButton`; run `resetCode` every 400 ms. The URL is dead — point it at an archived copy or show an in-app "secret unlocked" panel (another agent checks the Wayback Machine).

### 8.2 Other hidden / non-obvious behaviours
| # | Behaviour | Trigger | Code |
|---|---|---|---|
| 1 | **Shutter**: tiny green LED below the X logo closes the screen with an iris animation, locks EQ/PL/vis; click again to re-open | click `reverseButton` (102,149) | wms 26, js 422-446 |
| 2 | **X logo = "XBOX Info" window** (5-page promo carousel with blinking arrows, sliding text, clickable banners) | click the X logo | wms 22, 331-380, js 167-174, 343-414 |
| 3 | **Ambient screen animation** `nobang2.gif` (default) vs real visualizations vs off; vis preset buttons **slide out** of the bezel only in vis mode | click vis button repeatedly | js 204-240 |
| 4 | **Vis button turns into "close EQ"** while the EQ is shown | open EQ, then click the vis button | wms 61, js 187-201 |
| 5 | **Invisible reset hot-spots** on the BRIGHTNESS / CONTRAST / HUE / SATURATION labels in the video drawer | click the word labels | wms 213, 216, 219, 222 |
| 6 | **Keyboard sliders**: seek ±10 s with Left/Right (≥900 s → jumps to 1000 s); volume ±5 | focus slider, arrow keys | js 517-553 |
| 7 | **Double-click the video → full screen** | dbl-click video | wms 196 |
| 8 | Dormant click-to-zoom (50→100→200 %) — `ZoomVideo()` commented out; single click on video does nothing | — | js 262-285 |
| 9 | Commented-out "WindowsMedia.com" text link (uses `winmedia_text.png`, its only reference) | not reachable | wms 362 |
| 10 | Developer credit comment ("because we love xbox…", "double-click bug fix thanks to Josh Cain") | source only | js 1-4 |
| 11 | 1.5 s hidden `animTrigger` subview used as a one-shot timer (moveTo + onEndMove) | load | wms 45, js 493-501 |
| 12 | Unused function `launchVideo()`; `visStatus` pref saved but never read; `meatData()` typo; `winmediaTextL` nonexistent | — | js 177-185, 450, 123, 383 |

### 8.3 Assets
- All bitmaps are referenced. `winmedia_text.png` appears **only inside a commented-out button** (wms 362).
- Referenced but **missing**: `rep_shuff.gif` (repeat `downHoverImage`, wms 256) — fall back to `rep_hov.gif`.
- No unused sounds (none exist).

---

## 9. Runtime requirements

**Object model**
- `player`: `URL`, `playState`, `openState`/`OpenState`, `status`, `controls.{play,pause,stop,next,previous,currentPosition,currentPositionString,isAvailable("Stop")}`, `currentMedia.{duration,name,imageSourceWidth/ImageSourceWidth,imageSourceHeight,getItemInfo('#author'|'author'|'#bitrate'|'bitrate')}`, `currentmedia.getiteminfo` (lower-case — **member lookup must be case-insensitive**, as COM is), `settings.{volume,getMode,setMode}`, `launchURL`.
- `theme`: `openView/openview`, `closeView/closeview`, `loadPreference/loadpreference` (returns `"--"` if unset), `savePreference/savepreference`, `openDialog('FILE_OPEN','FILES_ALLMEDIA')`.
- `view`: `minimize()`, `close()`, `returnToMediaCenter()`, `size('bottomright')`, `width`, `height` (writable, used for snapping), the view id as an object (`videoBox.close()`, `plBox.width=…`).
- `mediacenter`: `effectType`, `effectPreset`, `videoStretchToFit`, `videoShrinkToFit`, `videoZoom`.
- `eq` (`equalizerSettings`): `gainLevel1..10`, `currentPresetTitle`, `nextPreset()`, `previousPreset()`.
- `vidset` (`videosettings`): `brightness`, `contrast`, `hue`, `saturation`.
- `visEffects` (`effects`): `currentEffectType`, `currentPreset`, `next()`, `previous()`, `visible`.
- `plFrame` (`playlist`): `setColumnResizeMode(i, "stretches"|"autosizedata")`.
- Constants from `res://wmploc.dll/RT_TEXT/#132`: at least `osMediaOpen` (=13); define the usual `ps*`/`os*` enums.

**Bindings**: `wmpprop:` (volume, eq gains, vidset, currentPositionString, duration, currentPresetTitle), `wmpenabled:player.controls.pause`, `jscript:` expressions for layout (`jscript:view.height-161`, `jscript:centerBox.width` …), `jscript:` inline handlers. Invalid forms to tolerate: `width="player.currentMedia.imageSourceWidth+91"` (no prefix), `width="398+50"`, `jsa:centerBox.width` (wms 199, unknown prefix → use image size).

**Events**: view `onLoad/onClose/onTimer` (+ runtime-writable `timerInterval`), player `PlayState_onchange`, `OpenState_onchange`, `status_onChange`, controls `currentPosition_onchange`; element `onClick`, `OnDblClick`, `onMouseOver`, `onmousemove`, `onKeyDown/onkeydown`, `onmouseup`, `value_onchange`, `textwidth_onchange`, `onEndMove`, video `onvideostart/onvideoend`. Attribute and event names are **case-insensitive**.

**`event` object**: global, shared, writable (`event.keycode = 65`), `keycode`/`keyCode` case-insensitive; must persist keyCode across mouse events (egg depends on it).

**JScript quirks to emulate**
- An exception aborts only the current handler (and its callers), silently. Examples that rely on this: `hideVideo()` in mainBox (refs videoBox elements) aborts `onPlayStateChange` after `disableVis()`; `meatData()`; `winmediaTextL`; `ZoomVideo()`.
- Element ids are script globals per view; elements of other views are not visible.
- Duplicate `id` attributes on one element (wms 48) and duplicate ids across elements (`introPNG`).
- Duplicate attributes (wms 208 `borderSize`, `slide`; wms 223-224 `min`/`max`) and misspelled attributes (`donwImage`, `visilble`, `horizontalAlignmnet`, `scrolingDelay`, `scrollingAmmount`) — ignore unknown, last-wins for duplicates. **Use a lenient parser (DOMParser will reject this file).**
- `if(eqViewer = eqViewer)` assignment-as-condition; `visStatus++` passed but ignored.

**Rendering**
- `transparencyColor="#ff00ff"` colour-keying on most subviews and GIFs; `backgroundColor="none"` views; `passThrough` overlays; `backgroundTiled` 9-slice tiles with `horizontalAlignment/verticalAlignment="stretch|right|bottom|center"`.
- `buttongroup` with `mappingImage`/`mappingColor` hit-testing (exact colour match) and per-region hover/down crops from the whole-group images.
- `CustomSlider`: filmstrip `image` (frames along the long axis; frame count = strip length / map size) + gray `positionImage` (0 = min, 255 = max; magenta = not hittable).
- `slider` with `thumbImage`/`thumbDownImage`; `progressbar` with thumb.
- `moveTo(x,y,ms)` with `onEndMove`.
- Animated GIF semantics: restart from frame 0 whenever assigned; play once unless NETSCAPE loop; honour per-frame delays (0/1 cs); final transparent frames.
- `text` scrolling (`scrolling`, `scrollingDelay`, `scrollingAmount`, `textWidth`), fonts arial / verdana (7-8 pt, bold, smoothing).

**Preferences**: `eqViewer`, `visStatus` (write-only), `plViewer`, `contentViewer`, `PlaylistWidth`, `PlaylistHeight`, `vidSets`. All strings; `"--"` = unset.

---

## 10. Web port notes

**Risks / mismatches**
1. **Easter egg mechanics** depend on WMP's shared `event` object and focus model. The runtime must keep keyCode sticky across mouse events and route keydown into the skin. Without that, the egg cannot be triggered.
2. **Error semantics**: several behaviours (initial screen state, idle vs playing) depend on exceptions aborting handlers. A JS port with `with(scope)` + ReferenceErrors caught per handler reproduces this; "fixing" missing ids changes behaviour (e.g. idle screen would show the ambient animation). Decide deliberately and document the patch.
3. **GIF timing & layering**: many 1-cs frames (browsers clamp to 100 ms → intro 420 ms becomes ~2.4 s). Use a custom GIF player (decode frames, canvas, honour delays with a ~10-20 ms floor, restart on swap, play-once, transparent end frame). For the shutter, keep the static dome under the GIF until the GIF ends, regardless of DOM order.
4. **Separate floating views**: video, playlist and XBOX Info are separate OS windows in WMP. Map them to draggable in-page panels that open beside the main shell; persist positions and sizes (`PlaylistWidth/Height`).
5. **`view.size('bottomright')` and SnapToVideo**: needs a custom resize handle; video size comes from the YouTube player (no `imageSourceWidth` — assume 16:9, e.g. 480x270 → window 571x449). `minWidth/minHeight` must clamp.
6. **Video settings** (brightness/contrast/hue/saturation) can be approximated with CSS `filter` on the iframe container; the drawer transport maps to the YouTube controls.
7. **Visualization**: the `effects` element has no audio data — simulate (canvas bars/plasma seeded by time + volume); `nobang2.gif` mode works as-is.
8. **Dead links**: every `launchURL` target (xbox.com/system, /games, windowsmedia.com, coolstuff.asp, **xbox.com/downloads/wmskinee**) is gone; route through a link-resolver (Wayback snapshots) or show a toast.
9. `theme.openDialog('FILE_OPEN')` → replace with the app's search/URL picker.
10. EQ has no real effect on a YouTube iframe (no audio graph) — keep the UI, store values, optionally tint the simulated visualizer.

**Library browsing (Artist → Album → Song)**: best fit is the **playlist window (`plBox`)** — resizable black panel with lime text and a dropdown slot at the top (use the dropdown as the breadcrumb: All Artists ▸ Artist ▸ Album). For flavour, the **XBOX Info `contentBox`** carousel (up/down arrows, banner + sliding text masked by the nav bar) could become an Xbox-dashboard-style "browse" mode, one artist/album per page — but keep the 5 original promo pages and the egg reachable.

---

## Port notes

Hand-port in `components/skins/xbox-official/`: `index.tsx` (windows and prefs), `main-view.tsx` (the shell, screen and easter egg), `side-views.tsx` (playlist window, XBOX Info carousel).

Album window: the playlist's bezel and green-glow frame (`side-views.tsx` `Bezel`, pulled out of `PlaylistView`: ×, resize corner) in `AlbumView`, with the XBOX Info window's blinking ▼ / ▲ page arrows in the shuffle / repeat slots, 400×316 (min 393×310, where the glow tiles run out) left of the main window (where the XBOX Info window, closed by default, also opens), opened by default and by clicking the scrolling title; ▼ / ▲ and the cover flip between info and art.

**Ported**
- Main window: shell, window buttons (with the .wms's swapped normal/hover images and `minButton`'s missing down image), the X logo (pulse on hover), the shutter LED, the transport blade with pause overlay ("Open File" opens the library), the min patch, volume arc and seek strip (with the original arrow keys), time, and the scrolling "status - artist - title".
- Screen state machine: `disableVis`, `shuffVis`, `visChooserPre`, `onPlayStateChange` and `reverseAnim` ported function for function as pure state transitions. Run on mount and on every play/open-state change.
- The `hideVideo()` exception is kept: it refers to video-window elements, so it throws in the main view and ends `onPlayStateChange()`. As a result the screen shows only the blurred backdrop when nothing is playing, and the ambient animation or visualization while playing or paused.
- Intro: the lit dome for 1.5 s (the `animTrigger` zero-distance `moveTo` timer), then `intro_anim.gif` irises it open. `introAnim` starts visible because of the `visilble` typo, with the reverse GIF playing unseen under the dome. No sounds, so the intro doesn't wait for the power-on click.
- Shutter: the closing GIF over the static dome. The dome blocks the screen controls, disables EQ/PL/vis, and closes an open EQ (the `if(eqViewer = eqViewer)` assignment-as-test).
- Vis cycle: ambient `nobang2.gif` → visualization (preset arrows slide up out of the bezel, 500 ms) → off (`visStatus` stored as 0) → ambient. A play-state change while off leaves the screen off (`shuffVis(0)` matches no case). `visStatus` always starts at 1 (saved but never read back).
- EQ overlay (10 sliders, preset prev/next, preset name), with the vis button swapped for the "Vis Effects" EQ-closer while it shows. Remembered (`eqViewer`).
- Playlist window: the 9-slice bezel plus inner glow frame, shuffle/repeat, close, the whole bottom-right corner as resize grip, size remembered (`PlaylistWidth/Height`). Open by default as the music library.
- XBOX Info: five pages with the sliding-paragraph ticker (`contentSwitcher()` case for case, including the 175 px text tops on pages 4-5), blinking arrows, invisible banner links and the nav-bar links. All links go to 2002 Wayback snapshots.

**Easter eggs and how to trigger them**
1. **The X key** (`resetCode` / `pressButton`, js 503-515): press **X**, then move the mouse onto the Xbox X logo within 400 ms (the view timer resets the remembered key to 'A' every 400 ms, on a fixed beat). Or click the logo to focus it and press **X** or **F9** (keyCode 120). It opens the Wayback capture list for `xbox.com/downloads/wmskinee*`: the page itself was never archived, but the list shows it existed. A local "last key" (`event.keycode`) is updated by every keydown on the page.
2. **Shutter LED**: the small green light under the X logo irises the screen shut and locks it; click again to reopen.
3. **XBOX Info**: click the X logo.
4. **Vis button cycle** with sliding preset arrows.
5. **Vis button as EQ closer** while the EQ shows.
6. **Seek keys quirk**: Right adds 10 s, but from 900 s on it jumps straight to 1000 s.

**Deviations**
- After the X egg fires, the remembered key resets at once. In WMP, every mouse-move event until the next tick would have called `launchURL()` again.
- No video window or settings drawer (their hidden reset hot-spots, double-click full screen and dormant zoom are video-only).
- The EQ thumbs show `thumb2.png` on hover as well as while dragging (the kit slider has one alternate thumb).
- Import: `up.gif` / `hover.gif` / `down.gif` key `#FF22FF` (via `extraKeys`). That bottom-right matte lies outside `main.png`'s shape, which WMP 7 cut the window to.
- The playlist opens beside the main window and is clamped onto the desk, so on narrow desks it overlaps the shell's right edge.

**Not verified**: GIF timing against real WMP (the 1 cs frames play at the importer's 100 ms), and the egg with a physical key plus mouse (checked with dispatched events; F9 may be taken by the browser or OS on some systems).

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged.
- XBOX Info links → kit `openArchived(2002, …)` (`links`).
- Kept local: the X-key egg's URL (a Wayback capture list, not a snapshot), `setTrigger()`'s 1.5 s timer, the playlist's corner grip (pointer cursor, no keys, unlike kit `ResizeGrip`), and the EQ thumbs' `thumbHover` (thumb2 on hover too, a documented deviation; `thumbDown` would change it). The `CustomSlider` (horizontal strips) and `Slider` call sites needed no change.
- Checked in the browser: the banner link (keyboard and click) and XBOX.com URLs; no console errors.
