# Plus! da Vinci (WMP 8 skin, Microsoft Plus! for Windows XP) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/da-vinci/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `da-vinci.wmz` → `davinci.wms` (604 lines), `davinci.js` (323 lines), 43 BMPs. No GIFs, sounds or cursors. Part of **Microsoft Plus! for Windows XP** (2001), whose desktop themes (Aquarium, da Vinci, Nature, Robot, Space, Sports…) each came with a matching Windows Media Player skin. Its sibling `aquarium` uses the same script template.

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `Plus! da Vinci` (wms:6) |
| author | `Microsoft Corporation` |
| copyright | `(C)2001 Microsoft Corporation. All rights reserved.` (wms:8); js header `©2001` |
| scriptFile | `davinci.js;res://wmploc.dll/RT_TEXT/#132;` (wms:18) |
| view events | `onLoad="Init();"`, `onClose="OnClose();"` (wms:19-20) |
| player events | none |

**One view**, 626×548, `backgroundColor="none"`, no background image (every piece is a subview), `titleBar="false" resizable="false"`. Nothing outside the subviews is window.

Subviews (absolute positions; `iBaseOffsetTop = 20`, js:5):

| id | wms | pos (small mode) | pos (320 mode) | size | zIndex | notes |
|---|---|---|---|---|---|---|
| `svDisplay` | 23-67 | 297,212 | 228,50 | 157×80 / 320×240 | 6 | `Visualizer` (effects, **windowed**), `Video` (hidden), `btnAlbumArt` (hidden) |
| `svScreenCtrls` | 73-115 | 321,172 | 429,10 | 105×21 | 3 | return / small screen / 320×240 / full screen |
| `svVolume` | 121-172 | 520,157 | 553,82 | 56×153 img_volume_area | 2 | minimize, close, vertical volume |
| `svMain` | 174-323 | 0,20 | (same) | 604×410 img_davinci_base_screen | 1 | the machine: track name/duration, option buttons, seek, transport, drawer pull |
| `svDrawer` | 329-542 | 264,152 closed → 264,352 open | (same) | 218×206 img_drawer | **−1** | the hanging scroll: playlist **or** audio controls |
| `sv320` | 548-583 | hidden | 223,5 | 330×290 img_video_320 | 2 | the big monitor frame with its own name/duration texts |
| `xEqTt`, `xPlTt`, `xVisTt` | 585-601 | – | – | – | – | invisible TEXT string table |

## 2. Look

**Leonardo da Vinci's flying machine** rendered in wood, iron and canvas: on the left, two fans of pale **canvas bat wings** stretched over wooden ribs; in the middle a round wooden drum inside a heavy wooden ring held by riveted **iron clamps**, with a black iron-framed screen; behind it a stack of **wooden cog wheels** and spoked wheels, a worm screw at the bottom right. Copper/orange round knobs with dark pictograms: four over the screen (screen modes), five in a scalloped iron bracket under it (stop, previous ⏮-style ◀◀, a big play ▶, next ▶▶, pause), four on the wooden plank by the wings (album art, visualization ✲, audio controls, playlist) and two on top of the volume column at the right (– and ×). Hover = lighter, pressed = darker burnt copper. The playlist and audio controls are written on a **parchment scroll** that unrolls downwards from under the machine on two chains, weighted by a wooden rod.

| asset | size | use |
|---|---|---|
| img_davinci_base_screen.bmp | 604×410 | the machine (magenta = not window) |
| img_drawer.bmp | 218×206 | parchment on chains, wooden rod at the bottom (rows 189-205) |
| img_volume_area.bmp | 56×153 | wooden column with a slot and a scale |
| img_video_320.bmp | 330×290 | the 320×240 monitor frame, four copper sockets on top |
| btn_screen_controls_default / rv / down / colormap | 105×21 | ⧉ return, small screen, 320×240, full screen (#00FF00, #00CC00, #009900, #006600) |
| btn_option_set_default / rv / down / colormap | 51×120 | **five** knobs in the art; the map has #000099 (top, a ⧉ "return" icon), #0033CC album art, #3366FF ✲, #6699FF audio, #66CCFF playlist |
| btn_play_controls_default / rv / down / disabled / colormap | 147×35 | stop #FFCC00, previous #FF9900, play #FF6600, next #FF3300, pause #CC0000 |
| btn_minimize_*, btn_close_* | 14×14 | – and × on the volume column |
| btn_volume_slider_* | 13×13 | volume thumb (⇕) |
| btn_progress_slider_* | 13×7 | seek thumb (◀▶ on copper) |
| btn_drawer_default / rv / down | 13×13 | the iron pull tab with ▼ under the transport |
| btn_close_drawer_* | 13×16 | × on the scroll |
| btn_reset_* | 13×16 | reset knob on the scroll |
| btn_eq_slider_* | 13×16 | ◀▶ knob thumbs on the scroll |
| img_eq_slider_track_5.bmp | 19×13 | **all magenta except one black pixel** at (9,6) |

No unused images.

## 3. States & modes

Globals (js:5-50): `bEqualizerOpen=false, bPlaylistOpen=false, iDrawerClosedPos=152, iDrawerOpenedPos=352, iLastOpenDrawer=kPlaylist (1), kEqualizer=2, iVideoMode=kVideoSmall (1), kVideo320=2, speed=120` and the position tables for the two screen modes.

### 3.1 The drawer (scroll)

`svDrawer` (zIndex −1, under the machine) slides **down 200 px in 120 ms** (`moveTo(svDrawer.left, …, speed)`), `onEndMove="DrawerEndMove();"`.

- **`ToggleEqualizer()`** (js:147-175). Close: hide `btnEqualizerReset`, `txtEqualizerReset`, `btnDrawerClose`; `bEqualizerOpen=false`; hide `svEqualizer`; move to 152; tooltips: close "", EQ button and pull tab `xEqTt.toolTip` "Open audio controls". Open: `DrawerClose()` first, then `bEqualizerOpen=true`, show `svEqualizer`, reset button + text, close button; move to 352; tooltips `xEqTt.value` "Close audio controls" (close button, EQ button, pull tab).
- **`TogglePlaylist()`** (js:179-202). Close: hide close button **and the playlist at once**, `bPlaylistOpen=false`, move to 152, tooltips "" / "Open playlist". Open: `DrawerClose()`, `bPlaylistOpen=true`, show close button, move to 352, tooltips "Close playlist". The playlist itself only appears in **`DrawerEndMove()`** (js:134-143), when the move ends with `bPlaylistOpen` set.
- **`DrawerClose()`** (js:118-130): closes whichever is open **and records it in `iLastOpenDrawer`**.
- **`DrawerToggle()`** (js:97-114), the pull tab: closes the drawer if anything is open, otherwise reopens `iLastOpenDrawer`.
- Triggers: option buttons (audio → `ToggleEqualizer`, playlist → `TogglePlaylist`), the pull tab (`DrawerToggle`), the × on the scroll (`DrawerClose`).

Switching contents while open: e.g. playlist open → audio button → `ToggleEqualizer` → `DrawerClose` → `TogglePlaylist` (playlist hidden, move to 152) → back in `ToggleEqualizer` the move to 352 replaces it at once. The scroll stays down; the EQ appears immediately. EQ open → playlist button: the EQ vanishes, and the playlist appears 120 ms later (`DrawerEndMove` of the replacing zero-distance move).

### 3.2 Screen modes

- **`ShowVideoSmall()`** (js:248-275): hide `sv320`, put the screen controls at 321,172, the volume column at 520,157, the display at 297,212 157×80; `iVideoMode=kVideoSmall`; if album art is showing, `DisplayAlbumArt()` again (to swap to the small art).
- **`ShowVideo320()`** (js:279-307): show `sv320` (the monitor frame at 223,5 over the machine), screen controls at 429,10, volume column at 553,82, display at 228,50 **320×240**; `iVideoMode=kVideo320`; refresh album art likewise.
- The drawer, option buttons, transport and seek stay where they are; the machine's own name/duration texts are covered by `sv320`, which has its own (wms:560-582).
- Not persisted; the skin always starts in small mode.

### 3.3 Display contents

- `DisplayVisualizer()` (js:206-211): art and video hidden, visualizer shown.
- `DisplayAlbumArt()` (js:215-228): video and visualizer hidden, `btnAlbumArt.image = "WMPImage_AlbumArtSmall"` (small mode) or `"WMPImage_AlbumArtLarge"` (320 mode), shown. The art button is as big as the display, has no action and no tooltip, and draws the picture at its natural size from the top-left (small art 75×75, large 200×200 in WMP's album-art cache).
- `VideoStart()` / `VideoEnd()` (js:77-93): video replaces the visualizer / visualizer comes back.
- `Init()` (js:54-65): column modes, copy `mediacenter.effectType/effectPreset` into the visualizer, start in video or visualizer. `OnClose()` (js:69-73): copy them back.

## 4. Intro / outro & animations

No intro, sounds or GIFs. The only animation is the drawer slide: linear, 120 ms, y 152 ⇄ 352. Mode switches are instant.

## 5. Sounds

None.

## 6. Controls map

Positions are absolute (view coordinates) in small mode.

| control | element (wms) | pos | action | images | tooltip |
|---|---|---|---|---|---|
| Return to Full Mode | buttonelement #00FF00 (91-95) | 321,172 (group) | `view.returnToMediaCenter()` | btn_screen_controls_* | "Return to Full Mode" |
| Small Screen | #00CC00 (97-101) | | `ShowVideoSmall()` | | "Small Screen" |
| Size 320x240 | #009900 (103-107) | | `ShowVideo320()` | | "Size 320x240" |
| Full Screen | #006600 (109-113) | | `Video.fullScreen=true;` | | "Full Screen" |
| Minimize | button (131-140) | 537,162 | `view.minimize()` | btn_minimize_* | "Minimize" |
| Close | button (142-151) | 554,162 | `view.close()` | btn_close_* | "Close" |
| Volume | slider `volume` (153-171), zIndex 3 | 537,194, 13×79, vertical | `player.settings.volume=value; player.settings.mute='false';` borderSize 9 | thumb btn_volume_slider_default / rv / down, no track image | "Volume" |
| Track name | text `txtMedia` (183-195) | 302,193 w108 h16, centred | `wmpprop:player.currentMedia.name` | white 9 pt | |
| Duration | text `txtDuration` (197-209) | 416,193 w33, centred | `wmpprop:player.currentMedia.durationString` | white 9 pt | |
| Display album art | #0033CC (225-229) | 186,240 (group) | `DisplayAlbumArt()` | btn_option_set_* | "Display album art" |
| Next visualization | #3366FF (231-235) | | `DisplayVisualizer(); Visualizer.next();` | | "Next visualization" |
| Audio controls | `btnEqualizerToggle` #6699FF (237-242) | | `ToggleEqualizer()` | | "Open audio controls" ⇄ "Close audio controls" |
| Playlist | `btnPlaylistToggle` #66CCFF (244-249) | | `TogglePlaylist()` | | "Open playlist" ⇄ "Close playlist" |
| Seek | slider `seek` (252-272) | 297,295, 155×7 | `onDragEnd: currentPosition=value`; max = duration; `useForegroundProgress` (download progress), no track/foreground image; borderSize 7 | thumb btn_progress_slider_* | "Seek" |
| Stop / Previous / Play / Next / Pause | stop/prev/play/next/pauseelement (289-308) | 304,307 (group) | built-in, enabled from availability | btn_play_controls_* incl. disabled | built-in |
| Drawer pull | button `btnDrawerToggle` (311-322) | 367,348 | `DrawerToggle()` | btn_drawer_* | "Open playlist", then follows §3.1 |
| Scroll × | `btnDrawerClose` (342-352) | drawer 171,38 | `DrawerClose()`; hidden while closed | btn_close_drawer_* | "" / "Close …" |
| Playlist | `playlist` (354-367) | drawer 32,57, 156×120 | dropDownVisible, black / white, Name + Time, no headers | | |
| Audio controls | `svEqualizer` (369-516) | drawer 27,57, 166×133 | §6.1 | | |
| Reset | `btnEqualizerReset` (518-529) | drawer 34,168 | `eq.reset(); player.settings.balance = 0;` | btn_reset_* | "Reset audio controls" |
| "reset" | text `txtEqualizerReset` (531-541) | drawer 55,168 | **just a label** (no onClick) | black 9 pt | |
| Name / duration (320) | texts in `sv320` (560-582) | 234,35 w263 / 503,36 w42, centred | as above | white 9 pt | |
| Display | `Visualizer` (32-43) | 297,212 | `onClick="Visualizer.previous();"` — never raised (§8.5) | | |

### 6.1 Audio controls (`svEqualizer`, relative to the scroll)

Each row: a black 9 pt label right-justified in x 2..60, then a 100×13 slider at x 65 with `img_eq_slider_track_5.bmp` **tiled** (borderSize 8), knob thumbs btn_eq_slider_default / rv / down.

| row (top) | label | slider | range | action |
|---|---|---|---|---|
| 10 | "bass" | `bass` (395-414) | −14..14, `wmpprop:eq.gainLevel1` | `AdjustAudio(); eq.gainLevel1 = value;` |
| 32 | "treble" | `treble` (428-447) | −14..14, `eq.gainLevel10` | `AdjustAudio(); eq.gainLevel10 = value;` |
| 54 | "balance" | `balance` (461-480) | −100..100 | `player.settings.balance=value;` |
| 76 | "volume" | `eqVolume` (495-515), zIndex 3 | 0..100 | `player.settings.volume=value; player.settings.mute='false';` |

`AdjustAudio()` (js:311-321): bands 2..9 = the straight line between bass and treble, `gainLevelN = ((10-N)*bass + (N-1)*treble)/9`.

Tiled with `borderSize="8"`, the 19-px track image becomes two transparent 8-px caps and its 3-px middle (holding the single black pixel) repeated: **a dotted guide line**, one dot every 3 px, drawn as if inked on the parchment.

## 7. Media features

- Visualization in a 157×80 screen, or 320×240 in the big monitor; the app-wide preset (`mediacenter`), copied in at load and back at close.
- **Album art** of the current album in the screen (75 px or 200 px).
- Track name and duration (two copies: machine and monitor).
- Playlist (music library) and audio controls (bass/treble tilt EQ, balance, volume, reset) on the scroll.
- Seek, volume (twice), transport with disabled art.
- Video in the screen (not applicable here).

## 8. Easter eggs & hidden behaviours (exhaustive)

No key handlers, timers, random behaviour, preferences or URLs. Hidden or quirky behaviour:

1. **The scroll remembers, sometimes.** The pull tab reopens `iLastOpenDrawer`, but only `DrawerClose()` updates it (js:123, 128): closing through the scroll's × or the pull tab is remembered, closing with the option button that opened it is not. So: open the audio controls with their button, close them with the same button, pull the tab → **the playlist** comes down (the default), while the tab's tooltip still says "Open audio controls" (ToggleEqualizer set it, js:159). Trigger exactly that sequence.
2. **Swapping on a lowered scroll**: with one page open, the other option button swaps the scroll's contents without raising it; the audio controls appear at once, the playlist 120 ms late (§3.1).
3. **The rod is cut off**: the open scroll ends at y 558 but the window is 548 tall, so only the top half of its wooden rod shows (rows 189-195 of 189-202).
4. **A hidden fifth knob.** `btn_option_set_*.bmp` paint five knobs, the top one with a "return to full mode" icon, but its map colour #000099 belongs to no element: with `showBackground` false it is never drawn and can't be clicked (the base art has no knob there either, just an iron bracket). Probably moved to the screen controls.
5. **Click-to-go-back that never fires.** `onClick="Visualizer.previous();"` (wms:40) is on a `windowed="true"` effects element, and WMP doesn't raise `onclick` for windowed effects: clicking the screen does nothing.
6. **Size 320x240** turns the small screen into a big iron-framed monitor laid over the machine, moving the screen buttons and the volume column with it; **album art** switches between the small and the large picture when the mode changes (js:273-274, 305-306).
7. **Full Screen** sets `Video.fullScreen=true` (wms:112): only meaningful while a video plays.
8. **Headspace leftovers** (same Microsoft team): `visClosedPos=33, visOpenedPos=59, visIsOpen, vidIsPlaying, speed=120` (js:45-50; only `speed` is used), the string table entry `xVisTt` "Open/Close visualization chooser" (wms:597-601), and two dead functions: `PlaylistOnEndMove()` (js:232-236) and `EqOnEndMove()` (js:240-244), which refers to Headspace's `sEqView`, `bEqClose` and `eqIsOpen` and would throw if anything called it.
9. **"reset" is not a link**: the word next to the reset knob has no onClick (wms:531-541); only the knob resets (bands **and** balance).
10. **Two volume controls**: the column's vertical slider and the scroll's "volume" row, both un-muting (`player.settings.mute='false'`, a string that COM coerced to false).
11. **A one-pixel track**: the dotted guide lines under the scroll's sliders come from a 19×13 bitmap with a single black pixel (§6.1).
12. **The album-art button eats clicks**: `btnAlbumArt` is an enabled button with no onClick.
13. Typos that WMP ignored: `fontType` instead of `fontFace` everywhere (default font), `tabStop="wmpenabled:player.controls.play();"` (wms:299), `;;` and a missing `;` (js:21, 28).

## 9. Runtime requirements

- `player.OpenState`, `currentMedia.name / durationString / duration / ImageSourceWidth`, controls availability, `currentPosition`, `network.downloadProgress`, `settings.volume / mute / balance`.
- `mediacenter.effectType/effectPreset`; effects `next()`, `previous()`, `currentEffectType`, `currentPreset`, `windowed`.
- `WMPImage_AlbumArtSmall` / `WMPImage_AlbumArtLarge` pseudo images on a button.
- Subview `left/top/width/height` writes, `visible`, `moveTo` + `onEndMove` (a new move replaces the running one), `upToolTip` writes.
- `eq.gainLevel1..10`, `eq.reset()`; `Video.fullScreen`.
- `jscript:` attributes reading script globals (`jscript:iVideoSmallLeft`).
- Slider `tiled` + `borderSize` caps; `useForegroundProgress`; vertical sliders (min at the bottom).

## 10. Web-port notes

- One 626×548 canvas, clipped at its edges (the rod).
- The drawer chain is a state machine with re-entrant calls (`ToggleX → DrawerClose → ToggleY`); port it literally. `onEndMove` on a timer (also after a replacing zero-distance move).
- Album art from the library's cover URL, at 75 or 200 px from the top-left.
- Full Screen has no video to show; the closest web equivalent is putting the visualization in browser full screen.
- The playlist on the scroll is the music library.

## Port notes

Hand-ported to `components/skins/da-vinci/` (2026-12-01): `index.tsx` (window), `main-view.tsx` (the view and davinci.js, function for function, with the script's state in a ref), `extras.tsx` (album art and full screen, shared with the aquarium port). WMP element helpers (`MappedGroup`, `WmpSlider`, `WmpText`) come from `components/skins/windows-classic/extras.tsx`, `useMover` from `components/skins/headspace/extras.tsx`, `writeGains` from `components/skins/age-of-kings/extras.tsx`.

Album window: `album-monitor.tsx` (`AlbumMonitor`, shared with Aquarium), the 320x240 monitor frame img_video_320.bmp with the album in its screen, the album title in the name strip, the Small Screen / Size 320x240 knobs flipping info / art and the volume column's close button in the strip's right cell; 330x290, right of the machine (under it on phones), opened by clicking the track name on either screen.

**Ported**
- The machine, the volume column (minimize, close, vertical volume), the screen buttons, track name and duration, option knobs, seek thumb, transport with disabled art, the drawer pull tab.
- The scroll: `DrawerToggle` / `DrawerClose` / `ToggleEqualizer` / `TogglePlaylist` / `DrawerEndMove` statement for statement, including the re-entrant calls; 200 px in 120 ms (linear), ends on a timer. The playlist (music library) appears when the scroll is down; the audio controls (bass / treble tilt over the ten bands, balance, volume, reset knob + "reset" label) with their one-pixel dotted guide lines.
- Screen modes: Small Screen / Size 320x240 move the display, the screen buttons and the volume column and show the monitor frame with its own texts; the visualization resizes with them.
- Album art: the current album's cover at 75 px (small mode) or 200 px (320 mode) from the display's top-left; switching modes swaps it, "Next visualization" brings the visualization back and advances it.
- The 548-px window clips the open scroll's rod in half.

**Easter eggs / hidden behaviours implemented**
1. The scroll's selective memory: open the audio controls with their knob, close them with the same knob, then pull the tab: the playlist comes down although the tab's tooltip says "Open audio controls". (Closing with the scroll's × or the tab is remembered.)
2. Swapping pages on a lowered scroll: the audio controls appear at once, the playlist 120 ms later.
3. The hidden fifth knob (#000099, a "return" icon) stays undrawn and unclickable.
4. Clicking the visualization does nothing (its `onClick` was on a windowed effects element, which WMP never sent clicks).
5. The "reset" word is a plain label; only the knob resets (bands and balance).
6. Two volume controls, both un-muting.

**Deviations**
- No video. "Full Screen" puts the visualization in browser full screen instead of `Video.fullScreen` (Esc or a double click leaves it).
- Album art comes from the music library's cover URL (Cover Art Archive 250 px thumbnails), drawn into a 75 or 200 px square; with no cover the display stays black (WMP showed its own placeholder).
- The playlist shows the kit's header and footer rows; columns are Title and Length.
- `OnClose()` writing the preset back is implicit (the visualization is the app-wide preset).

**Verified in the browser**: drawer open / close / swap, the memory quirk (tooltip "Open audio controls", playlist comes down), 320x240 mode with large art and back to small with small art, the dotted guide lines. **Not verified**: browser full screen (not triggered in the shared test pane), the drawer slide's smoothness (checked by end state).

### Kit migration

Phase 2 (2026-12-01): the helpers borrowed from other ports now come from the kit: `useMover` (`components/wmp/motion`), `writeGains` (`components/wmp/equalizer`), `ButtonGroup` for `MappedGroup`, `WmpText` (`components/wmp/skin-text`), and `WmpSlider` with the Windows Classic preset `snap="start" thumbSize="base" tiled="caps" foregroundWhenDisabled={false}` (`SLIDER` in `main-view.tsx`). No slider here has a foreground, so foreground anchoring differences don't apply.
- `extras.tsx` keeps `AlbumArt`, `useFullScreen` and `FullScreenVis` (skin-specific; aquarium still imports them from here).
- Verified in the browser: scroll down (152 → 352) with the audio controls, treble drag with the capped dotted guide line, swap to the playlist (appears on the end event), close (back to 152), the vertical and horizontal volume thumbs at the same rounding, no console errors.
