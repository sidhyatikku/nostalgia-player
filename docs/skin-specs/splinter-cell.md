# Tom Clancy's Splinter Cell (SplinterCellWMPSkin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/splinter-cell/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `text/SplinterCellWMPSkin/sc.wms` (289 lines), `text/SplinterCellWMPSkin/sc.js` (542 lines). Bitmaps in `skins/SplinterCellWMPSkin/` (89 files). **No sound files.** Line numbers refer to the text copies.

---

## 1. Identity

| Field | Value |
|---|---|
| title | "Tom Clancy's Splinter Cell" |
| author | "TheSkinsFactory.com" (comments: theskinsfactory.com, info@theskinsfactory.com) |
| copyright | "© 2002, Microsoft Corporation. All Rights Reserved." |
| theme id / version | none |
| scriptFile | `sc.js` (every view) |

### Views

| id | Default size (min) | Purpose | Opens | Closes |
|---|---|---|---|---|
| `mainView` (wms 8-65) | **409 x 378** | Main player: night-vision goggles | Skin load (first view). `onLoad=mainStartUp()`, `onClose=mainShutDown()` (empty), `onKeyPress=viewHotKeys()` | Close button in the top-right cluster → `view.close()` |
| `plView` (wms 68-104) | 349x399 (min 349x399), resizable | Playlist | `plButton` → `toggleView('plView','plViewer')`; restored at startup if `plViewer=="true"` (js 227-229) | Close → `closeView('plViewer')`; `onClose=savePlPrefs()` (saves `plWidth/plHeight`) |
| `visView` (wms 107-145) | 223x170 (min 223x170), resizable | Visualization | `visButton` toggle; restored at startup | Close → `closeView('visViewer')`; auto-closed when a video starts (js 20-23); `onClose=saveVisPrefs()` |
| `eqView` (wms 148-188) | 223x170, **not resizable** | Equalizer | `eqButton` toggle; restored at startup | Close → `closeView('eqViewer')` |
| `videoView` (wms 191-261) | 349x399 (min 349x399), resizable; snaps to video + (67, 234) | Video window with slide-out settings drawer | Hidden `<video onvideostart="theme.openView('videoView')">` in mainView (wms 15) and `checkPlayerState()` when playing media has `ImageSourceWidth>0` (js 18-25). `onLoad=loadVidPrefs()` | Close → `closeView('vidViewer')` (stops playback if video); auto-closes if audio plays (js 458-461); `onClose=saveVidPrefs()` (saves `drawerStatus`) |
| `infoView` (wms 264-287) | 349x399 → forced to min **518x495** on load (js 538-542) | "Splinter Cell information" promo panel | Click the "Tom Clancy's SPLINTER CELL" logo plate (`infoButton`) or restored at startup | Close → `closeView('infoViewer')` |

Main window: **409 x 378** px.

Note on the frame views (pl/video/info, 349x399): the 9-slice frame is only 266 px tall at default size (`f_top_*` 128 + 8 stretch + `f_bot_*` 130 at `top=view.height-263`); the bottom **133 px are transparent** — that space is where the video settings drawer slides out in the video view. In pl/info views it is just empty, click-through space.

---

## 2. Look

- `main_back.png` (409x378, magenta transparent): Sam Fisher's **tri-lens night-vision goggles** seen head-on — dark gunmetal housing, two large side lenses and a small top lens, all glowing bright NVG green; the side lenses show an orange/yellow **thermal silhouette of Sam Fisher**. Above: two arched button clusters on chunky "ear" pods with small lime-green icons (left pod: vis ✱, EQ bars, playlist ≡; centre arch: open, prev, play/pause, stop, next, mute; right pod: restore, minimize, close). Around the bottom of each side lens is a curved arc slider (left = seek, right = volume, `seek.png`/`vol.png` 22-frame filmstrips with green fill and a metal pointer). Below hangs a strap with a metal plate: "Tom Clancy's SPLINTER CELL" logo (the info button). Small engraved serial text on the top lens ("FX-11176"…).
- Screen text: dark green `#185f0f` 8pt arial, drawn on the bright green side lenses — scrolling metadata and time are **duplicated on both lenses** (left 54..134, right 270..350).
- Secondary windows: black panels with a thin lime/neon-green edge glow and dark gunmetal bevels (`f_top_left.png` etc.); vis/EQ use a smaller variant (`v_*`). EQ: `eq_back.png` 184x118 with 10 dark slots and green sliders; video drawer `vid_drawer_back.png` (209x266, top 135 px visible) with "- Brightness - / - Contrast - / - Hue - / - Saturation -" labels on dark tick-marked tracks. Info: `c_back.png` 452x270 — Splinter Cell Xbox box art on black with white description text.

---

## 3. States & modes

### 3.1 Video settings drawer — js 489-506, 343-360
- `vidDrawer` (wms 214) 209x266, z0 (under the frame), centred, `top=view.height-266` (closed: panel hidden behind the bottom frame strip).
- `vidDrawerButton` (wms 212) 14x17 sticky, bottom centre at `top=view.height-152`; tooltips "Show Video Settings" / "Hide Video Settings"; `onClick=toggleVidDrawer()`.
- Open: `vidDrawer.moveTo(0, view.height-133, 500)` (slides down 133 px out from under the frame in 500 ms), `vidDrawerButton.down=true`, `vidDrawerFrame.visible=true`.
- Close: `vidDrawer.moveTo(175, view.height-266, 500)`.
- `onEndMove="checkVidDrawer()"` → `vidDrawerFrame.visible = drawerStatus` (sliders hidden when closed).
- x values 0 / 175 are inconsistent. The element is `horizontalAlignment="center"` with no `left`; in WMP centred elements stay centred, so **animate only `top` and keep `left = (view.width − 209)/2`**.
- Persisted: pref `drawerStatus`, loaded inverted then toggled once in `loadVidPrefs()` (js 344-355), so the saved state is re-applied with an animation when the video window opens; default = closed.

### 3.2 Video size modes — js 377-441
`vidSnapper` "true" → window = video × `mediacenter.videoZoom` + (67, 234); "false" (after a manual resize) → restore `videoWidth/videoHeight`. Zoom button cycles 75 → 100 → 150 → 200 → 75 % (from user-sized mode: 50 → 100).

### 3.3 Child windows toggled by prefs
`toggleView(name,id)` (js 181-188): if pref == "true" → set "false" and close, else open (the view's onLoad sets its pref "true"). Tooltips on the pl/eq/vis/info buttons update on hover: "Show …"/"Hide …" (js 127-133).

### 3.4 Visualization name overlay
`displayVisText()` shows "EffectTitle: PresetTitle" for 6 s (`visView.timerInterval = 6000` → `hideVisText()` hides and sets 0). The view's `timerInterval="6000"` also hides it 6 s after opening.

No shutter, no mini mode, no main-view timers.

---

## 4. Intro / outro & animations

### 4.1 Startup "goggles power-up" (pure GIFs, no script)
Three passThrough subviews over the lenses (wms 59-61), each plays once on load:
| GIF | Pos / size | Frames, delays (cs) | Authored length | Content |
|---|---|---|---|---|
| `intro_left.gif` | 42,148 · 107x107 | 39: `200, 0×10, 100, 0×12, 200, 0×3, 50, 0×5, 20, 0×4` | 5.7 s (≈9.1 s with 100 ms clamping) | Lens covered by a closed **iris aperture** (2 s hold) → iris opens (10 frames) → dark glass with a glint (1 s) → lens **warms up** grey → bright green (12 frames) → 2 s hold → thermal **Sam Fisher silhouette** fades in and settles. Last frame stays (opaque, identical to main_back). |
| `intro_right.gif` | 255,140 · 115x116 | same timing as left | 5.7 s | Same sequence for the right lens |
| `intro_top.gif` | 169,53 · 70x70 | 25: `200, 0×10, 100, 0×12, 1000` | 3.0 s visible (+10 s hold on the final frame) | Iris opens, glass, lens turns green. **Final frame is 100 % transparent** → main_back's top lens shows through. |
All three use magenta transparency. They start simultaneously at view load; nothing re-triggers them.

### 4.2 Other animations
- Video drawer slide (500 ms `moveTo`).
- Vis name overlay show/hide (6 s timer).
- Button hover/down are static PNG swaps (no GIF transitions); EQ and video slider thumbs have hover images (`eq_thumb_hov.png`, `vid_thumb_hov.png`).
- Scrolling metadata (delay 80, amount 2) on both lenses; video window title strip scrolls fast (delay 7, amount 2).

---

## 5. Sounds

**None.** No `.wav` files, no `theme.playSound` calls, no sound preference.

---

## 6. Controls map

### mainView (absolute coordinates)
Button clusters are `buttongroup`s with mapping images (exact colour match):

| Group (pos, size, images) | Region colour → bbox (relative) | Action | Tooltip |
|---|---|---|---|
| **Left pod** (53,10 · 48x68; `m_left_no/hov/do.png`, map `m_left_map.png`) | `#0066ff` top (18,0)-(47,28) ✱ | `toggleView('visView','visViewer')` | Show/Hide Visualizations (on hover) |
| | `#0033ff` middle (9,17)-(41,49) EQ bars | `toggleView('eqView','eqViewer')` | Show/Hide Equalizer |
| | `#0000ff` bottom (0,40)-(32,67) ≡ | `toggleView('plView','plViewer')` | Show/Hide Playlist |
| **Centre-left arch** (117,20 · 52x56; `m_mid_left_*`) | `#0000ff` (0,24)-(26,55) folder | `openFile()` (dialog → URL → play) | Open Media File |
| | `#0033ff` (4,8)-(36,37) | prev (WMP built-in) | |
| | `#0066ff` (20,0)-(51,23) | play (built-in) | |
| `pausebutton` | 142,20 · 27x21 (`m_pause_*`), visible = `wmpenabled:player.controls.pause` | pause (covers play) | |
| **Centre-right arch** (236,20 · 52x56; `m_mid_right_*`) | `#0000ff` (0,0)-(31,24) | stop | |
| | `#0033ff` (14,7)-(47,38) | next | |
| | `#0066ff` (25,24)-(51,55) speaker, id `mute`, sticky, down = `wmpprop:player.settings.mute` | `player.settings.mute = !player.settings.mute` | Mute / Sound |
| **Right pod** (305,10 · 48x68; `m_right_*`) | `#0000ff` (0,0)-(28,27) | `view.returnToMediaCenter()` | Return To Full Mode |
| | `#0033ff` (6,17)-(37,48) | `view.minimize()` | Minimize |
| | `#0066ff` (14,39)-(46,67) | `view.close()` | Close |

| Control | Pos / size | Details | Tooltip |
|---|---|---|---|
| `seek` customSlider | 18,119 · 82x64 (left lens arc) | `seek.png` 1804x64 = **22 frames horizontal**; `seek_map.png` gray (0..255, magenta = no hit); max = duration; value from `currentPosition_onchange`; `onmouseup` seeks | Seek |
| `volume` customSlider | 308,119 · 82x64 (right lens arc) | `vol.png` 22 frames; `vol_map.png`; `player.settings.volume`; on change: tooltip = numeric volume, `mute.down=false`, unmute; mouse-up → "Volume"; `onKeyDown=volKey(event)` | Volume |
| `infoButton` (logo plate) | 113,309 · 182x60 (`m_logo_no/hov/do.png`) | `toggleView('infoView','infoViewer')`; hover tooltip "Show/Hide Splinter Cell Information" | dynamic |
| `metadata` / `metadataCopy` | 54,190 / 270,190 · 80 wide | 8pt arial `#185f0f`, centred, scrolling | |
| `time` / `timeCopy` | 75,201 / 292,201 · 40 wide | 8pt bold "arial narrow" `#185f0f`, `currentPositionString` | |

### plView
Close (w−20,3) `f_close_*` 16x14; repeat/shuffle `buttongroup` at (w−148, h−181) 110x18 (`pl_set_*`, map: repeat `#0000ff` x0-52, shuffle `#0033ff` x54-109; both sticky, `down="jscript:player.settings.getMode(...)"`, synced via `<player modeChange="updateShuffRep()">`; tooltips Turn Repeat/Shuffle On/Off); resize grip (w−21,h−155) → `view.size('bottomright')` or **arrow keys ±20 px**, tooltip "Resize - [use mouse or arrow keys]"; `plFrame` playlist at 33,43 (w−67 x h−224 = 282x175 default), black bg, fg `#66b610`, playing `#fcf1a6` on `#399230`, disabled `#556382`, columns `name=Name;artist=Artist;album=Album;duration=Time;`, dropdown, editing, sorting; `setColumnResizeMode(0,"stretches")`, 1-3 `"autosizedata"`.

### visView (223x170)
Close (w−14,0) 14x14; resize grip (w−21,h−22) + arrows; `visHolder` (101x14, bottom centre, `top=h−14`) with prev/next `buttongroup` at left 28 (47x12, `vis_set_*`, map: prev `#0000ff` x0-21, next `#0033ff` x26-46) → `visEffects.previous()/next(); displayVisText()`; `visEffects` in `visMask` 22,20 (w−44 x h−40), black, `clippingColor="#ffffff"`, type/preset two-way with `mediacenter`; `visEffectsText` overlay 8pt bold verdana white. Size persisted `visWidth/visHeight`.

### eqView (223x170, fixed)
Close (w−14,0); `eq_back.png` at 18,20; 10 vertical sliders `eq1..eq10` at abs x 28,46,64,82,99,117,135,153,169,187, y 25, 8x108, `eq_thumb.png`/hover `eq_thumb_hov.png`, fg `eq_slider.png`, −14..14, tooltips 31hz…16khz; preset `buttongroup` at 70,138 (124x12 `eq_set_*`, map: prev `#0000ff` x0-22, next `#0033ff` x60-80, reset `#0066ff` x100-123) → `eq.previousPreset()`, `eq.nextPreset()`, `eq.reset()`; `eqPresetText` 91,136, 42 wide, 8pt arial `#47d00d`, `eq.currentPresetTitle`.

### videoView (349x399 default)
| Control | Pos | Action | Tooltip |
|---|---|---|---|
| `vidZoom` | 0,0 · 23x20 (`vid_zoom_*`) | `videoZoom()` | "Video Size - [current: N%] - [next: M%]" or "Click To Set Video Size" |
| Close | w−20,3 | `closeView('vidViewer')` (stops video) | Close |
| `vidDrawerButton` | bottom centre, top h−152 · 14x17 sticky | `toggleVidDrawer()` | Show / Hide Video Settings |
| `vidResize` | w−21,h−155 | `view.size('bottomright'); saveVidSize()`; arrows ±20 | Resize - [use mouse or arrow keys] |
| `videoWin` | in `videoBox` 33,53 (w−67 x h−234 = 282x165) | video, stretch/shrink, maintain aspect, `fullScreen="true"` attr | |
| `vidMetadata` | 45,29 (width metaBox−70) | 7pt verdana `#47cf0d`, scrolling, "status - author - name" | |
| `time` | right side of metaBox | 7pt bold verdana `#47cf0d`, right-justified | |
| Drawer: **invisible reset buttons** (`shim.png` 57x10, fully transparent) | drawer 76, y 8/32/56/80 (over "- Brightness -" etc. labels) | `vidset.brightness=0` / `contrast=0` / `hue=0` / `saturation=0` | Reset Brightness / Contrast / Hue / Saturation |
| Drawer sliders | drawer 29, y 19/43/67/91 · 148x8, `vid_slider.png`, `vid_thumb(_hov).png` | `vidset.*` −127..127 | Brightness / Contrast / Hue / Saturation |

### infoView (518x495 after load)
`c_back.png` at 33,43; `c_link` button at abs 281,246 (185x30, `c_link_no/hov/do.png`) → `player.launchURL('http://www.xbox.com/tomclancysplintercell/redir-wmpskin')`, tooltip "Click For More Information on Splinter Cell"; black `infoBoxCover` behind; close (w−20,3).

---

## 7. Media features

- **Metadata** (js 41-68): when `openState==13`: `"<status> - <author> - <name>"`, copied to both lenses; scroll only if too wide.
- **Time**: elapsed only, shown twice.
- **Seek / volume**: curved arc custom sliders; mute toggle in transport.
- **Playlist**: separate window (Name/Artist/Album/Time), shuffle/repeat.
- **EQ**: 10 bands ±14, preset prev/next/reset with title. No SRS, balance or crossfade.
- **Visualization**: separate small window with `effects` element, prev/next, 6 s name overlay; closed automatically when a video starts.
- **Video**: auto-opening window with metadata/time strip, zoom cycle, snap-to-video, persisted size, slide-down settings drawer.
- No CD, ratings or library features.

---

## 8. Easter eggs & hidden behaviours

| # | Hidden behaviour | How to trigger | Code |
|---|---|---|---|
| 1 | **Winamp-style hotkeys** in every view: **Z** previous, **X** play, **C** pause, **V** stop, **B** next, **L** open file (upper and lower case: 90/122, 88/120, 67/99, 86/118, 66/98, 76/108) | Focus any skin window, type the letter | wms 9, 69, 108, 149, 192, 265; js 81-108 |
| 2 | **Goggles power-up intro** — irises open, lenses warm to night-vision green, Sam Fisher's thermal silhouette appears | Load the skin | wms 59-61 |
| 3 | **Logo plate = "Splinter Cell information" window** with the game's box art, synopsis and a skin-specific redirect link `http://www.xbox.com/tomclancysplintercell/redir-wmpskin` | Click the "Tom Clancy's SPLINTER CELL" plate | wms 57, 264-287 |
| 4 | **Invisible reset hot-spots**: clicking the "- Brightness -", "- Contrast -", "- Hue -", "- Saturation -" captions in the video drawer resets that setting (buttons use the fully transparent `shim.png`) | Open the video drawer and click a caption | wms 218, 223, 228, 233 |
| 5 | **Arrow-key window resizing** (±20 px) on resize grips (tooltip hints at it) | Focus the grip, press arrows | js 110-125 |
| 6 | **Volume arrow keys are reversed**: Left/Up = +5, Right/Down = −5 (also clears mute) | Focus the volume arc, press arrows | js 156-177 |
| 7 | **Dual HUD**: metadata and time mirrored on both lenses | always | wms 19-27, js 65-66 |
| 8 | **Video zoom cycle** with self-describing tooltip; manual resize switches to "Click To Set Video Size" mode | Video window | js 377-421 |
| 9 | Drawer state remembered across sessions (`drawerStatus`) and re-animated when the video window opens | — | js 343-360 |
| 10 | Commented-out upper-casing of the video title (`vidMetadata.value.toUpperCase()`) | not active | js 533 |

No hidden timers, click-count triggers or secret key sequences beyond the hotkeys. Empty functions: `saveMainPrefs()`, dead `switch` branches in `checkVisualsPlayerState()`/`checkVideoPlayerState()`. Commented `volume.value = …` (js 7).

**Assets**: every bitmap is referenced; nothing missing. `shim.png` is a fully transparent 57x10 PNG used only as a hit area.

---

## 9. Runtime requirements

- **Player**: `playState`, `openState`, `status`, `URL`, `controls.{play,pause,stop,next,previous,currentPosition,currentPositionString,isAvailable("Stop")}`, `currentMedia.{duration,name,ImageSourceWidth,imageSourceWidth,imageSourceHeight}`, `currentmedia.getiteminfo('#author'|'author')` (lower-case — case-insensitive members), `settings.{volume,mute,getMode,setMode}`; events `PlayState_onchange`, `OpenState_onchange`, `status_onChange`, `modeChange`, `controls currentPosition_onchange`.
- **theme**: `openView`, `closeView`, `loadPreference/loadpreference` ("--" default), `savePreference/savepreference`, `openDialog('FILE_OPEN','FILES_ALLMEDIA')`.
- **view**: `width/height/minWidth/minHeight` (writable; strings from prefs must coerce to numbers), `size('bottomright')`, `close()`, `minimize()`, `returnToMediaCenter()`, `timerInterval` (writable, by `view.` and by view id `visView.`), `onTimer`, `onKeyPress`.
- **mediacenter**: `effectType`, `effectPreset`, `videoZoom`.
- **eq**: `gainLevel1..10`, `currentPresetTitle`, `nextPreset/previousPreset/reset`, `enableSplineTension`, `splineTension`.
- **vidset**: brightness/contrast/hue/saturation.
- **effects**: `currentEffectType`, `currentPreset`, `currentEffectTitle`, `currentPresetTitle`, `next/previous`, `clippingColor`, `currentEffectType_onchange`, `currentPreset_onchange`.
- **playlist**: `setColumnResizeMode`.
- **Elements**: `visible`, `down`, `upToolTip`, `toolTip`, `value`, `scrolling`, `textWidth`, `width`, `moveTo(x,y,ms)` + `onEndMove`; buttongroup elements addressable by id (`mute.down=false`, `repeatButton.down`).
- **Global `event`** with `keycode` (lower-case alias of keyCode); `onKeyPress` delivers character codes (both cases listed), `onkeydown` delivers virtual-key codes (37-40 arrows).
- **Quirks**: `eval(button + ".upToolTip = 'Hide " + tip + "'")`; `!x>0` precedence idiom; globals without `var`; inverted-load-then-toggle pref pattern; `wmpprop:`, `wmpenabled:`, `jscript:` bindings (`down="jscript:player.settings.getMode('loop');"`, layout expressions `jscript:view.height-263`, `jscript:plBoxCover.left`).
- **Lenient XML**: wms 257 `justification="right"value="wmpprop:…"` (no whitespace between attributes) — **DOMParser fails**; misspellings `verticalAligment`, `scrolingDelay`, `scrollingAmmount`; mixed-case attributes (`resizAble`, `backgroundcolor`, `upTooltip`).
- **Rendering**: magenta colour key, `passThrough`, 9-slice tiled frames with `verticalAlignment/horizontalAlignment` (`stretch`, `bottom`, `right`, **`center` = centred in parent**), `buttongroup` mapping hit-testing with `hoverDownImage`, `customSlider` filmstrips (horizontal) + gray position maps, `slider` with `thumbImage`, `thumbHoverImage`, `foregroundImage`, `borderSize`; play-once animated GIFs with 0-cs frames and transparent end frame.
- **Preferences**: `plViewer`, `visViewer`, `infoViewer`, `eqViewer`, `vidViewer`, `drawerStatus`, `plWidth/plHeight`, `visWidth/visHeight`, `videoWidth/videoHeight`, `vidSnapper`.

---

## 10. Web port notes

**Top risks**
1. **Arc-shaped custom sliders** (seek & volume around the lenses): need pixel-accurate hit testing against the gray `positionImage` (value = gray level) and frame selection in a 22-frame filmstrip; dragging must follow the arc. Build this once in the runtime's `customSlider`.
2. **Frame views with "phantom" transparent space + sliding drawer + snap-to-video**: windows are 349x399 but the visible frame is 266 px tall; the drawer animates into the transparent area; the window resizes itself to the video size (YouTube gives no `imageSourceWidth` — assume 16:9). The drawer's `moveTo` x values (0 / 175) must be ignored in favour of centring.
3. **Separate floating windows** (pl/vis/eq/video/info) restored from prefs; the visualization window has no audio to analyse (simulate); EQ has no effect on YouTube audio (UI-only state).
- Also: the three intro GIFs have many 0-cs frames — use a custom GIF player (browsers clamp to 100 ms, stretching the 5.7 s intro to ~9 s). Lenient XML parsing is mandatory (wms 257). The info link `xbox.com/tomclancysplintercell/redir-wmpskin` is dead (route via archive/toast). `openDialog` → app's search/picker. Hotkeys must not fire while the user types in the app's own search fields.

**Library browsing**: the **info window** (518x495 with a 452x270 black content area) is the roomiest and most "mission-briefing" place for an Artist → Album → Song browser (e.g. three columns in green NVG text). Alternatively extend the **playlist window** (resizable, black, lime text, dropdown at top for Artist/Album selection) — but its default list area is only 282x175, so open it larger or use the info window.

---

## Port notes

Hand-ported to `components/skins/splinter-cell/` (2026-12-01): `index.tsx` (windows, prefs, compact layout), `main-view.tsx` (the goggles), `side-views.tsx` (playlist, info, visualization and EQ windows with their two nine-slice frames), `extras.tsx` (kit gaps, below). Built from the recovered `sc.wms` / `sc.js`.

Album window: the visualization window's v_* frame, × and resize grip, with its centred ◀ ▶ holder flipping between the info page and the zoomed cover (`side-views.tsx` `AlbumView`), 340×300 (min 223×170, as the vis window) left of the goggles, centred on them (where the closed-by-default vis and EQ windows also open), opened by clicking either lens's scrolling metadata. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

**What works**
- Main window 409×378 with every pod button: playlist / EQ / vis toggles (Show/Hide tooltips), open, previous, play/pause (the pause button covers play while playing), stop, next, sticky mute, return-to-full-mode / minimize / close.
- Arc sliders: seek round the left lens and volume round the right, 22-frame strips driven by the gray position maps (`CustomSlider`); seek commits on mouse-up, volume shows its value as the tooltip while it changes and "Volume" after mouse-up, and unmutes.
- Dual HUD: "status - artist - title" (scrolling 80 ms / 2 px when too wide) and the elapsed time on both lenses.
- Goggle power-up on load: the three play-once GIFs (iris opens, lens warms to green, Sam's thermal silhouette). No sound, so it starts as soon as the art is loaded rather than waiting for the first click.
- Playlist window (349×399 min, resizable, size saved as `plWidth`/`plHeight`): `PlaylistControl` in the original colours (`#66b610` on black, playing `#fcf1a6` on `#399230`), Name/Artist/Album/Time columns, the album drop-down as the music library; repeat/shuffle sticky buttons; resize grip with mouse or arrow keys. "Open" and **L** open it. It starts open (it is the library); `plViewer` etc. restore the open windows on reload.
- Info window (518×495) from the logo plate: box art and synopsis, and the "For more information visit…" link to `https://web.archive.org/web/2003/http://www.xbox.com/tomclancysplintercell/redir-wmpskin`.
- Visualization window (223×170 min, resizable, `visWidth`/`visHeight`): `Visualizer` + `useVisPreset`, prev/next in the centred holder, the white Verdana caption (effect title at first, "Effect: Preset" after a change, hidden 6 s later).
- EQ window (223×170): ten bands with the lit track revealed from the bottom up to the thumb (`slide="false"` foreground), prev / next / reset preset, preset title.
- Compact (phones): one side window at a time under the goggles.

**Easter eggs implemented**
1. Winamp hotkeys Z X C V B, and L to open the library (playlist window).
2. Goggle power-up intro on every load.
3. Logo plate → "Splinter Cell information" window with the skin's own redirect link (archived).
4. Arrow-key resizing (±20 px) on the playlist and vis resize grips.
5. **Reversed volume keys** (kept): focus the right lens arc; Left/Up raise the volume 5, Right/Down lower it, and any key unmutes.
6. Dual HUD on both lenses.

**Deviations**
- The video window is not ported (music plays as audio, and `checkPlayerState()` opens it only for items with a picture), so its eggs are unreachable: the invisible `shim.png` reset hot-spots on the drawer captions, the zoom cycle, snap-to-video and the remembered drawer.
- Intro timing: the GIFs' 0 cs frames run at 20 ms each (`ZERO_CS_MS`) instead of the importer's/browsers' 100 ms clamp, so the side lenses take about 6.4 s (5.7 s authored plus one quick tick per 0 cs frame) instead of about 9 s.
- Lens text z-order: the side-lens GIFs end on an opaque frame (a palette copy of the lens, not pixel-identical to `main_back.png`), and WMP's z-order (zIndex 20 over the texts' 0) would cover the HUD for good. The text stays under the irises while they open and is raised over them when the left lens finishes.
- Sizes save whenever they change rather than in each view's `onClose`.
- Window placement: playlist and info open to the right of the goggles, vis and EQ to the left (WMP remembered positions itself).

**Kit gaps worked around locally** (`extras.tsx`): `RevealSlider` (a `<slider>` with a revealed `foregroundImage`, for the EQ), `authoredDelays()` (undo the importer's 100 ms clamp on 0 cs GIF frames).

**Assets**: fine. The importer stores the intro GIFs' 0 cs delays as 100 ms; the port restores them locally. The video-window art (`vid_*`, `shim.png`) is imported but unused.

**Not verified**
- The archived info link: web.archive.org couldn't be queried from here, so whether the redirect URL itself has a capture is unknown.
- Against real WMP: the intro's real speed for 0 cs frames, and whether WMP really drew the lens text under the finished GIFs.
- Checked in the browser: intro, HUD on both lenses while playing, playlist, info, vis and EQ windows, reversed volume keys. Not clicked: the info link (it opens a new tab), every hover image.

### Kit migration

`extras.tsx` is gone. `RevealSlider` is the kit `WmpSlider` with `snap="none" keys="none" dragEmptyRange slide={false}` (tiled foreground) plus the old arrow keys (a 28th of the range, onChange only, no preventDefault). `authoredDelays()` is `gif-timing` `mapGifDelays(img, (ms) => (ms === 100 ? ZERO_CS_MS : ms))` in `main-view.tsx`, with `ZERO_CS_MS = 20` kept local: this skin deliberately doesn't use WMP's tick rounding. The playlist / vis resize grips are the kit `ResizeGrip` (identical element: art inside the clipped hit area, arrow keys ±20 px; tooltip "Resize - [use mouse or arrow keys]").
