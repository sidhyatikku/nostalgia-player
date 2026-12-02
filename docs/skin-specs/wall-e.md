# WALL-E (WMP skin) — implementation spec

> Research notes written on 2026-12-02 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`, `preview.js:N`) are to the UTF-8 sources in `skins-src/wall-e/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `wall-e.wms` (184 lines), `wall-e.js` (1150 lines), `preview.js` (32 lines). Assets: 139 PNGs in `public/skins/wall-e/`, no sounds, no cursors, no mapping or position images.

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `WALL-E` (wms:8) |
| author | `TheSkinsFactory.com` (header comment: "The Skins Factory … Wall-e") |
| copyright | `(c) Disney/Pixar. All rights reserved.` |
| Year | 2008 (the film's release; the skin was a promotional download) |
| WMP version | **WMP 11 only**: `preview.js` sends WMP 7–10 to `upgradeView` |
| Concept | A flat-panel "monitor" in three liveries from the film: WALL-E's rusty yellow (with WALL-E in the screen), EVE's glossy white (EVE in space), and Buy n Large's white-and-red (AUTO on the Axiom's bridge) |

Port: `meta.ts` = 392 × 298 (mainView's size, which is also its `minWidth` / `minHeight`), year 2008, "TheSkinsFactory for Disney/Pixar", preview `public/previews/wall-e.png` (the WALL-E theme). The skin's own `preview.png` (392 × 292) is a mock-up of the EVE theme (it shows an "00:00:00" clock the skin never draws).

### Views

| id | Size | Purpose | Opened by | Closed by |
|---|---|---|---|---|
| `previewView` (wms:10) | `preview.png`, zeroed by script | chooser thumbnail; `onLoadSkinPreview()` (preview.js:6-32) sets `theme.currentViewID` to `upgradeView` on WMP 7, 8, 9, 10 and to `controlView` on 11 (and anything else) | WMP | – |
| `controlView` (wms:12-15) | invisible (`backgroundColor="none"`, no size) | the controller: `onLoadSkin()` (js:255-277), `timerInterval=100` → `checkRemoteViewStatus()` (js:287-347), hidden `<video>`, `onKeyPress="onHotKeyPress()"` (never focused) | WMP 11 | `exitView` |
| `upgradeView` (wms:18-24) | 382 × 298 | "You need the latest version of Windows Media Player to use this skin. Click on the icon below to download." on the rust frame (`wmp_back.png`); `wmp_close_*` at 350,4 → `view.returnToMediaCenter()` ("Return To Full Mode"); WMP icon `wmp_dl_*` at 160,165 (cursor hand) → `player.launchURL('http://www.microsoft.com/windows/windowsmedia')` ("Download Windows Media Player") | WMP 7–10 | its × |
| `mainView` (wms:27-182) | 392 × 298, min 392 × 298, **resizable** (only for video, see §3.3) | the player | the controlView's second timer tick (`delayPop`) | Close → `exitView` |

There is **no playlist, equalizer, visualization, info or metadata view**. The script is TheSkinsFactory's multi-window template and still polls for them (`visViewer`, `infoViewer`, `metaViewer` at load; `remoteCallPl/Vis/Info/VidRemote/VidRemoteStart` every 100 ms; `toggleView('plView' …)`), but no element posts those mailboxes and the views don't exist.

## 2. Look

- **Window shape**: a rectangle in the WALL-E theme (the `_1` slices are fully opaque); the EVE / BnL slices (`_2`, `_4`) have 3–6 px transparent rounded corners. Colour key `#ff00ff` (declared on the sub1 slices), but every PNG already carries alpha.
- **Layout (392 × 298)**: a 31 px top bar (metadata between two fade caps, three window buttons top right); the "screen" from y 31 to ~246 (the theme still `vidBack`, 9,31); inside the screen's lower band (y 216–232) the seek bar, the clock and the volume bar with the mute icon; a bottom bar with the WALL-E logo (painted in `f_bot_left_*`), five round transport buttons centred, and two round buttons (zoom, theme) bottom right; the frame's painted resize grip in the corner.
- **Frame**: sixteen subviews (wms:30-48), see §6.1. `sub1_*` draw `f_*_1.png` (rust); `sub2_*` (hidden at first) draw `f_*_2.png` (white, 112 px top bar, rounded). In EVE / BnL the script swaps `sub1_*` to `f_*_4.png` (white versions with the `_1` geometry) and shows `sub2_*` above them.
- **Black backdrop**: an unnamed subview at 18,48, (w−36) × (h−99), `backgroundColor="#000000"`, zIndex 2 (behind the frame's open middle when the window grows).
- **Texts**
  - `metadata` (wms:53-54): Tahoma 10 pt, `fontStyle="normal"` then `fontStyle="bold"` (duplicate attribute: WMP's parser keeps the last, so **bold**), `fontSmoothing`, white (`#ffffff`; black `#000000` in EVE / BnL), `justification="center"`, `scrolling="true"`, `scrollingDelay=40`, `scrollingAmount=1`, `passThrough`, empty tooltip. Box = `metaSub` (23,7, w−124 × 30; 58,7, w−160 in EVE / BnL).
  - `timeText` (wms:87): default face and size (Tahoma 10 pt), bold, `#FFF456` (white in EVE / BnL), centred in `timeTextSub` (61 × 20).
- **Fade caps** `meta_left_N` / `meta_right_N` (26 × 25, alpha gradients) at zIndex 60 over the metadata's ends: (23,3) and (w−127,3).
- **Theme stills** (`vidBack`, 9,31): `vid_back_1.png` 374 × 173 WALL-E on the rusty ground; `vid_back_2.png` 370 × 176 EVE flying in space; `vid_back_3.png` 370 × 176 AUTO on the Axiom's bridge.
- **Sliders**: 30–32 × 16 tick tiles, `m_slider_bg_N` (dim ticks) under `m_slider_N` (lit ticks: yellow `#FFF456`, blue `#2F9FED`, red `#F13531`), `seek_thumb.png` is a fully transparent 12 × 12 thumb.

## 3. States & modes

### 3.1 Colour themes (`colorState`, preference `colorStatus`)

The theme button (`btnColor`) is `onClick="toggleSkinTheme(colorState++)"`: the post-increment runs before the call, and `toggleSkinTheme()` ignores its argument and switches on the incremented global (js:15-151):

| colorState after ++ | Theme | What it assigns |
|---|---|---|
| 1 | **EVE** | `toggleFrameVisibility(2, true)`; `toggleFrame(4)`; `toggleButtons(2)` (all twelve buttons' `no/hov/do/dis_2`); `transportSub.width = 170`; `bottomSub.left = w−94`; `topSub.left = w−89`, `top = 3`; `mute.top = 1`; `vidSub` 17,38, (w−35) × (h−125); `metaSub.left = metaLeft.left = 58`; `seekSub.width = w/2−66`, `volumeSub.width = w/2−70`, `metaSub.width = w−160`; sliders `m_slider_bg_2` / `m_slider_2`; `vidBack = vid_back_2`; `mute.hoverDownImage = m_mute_do_hov_2`; caps `meta_*_2`; time white, metadata black; `vidxOffset = 35`, `vidyOffset = 125` |
| 2 | **BnL** (Buy n Large) | only `btnZoom` / `btnColor` (`buttonList[10..11]`) get `_3` images (red hover); the same layout as EVE; **`bnlLogoFade.alphaBlendTo(255, 500)` and `bnlResizeFade.alphaBlendTo(255, 500)`**; sliders `_3` (red); `vidBack = vid_back_3`; mute hoverDown `_2`; caps `_2`; time white, metadata black |
| 3 | **WALL-E** | `toggleFrame(1)`; `toggleFrameVisibility(2, false)`; `toggleButtons(1)`; **`colorState = 0`**; the `.wms` layout back (transport 180, bottom w−88, top w−87 / 4, mute 0, vidSub 11,33, (w−22) × (h−126), meta 23 / w−124, seek and volume w/2−72); sliders `_1`; `vidBack_1`; mute `_1`; caps `_1`; both BnL fades `alphaBlend = 0` at once; time `#FFF456`, metadata white; offsets 22 / 126 |

Then `theme.savePreference('colorStatus', colorState)` and, if `vidSnapper` is "true" and a video plays, `SnapToVideo()`.

BnL leaves the frame and the other buttons as EVE set them: it relies on being reached from EVE. So `onLoadMain()` (js:387-405), restoring a saved 2, first does `toggleFrameVisibility(2, true)`, `toggleFrame(4)`, `toggleButtons(2)` and `bnlLogoFade.alphaBlend = bnlResizeFade.alphaBlend = 255` (no fade), then `toggleSkinTheme()`. A saved 1 just runs `toggleSkinTheme()` (EVE). A missing preference (`'--'`) is saved as 0; any value ≥ 1 runs the switch (a hand-edited 3 resets to WALL-E).

`toggleButtons(id)` also assigns `disabledImage = <base>dis_<id>.png` to buttons that have none (`m_min_dis_1.png`, `m_color_dis_3.png`…): harmless, those buttons are never disabled.

### 3.2 Play state (`onChangeMainPlayerState`, js:439-493; `PlayState_onchange` / `OpenState_onchange`)

- Playing (3) **with video** (`ImageSourceWidth > 0`): enable `btnVidResize` and `btnZoom`, show `vidSub`, `checkSnapStatus()` (snap the window to the video or restore the saved video size), `vidStatus = true`, `vidBack.alphaBlend = 0`, hide `vidBack`.
- Playing **without video** (music): `vidStatus = false`, `vidBack.visible = true`, `vidBack.alphaBlendTo(255, 500)` (a visible fade only right after a video), **`view.width = minWidth; view.height = minHeight`**, disable the resize corner and the zoom button, hide `vidSub`.
- 8 (MediaEnded): return.
- Then, whenever `player.controls.isAvailable("Stop")` is false: the same reset to 392 × 298 and the still, plus `timeText.value = "00:00"`.

### 3.3 Video mode (not ported)

`vidSub` (11,33, w−22 × h−126, black) holds the `<video>` (stretch/shrink to fit, aspect kept). `btnZoom` (`onVideoZoom`, js:992-1011) cycles `mediacenter.videoZoom` 75 → 100 → 150 → 200 → 75 % (first press after a manual resize starts from 50 → 100) and `SnapToVideo()` sizes the window to video × zoom + (`vidxOffset`, `vidyOffset`). The corner (`btnVidResize`, f_resize.png, fully transparent 25 × 25 at w−25,h−25) is `view.size('bottomright')` + `onVidSetSize()` (saves `videoWidth/Height`, `vidSnapper = "false"`, tooltip "Click To Set Video Size", zoom 50); arrow keys on it resize by 20 px (`onViewResize`). Zoom tooltip: "Change Video Size - Current: N% - Next: M%" (`updateZoomToolTip`).

### 3.4 Window size

The window can only grow while a video plays; music puts it back to 392 × 298. The frame layout is written for any size (tiles stretch by the growth from 392 × 298).

## 4. Intro / outro & animations

- **No intro, no outro.** The only delay is the controller's: `checkRemoteViewStatus()` runs every **100 ms**; tick 1 runs `onChangeControlPlayerState()` (whose video auto-open is commented out), tick 2 sees `delayPop == "true"` (saved by `onLoadSkin`) and opens `mainView`: the window appears **~200 ms** after the skin loads.
- **BnL logo fade**: `bnlLogoFade` (`f_bnl_fade.png` 47 × 31 at 10,0 in `sub2_1`, over EVE's blue logo) and `bnlResizeFade` (`f_bnl_resize_fade.png` 16 × 15 at 243,153 in `sub2_5`, over the blue grip) fade 0 → 255 over **500 ms**, linear, when switching EVE → BnL. BnL → WALL-E drops them to 0 at once (and hides their parents).
- `vidBack.alphaBlendTo(255, 500)` after video ends (not seen with music: already 255). `onChangeVidPlayerState` (dead code) used 600 ms.
- **Metadata marquee**: 1 px every 40 ms (25 px/s) while wider than its box.
- Minimize / close go through mailboxes, so they land on the next 100 ms tick.

## 5. Sounds

None. The template's `loadSoundPref()` / `checkSoundPref()` (js:554-567) are never called and the archive has no sound files.

## 6. Controls map (mainView, 392 × 298, WALL-E theme; EVE / BnL in brackets)

### 6.1 Frame (zIndex 3 tiles, 4 corners)

| id | Position | Image | Notes |
|---|---|---|---|
| sub1_1 | 0,0 | f_top_left_1 (216 × 119) / _4 (212 × 119) | |
| sub1_2 | 0,119, h = 7 + Δh | f_left_tile_1 (216 × 7) tiled / _4 (162 × 7) | stretch vertically |
| sub1_3 | 0,h−172 | f_bot_left_1 (116 × 172, WALL-E logo) | |
| sub1_4 | 116,h−172, w = 57 + Δw | f_bot_tile_1 (46 × 172) tiled | |
| sub1_5 | w−220,h−174 | f_bot_right_1 (220 × 174, painted grip) | |
| sub1_6 | w−166,119, h = 5 + Δh | f_right_tile_1 (166 × 5) tiled | |
| sub1_7 | w−128,0 | f_top_right_1 (128 × 119) | |
| sub1_8 | 216,0, w = 50 + Δw | f_top_tile_1 (42 × 119) tiled | |
| sub2_1 | 0,0 | f_top_left_2 (216 × 112, EVE logo) | child `bnlLogoFade` 10,0 z5, alpha 0 |
| sub2_2 | 0,112, 226 × (20 + Δh) | f_left_tile_2 tiled | |
| sub2_3 | 0,h−172 | f_bot_left_2 (116 × 172) | |
| sub2_4 | 116,h−172, w = 57 + Δw | f_bot_tile_2 (14 × 172) tiled | |
| sub2_5 | w−262,h−172 | f_bot_right_2 (262 × 172) | child `bnlResizeFade` 243,153 z5, alpha 0 |
| sub2_6 | w−166,112, 166 × (20 + Δh) | f_right_tile_2 tiled | |
| sub2_7 | w−161,0 | f_top_right_2 (161 × 112, three round bumps for the window buttons) | |
| sub2_8 | 216,0, w = 15 + Δw | f_top_tile_2 (15 × 112) tiled | |

(Δw, Δh = growth from 392 × 298.) A 10 × 7 gap at 216..226, 119..126 in the WALL-E set is covered by the black backdrop.

### 6.2 Controls

| Element | Position (abs.) | Images | Tooltip | Action |
|---|---|---|---|---|
| `metadata` text | 23,7, 268 × 30 [58,7, 232] | – | "" | passThrough; see §7 |
| `btnMin` | 305,4 [303,3] | m_min_{no,hov,do}_1 [_2] | Minimize | `savePreference('minimizeView','true')` → controller `view.minimize()` |
| `btnFull` | 333,4 [331,3] | m_full_* | Return To Full Mode | `view.returnToMediaCenter()` |
| `btnClose` | 361,4 [359,3] | m_close_* | Close | `savePreference('exitView','true')` → controller closes the skin |
| `seek` slider | 21,217, 124 × 16 [130] | bg m_slider_bg_N, fg m_slider_N, thumb seek_thumb (invisible); `tiled`, `slide="false"`, border 0 | "Seek"; while dragging "MM:SS / <DurationString>" | max = duration, value = position; `onDragEnd` seeks, tooltip back to "Seek", `fixSeek()`; `onPositionChange` → `updateSeekToolTip()`; `onKeyDown` → `onSeekKeyPress` |
| `timeText` | 152,216, 61 × 20 | – | – | `currentPositionString`, see §7 |
| `volume` slider | 217,217, 124 × 16 [126] | same images | "Volume"; while changing, the volume number | `value_onchange="wmpprop:player.settings.volume = value; updateVolToolTip('volume'); player.settings.mute = false;"` (the `wmpprop:` is a JScript label, so it runs); `onMouseUp` tooltip back to "Volume"; `onKeyDown` → `onVolKeyPress` |
| `mute` | 351,217 (17 × 13 subview) [button 1 px lower, its bottom row clipped] | m_mute_{no,hov,do}_N, hoverDown m_mute_do_hov_N | Mute / Sound | sticky, `down = player.settings.mute`, toggles mute |
| `btnPrev` | 106,254 [111] | m_prev_{no,hov,do,dis}_N | Previous | PREVBUTTON |
| `btnStop` | 140,254 | m_stop_* | Stop | STOPBUTTON |
| `btnPlay` | 174,254 | m_play_* | Play | PLAYBUTTON |
| `btnPause` | 174,254, z22 | m_pause_* | Pause | PAUSEBUTTON, `visible = wmpenabled:player.controls.pause` |
| `btnNext` | 208,254 | m_next_* | Next | NEXTBUTTON |
| `btnOpen` | 242,254 | m_open_* | Open Media File | `openMediaFile('file')`: file dialog, then `player.URL = media; play()` |
| `btnZoom` | 304,259 [298] | m_zoom_*_1 [_2, BnL _3] | "Change Video Size - Current: 100% - Next: 150%" | `onVideoZoom()`; `enabled="false"` (enabled by video only) |
| `btnColor` | 335,259 [329] | m_color_*_1 [_2, BnL _3] | Change Theme | `toggleSkinTheme(colorState++)` |
| `btnVidResize` | 367,273 (25 × 25, transparent) | f_resize.png | – | video only (`enabled="false"`) |

`transportSub` (no `left`, `horizontalAlignment="center"`) is centred: 106 with 180 px; in EVE / BnL its width becomes 170 (re-centred at 111; the skin's own EVE mock-up shows the transport there). `timeTextSub.left = transportSub.left + 25` and `volumeSub.left = transportSub.left + 90` are only set by `onResizePlayer()` (at load, with the WALL-E width, and on video resizes), so a theme switch moves the transport but not the clock or the volume bar.

Default text font: Tahoma 10 pt (WMP's text default).

## 7. Media features

- **Metadata** (`updateMetadata`, js:629-711; on `status_onChange` and at load): with media open, `"<author> - <name>"` (just the name without an author), scrolling only when `textWidth > width`; with a playlist but nothing open, the same text, never scrolling; an empty playlist leaves the text as it was. The status, the playlist name and the "Video" prefix are all commented out.
- **Clock**: `wmpprop:player.controls.currentPositionString`; `"00:00"` whenever Stop isn't available (stopped, ready); dragging the seek bar writes the dragged time into it (`updateSeekToolTip`: `[HH:]MM:SS`, hours only from one hour, built with string-padded hours that JScript coerces back) until the position string next changes; `fixSeek()` writes `"00:00"` after a drag to 0.
- **Seek keys** (`onSeekKeyPress`, js:821-845, media open only): Left / Down −10 s (to 0), Right / Up +10 s while before the end (so it can overshoot), else to the end.
- **Volume keys** (`onVolKeyPress`, js:795-819): Right / Up +5 (to 100), Left / Down −5 (to 0); **any key** pressed on the focused volume bar unmutes.
- **No playlist, library, equalizer, visualization or rating UI.** The Open button's file dialog is the only way to pick media. The rating / CD / playlist strings in the hidden `<text>`s (wms:165-179: "Rate Song", "Rip Audio CD", "Media Library", "There are no items in playlist" …) and the Show / Hide tooltips (wms:146-162) are template leftovers nothing reads.
- **Video**: §3.3.

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Three liveries, one hidden**: the half-moon button cycles WALL-E → EVE → **BnL** → WALL-E. BnL looks like EVE until you notice the Buy n Large logo fading in (500 ms) over EVE's logo top-left and over the grip, the red sliders and red-glowing zoom / theme buttons, and AUTO in the screen. The theme is remembered (`colorStatus`); a BnL restore skips the fade.
2. **BnL is built on EVE**: its case only swaps the two theme buttons, so restoring it at load first fakes the EVE switch (§3.1).
3. **Post-increment**: `toggleSkinTheme(colorState++)` passes the old value but the function reads the new one.
4. **Main window pops late**: ~200 ms after load, on the controller's second tick (`delayPop`).
5. **Mailbox window buttons**: Minimize and Close don't act themselves; they post `minimizeView` / `exitView` and the invisible controller acts within 100 ms. Closing mainView any other way (`onCloseMain`) also posts `exitView`, which closes the whole skin.
6. **Hotkeys** (mainView `onKeyPress`, js:901-930): Z previous, X play, C pause, V stop, B next (Winamp's keys, either case). **L** calls `openMediaFile()` without `'file'`, so it does nothing.
7. **Unmute on any volume change**, including arrow keys, and on any key at all pressed on the volume bar (Tab included).
8. **Seek tooltip and clock follow the drag** (`"00:12 / 00:30"`), and flicker back to the playing time each second during playback.
9. **Seek overshoot**: Right/Up on the seek bar adds 10 s whenever the position is before the end, so it can ask for up to 10 s past it.
10. **Theme-switch offsets**: EVE / BnL move the top buttons 2 px left and 1 px up, the bottom buttons 6 px left, the transport 5 px right (re-centred at 170 px), the metadata 35 px right (clear of EVE's logo), and the mute button 1 px down inside its 13 px box (its bottom row is cut off). The clock and volume bar stay put.
11. **Video-only controls**: the zoom button and the resize corner are dead with music; video snaps the window to 75 / 100 / 150 / 200 % of the video plus the frame, the corner (an invisible 25 × 25 hot spot over the painted grip) resizes freely, and music snaps it back to 392 × 298.
12. **Mute hover-down art**: each theme has its own "muted + hover" icon (`m_mute_do_hov_N`).
13. **upgradeView**: on WMP 7–10 the skin opens a rust "You need the latest version of Windows Media Player" window with a WMP icon linking to `http://www.microsoft.com/windows/windowsmedia`.
14. **Template leftovers** (dead code, never reached): `setTimeStatus`, `drawSeekDigits`, `SetTimeShowState` (digit strips `time1..6` / `timeDash` that don't exist), `onFastFwd` / `onRewind`, `onVolInc` / `onVolDec` (`btnVolUp/Down`), `onShuffRepeatModeChange` (`btnShuffle/Repeat`), `toggleVidDrawer`, `onChangeVidPlayerState` (`videoFrame`), `autoSizeView` / `saveViewSize`, `updateToolTip`, `onLoadRemote` / `onCloseRemote`, `loadSoundPref` / `checkSoundPref`, the `userProx` mouse-over flag, and the controller's view mailboxes.

## 9. Runtime requirements

- Kit: `Layer` (tiled frame slices, nested BnL fades), `ImageButton` (hover / down / hover-down / disabled, sticky mute), `WmpSlider` (tiled, revealed-in-place foreground, invisible thumb, custom keys), `SkinText` (stepping marquee), `useAlphaBlends` (the two 500 ms fades), `useControlView` (delayPop, minimizeView, exitView), `usePref` (`colorStatus`), `useHotkeys`, `PlaylistControl` and `AlbumInfoPanel` for the added windows, `ResizeGrip`, `useSaveViewSize`.
- Player: play state, position / duration, volume / mute, previous / next, the cued album.

## 10. Web port notes

- Music only: the window stays 392 × 298, the still always shows, zoom and the corner stay disabled.
- The file dialog becomes a library window. WALL-E has no other window to borrow a frame from, so the added windows use mainView's own sixteen slices at their size, in the saved theme.
- Main window placement: at the stage's origin, after the 200 ms pop.

## Port notes

Ported 2026-12-02 to `components/skins/wall-e/`:

- `frame.tsx`: the sixteen slices and the black backdrop (`Frame`, used by every window), the colour theme preference (`useColorState`), button image sets, and the added windows' title bar, content box and palettes.
- `main-view.tsx`: mainView. `toggleSkinTheme()`, `toggleFrame()`, `toggleFrameVisibility()`, `toggleButtons()`, `onResizePlayer()` and `onLoadMain()` are ported statement by statement on a copy of the properties they assign (`Ui`), committed after each run; the BnL fades go through `useAlphaBlends`. `updateMetadata()`, the clock's binding + script writes, `updateSeekToolTip()` / `fixSeek()`, `onSeekKeyPress()`, the volume's `value_onchange` / `onVolKeyPress()`, `openMediaFile()` and `onHotKeyPress()` follow the script.
- `index.tsx`: the controlView (`useControlView` with the `delayPop` mailbox: the windows appear on its second tick), the library and album windows, compact layout.
- `library-view.tsx`, `album-view.tsx`: the added windows. `meta.ts`: author "TheSkinsFactory for Disney/Pixar".

Album window: mainView's own frame (all sixteen `f_*` slices at 344 × 409, in the saved colour theme, with the WALL-E logo drawn over the bottom-right slice so a narrow EVE frame never cuts it), its title bar (the album's "Artist - Album" scrolling between the `meta_*` caps, `m_close_*` where btnClose sits) and btnZoom's "+" (`m_zoom_*` in the theme's set) at bottomSub's spot flipping between the info page (first) and the zoomed cover; right of the main window, centred on it (under it on phones, before the library); opened by default and by clicking the scrolling metadata ("Show / Hide Album Info"); resizable by the painted grip, the panel keeping itself square.

**Library window** (not in the original): "Open Media File" opens a "Media Library" window (the skin's own `locPlMl` string) in the same frame, left of the main window: `PlaylistControl` in the theme's colours (artists → albums → tracks, View Album, Shuffle; a track plays on double-click, as the dialog's file played on Open). Remembered open state (`plViewer`) and size (`plWidth` / `plHeight`), resizable from the painted grip (min 344 × 298, where the slices meet). The L hotkey still does nothing, as in the original.

**Hidden behaviours implemented**: the three themes and their remembered restore (BnL without the fade), the 500 ms BnL logo fades, the post-increment, every theme-switch offset (including the clipped mute row and the clock / volume bar that don't move), the 200 ms pop, mailbox minimize / close, Z X C V B (L a no-op), seek and volume tooltips, the clock following a drag, seek keys ±10 s with the overshoot, volume keys ±5 and the any-key unmute, the disabled video zoom with its tooltip.

**Deviations**

- No video: `vidSub`, zoom snapping and the resize corner are left out (always disabled with music in the original too).
- No upgradeView (unreachable on WMP 11).
- The metadata text takes the mouse (album window toggle); in the original it was passThrough.
- "Any volume change unmutes" is applied to the skin's own changes; the original's binding would also have fired it when the skin loaded.
- WMP's slider thumb maths are the kit's (invisible thumb, revealed foreground).

**Kit gaps worked around in the skin**: `player.setVolume` / `setMute` each re-apply the audio output with the other's value from the same render, so "volume = v; mute = false" in one handler kept the old volume; `main-view.tsx` re-applies the volume once the unmute lands. `loadViewSize` clamps saved sizes to its minimum argument, so the library reads its own saved size to keep a default (392 × 360) larger than its minimum.

**Verified** in the browser (2026-12-02): the ~200 ms pop, all three themes in turn (layout offsets, BnL logo fade, red / blue / yellow sliders, theme stills), the BnL restore after a reload, play / pause (and the C hotkey), the seek drag and clock, mute ("Sound" tooltip) and a volume arrow key unmuting with the number tooltip, the library window (opens from Open, follows the theme live, a double-clicked track plays, ×), the album window (toggled by the metadata, its + flipping info / art, the narrow EVE frame with the logo intact), Close through the exitView mailbox to the home screen and back, the compact layout; no console errors from the skin.

**Not verified**: every button's hover / pressed art by hand (only the theme button's), the Z / X / V / B hotkeys individually, the seek arrow keys, library and album resizing and the remembered library size, Return to Full Mode, `npm run build` (other skins mid-port currently break the dev build).
