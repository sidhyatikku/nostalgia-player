# Plus! Aquarium (WMP 8 skin, Microsoft Plus! for Windows XP) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/aquarium/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `aquarium.wmz` → `aqua.wms` (746 lines), `aqua.js` (378 lines), 52 BMPs and **5 animated GIFs**. No sounds or cursors. Part of **Microsoft Plus! for Windows XP** (2001), the skin for its underwater "Aquarium" desktop theme; it shares its script template with `da-vinci` (same team, same function names).

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `Plus! Aquarium` (wms:6) |
| author | `Microsoft Corporation` |
| copyright | `(C)2001 Microsoft Corporation. All rights reserved.` |
| scriptFile | `aqua.js;res://wmploc.dll/RT_TEXT/#132;` (wms:18) |
| view events | `onLoad="Init();"`, `onClose="OnClose();"` (wms:19-20) |
| player events | none |

**One view**, 860×600, `backgroundColor="none"`, no background image, `titleBar="false" resizable="false"`. The chest sits in the middle (`iBaseOffsetLeft=237`, `iBaseOffsetTop=88`, js:5-6); the width leaves room for the drawers and the 320×240 mode.

| id | wms | pos (small mode) | pos (320 mode) | size | zIndex | notes |
|---|---|---|---|---|---|---|
| `svDisplay` | 23-68 | 330,202 | 269,71 | 194×109 / 320×240 | 6 | `Visualizer` (effects, **windowed**), `Video`, `btnAlbumArt` |
| `svMain` | 70-174 | 308,153 | (covered by sv320) | 240×215 img_screen | 3 | silver screen frame: name, duration, a jewel, screen buttons, seek |
| `sv320` | 180-304 | hidden | 242,0 | 373×356 img_screen_resize | 5 | big screen frame: its own screen buttons, minimize/close, name, duration, seek |
| `svBase` | 310-385 | 237,88 | (same) | 383×490 img_base | 1 | the treasure chest; minimize/close; four jewels |
| `svLeftDrawer` | 391-478 | 245,193 closed → 58,193 open | 187 → 0 | 251×163 | 2 | playlist drawer, with the playlist / album art / visualization buttons on its handle strip |
| `svRightDrawer` | 484-680 | 358,193 closed → 548,193 open | 417 → 607 | 252×163 | 2 | audio drawer, with the audio button and volume on its handle strip |
| (play controls) | 686-726 | 352,326 | (same) | 149×38 | **7** | transport, above everything, lined up with both frames' painted transport |
| `xEqTt`, `xPlTt`, `xVisTt` | 728-744 | – | – | – | – | invisible TEXT string table |

## 2. Look

An open **pirate treasure chest** for an aquarium: dark planked wood with brass edges and corner fittings, overflowing with **gold coins**, two red rubies and two pale-blue diamonds lying on the coins, a **string of pearls** with a red **pendant** draped over the front, and a brass lock plate. In the open lid stands a **silver screen frame** (brushed metal, brass rivets) with brushed-silver round transport buttons under it; the lid's brass panel above has four small round brass screen buttons around a black porthole. Two **wooden drawers** with brass handles slide out sideways from behind the screen: the left one holds the playlist, the right one the audio controls, whose sliders have **gem thumbs** (cyan, blue on hover, pink when pressed). The jewels **sparkle** now and then.

| asset | size | use |
|---|---|---|
| img_base.bmp | 383×490 | the chest |
| img_screen.bmp | 240×215 | small screen frame (porthole + four sockets on top, painted transport at the bottom) |
| img_screen_resize.bmp | 373×356 | 320×240 frame |
| img_drawer_left.bmp / img_drawer_right.bmp | 251×163 / 252×163 | drawers (handle strip on the outer side) |
| btn_screen_controls_* / colormap | 130×21 | ⧉, small, 320, full (#FFCC00, #FF9900, #FF6600, #FF3300); the middle **porthole is black in the sheet** and unmapped |
| btn_screen_controls_resize_* / colormap | 130×22 | the same for the 320 frame (porthole magenta in the sheet and map) |
| btn_play_controls_* (+ disabled) / colormap | 149×38 | prev #003300, stop #006600, play #009900, pause #00CC00, next #00FF00 |
| btn_min_* / btn_quit_* | 9×9 | – and × |
| btn_playlist_* / btn_album_art_* / btn_visual_* / btn_eq_* | 26×26 / 25×26 | brass buttons on the drawer handles |
| btn_drawer_left.bmp / btn_drawer_right.bmp | 19×18 | dimpled brass pads (drawer toggles; no hover or down art) |
| btn_drawer_close_* | 8×8 | × on the open drawer |
| btn_eq_slider_* | 16×25 | gem thumbs |
| img_slider_eq_1.bmp | 16×95 | slot track for the 85-px-high vertical sliders |
| btn_volume_slider* | 12×19 | volume thumb |
| btn_progress_slider_* | 24×9 | seek thumb |
| img_animation_ruby.gif | 40×40, 10 frames | red ruby (left) |
| img_animation_diamond.gif | 32×32, 9 frames | diamond (left) |
| img_animation_pendant.gif | 55×55, 9 frames | pendant on the pearl string |
| img_animation_ruby_right.gif | 37×37, 9 frames | red ruby (right) |
| img_animation_diamond_right.gif | 33×33, 9 frames | diamond (right, on the screen frame) |

No unused images.

## 3. States & modes

Globals (js:5-76): drawer positions (`iLeftDrawerClosedPos = 245`, `iLeftDrawerOpenedPos = 58`, `iRightDrawerClosedPos = 358`, `iRightDrawerOpenedPos = 548`, `iDrawerPosY = 193`, and the 320 set 187/0/417/607), `bEqualizerOpen`, `bPlaylistOpen`, `iVideoMode` (`kVideoSmall=1`, `kVideo320=2`), `speed = 120`.

### 3.1 Drawers (independent; both can be open)

- **`TogglePlaylist()`** (js:161-182). Close: `bPlaylistOpen=false`, **playlist hidden at once**, close × hidden, `svLeftDrawer.moveTo(GetLeftDrawerClosedPos(), top, 120)`, tooltips `xPlTt.toolTip` "Open playlist" (toggle buttons), "" (close ×). Open: `bPlaylistOpen=true`, move to the opened position, × shown, tooltips "Close playlist". The playlist appears in **`LeftDrawerEndMove()`** (js:123-129), when the slide ends.
- **`ToggleEqualizer()`** (js:133-157): the same for the right drawer, except that `svEqualizer` is shown/hidden **immediately** in both directions (the right drawer has no `onEndMove`). Tooltips `xEqTt` "Open/Close audio controls".
- Triggers: left drawer: the playlist button on its handle, the dimpled pad under the buttons, the ×; right drawer: the audio button, the pad, the ×.
- Slides: left 245 ⇄ 58 (187 px), right 358 ⇄ 548 (190 px), linear 120 ms; in 320 mode 187 ⇄ 0 and 417 ⇄ 607. The drawers (z2) lie over the chest (z1) and under the screen frame (z3), so they come out from behind the screen.

### 3.2 Screen modes

- **`ShowVideo320()`** (js:265-314): `iVideoMode = kVideo320`, show `sv320`, hide the chest's own minimize/close (`svBaseMinClose`), display to 269,71 320×240, **drawers jump** (no animation) to their 320 positions (open or closed), hide the small screen buttons and seek, refresh album art.
- **`ShowVideoSmall()`** (js:212-261): the reverse.
- `GetLeft/RightDrawerOpened/ClosedPos()` (js:318-362) pick the position table from `iVideoMode`.
- The transport (z7) never moves; both frames paint their transport exactly under it.

### 3.3 Display contents

As in da Vinci: `DisplayVisualizer()` (js:186-191), `DisplayAlbumArt()` (js:195-208) with `WMPImage_AlbumArtSmall` (small mode) / `WMPImage_AlbumArtLarge` (320 mode), `VideoStart()` / `VideoEnd()` (js:103-119), `Init()` / `OnClose()` (js:80-99) syncing `mediacenter.effectType/effectPreset`.

## 4. Intro / outro & animations

No intro or sounds. Animations:

- **Sparkling jewels**: five animated GIFs on disabled `<button>`s (clicks pass through), looping forever. Authored frame delays (centiseconds), so each jewel holds still for seconds and then glints:

  | GIF | element (wms) | abs pos | delays (cs) | cycle in WMP |
  |---|---|---|---|---|
  | ruby | svBase button (358-363) | 290,369 | 500, then 9 × 10 | ≈ 6.0 s |
  | diamond | svBase button (365-370) | 342,362 | 0, **1000**, then 7 × 0 | ≈ 10.4 s (the glint runs at WMP's 47 ms minimum) |
  | pendant | svBase button (372-377) | 340,478 | 700, then 8 × 0 | ≈ 7.4 s |
  | ruby_right | svBase button (379-384) | 537,369 | 8 × 10, then 600 | ≈ 6.9 s |
  | diamond_right | svMain button (104-109) | 506,348 | 800, then 8 × 10 | ≈ 8.9 s |

  The cycles differ, so the jewels drift in and out of sync. All frames use disposal "do not dispose" over full frames.
- **Drawer slides** (§3.1), 120 ms, linear.

## 5. Sounds

None.

## 6. Controls map (small mode, absolute positions)

| control | element (wms) | pos | action | tooltip |
|---|---|---|---|---|
| Return to Full Mode / Small Screen / Size 320x240 / Full Screen | buttonelements (127-149) in `svScreenCtrlsSmall` | group 363,154 | `view.returnToMediaCenter()` / `ShowVideoSmall()` / `ShowVideo320()` / `Video.fullScreen=true` | as named |
| (same, 320 frame) | (207-229) | group 363,19 | same | |
| Close / Minimize (chest) | `svBaseMinClose` (323-356) | 558,168 / 558,181 | close / minimize | "Close" / "Minimize" |
| Minimize / Close (320 frame) | buttons (236-258) | 544,30 / 559,30 | | |
| Track name | text (80-90) | 330,185 w147, centred | `currentMedia.name`, black 9 pt | |
| Duration | text (92-102) | 481,185 w43, centred | `currentMedia.durationString` | |
| Name / duration (320) | texts (260-280) | 270,54 w267 / 541,54 w48 | | |
| Seek | slider `svProgressSmall` (152-173) | 331,312, 192×7 | borderSize 9, thumb only, `onDragEnd` seeks, download-progress foreground | "Seek" |
| Seek (320) | slider `svProgress320` (282-303) | 270,312, 319×7 | | "Seek" |
| Prev / Stop / Play / Pause / Next | elements (705-724) | group 352,326 | built-in, disabled art | built-in |
| Playlist | `btnPlaylistToggle` (417-428) | drawer 35,34 → 280,227 | `TogglePlaylist()` | "Open playlist" ⇄ "Close playlist" |
| Display album art | button (430-440) | drawer 36,70 → 281,263 | `DisplayAlbumArt()` | "Display album art" |
| Next visualization | button (442-452) | drawer 38,106 → 283,299 | `DisplayVisualizer(); Visualizer.next();` | "Next visualization" |
| Left pad | `btnLeftDrawerToggle` (454-462) | drawer 36,145 → 281,338 | `TogglePlaylist()` | follows the playlist button |
| Left × | `btnLeftDrawerClose` (404-415) | drawer 69,3 | `TogglePlaylist()`, hidden while closed | "Close playlist" / "" |
| Playlist list | `playlist` (464-477) | drawer 80,16, 155×121 | black / white, Name + Time, drop-down | |
| Audio controls | `btnEqualizerToggle` (635-646) | drawer 190,31 → 548,224 | `ToggleEqualizer()` | "Open/Close audio controls" |
| Volume | slider `volume` (652-669) | drawer 196,62 → 554,255, 12×66 vertical | borderSize 7, thumb only, un-mutes | "Volume" |
| Right pad | `btnRightDrawerToggle` (671-679) | drawer 195,145 → 553,338 | `ToggleEqualizer()` | follows |
| Right × | `btnRightDrawerClose` (496-507) | drawer 177,3 | `ToggleEqualizer()`, hidden while closed | |
| Bass / Treble / Balance | sliders (534-615) in `svEqualizer` (drawer 13,13) | 19,9 / 72,9 / 125,9, each 16×85 vertical, borderSize 13 | img_slider_eq_1 (tiled), gem thumbs; bass/treble −14..14 + `AdjustAudio()`; balance −100..100 | "Bass" / "Treble" / "Balance" |
| Labels | texts (523-594) | 0,95 / 53,95 / 106,95, w53 centred | "bass", "treble", "balance", #E2A970 9 pt | |
| reset | text (617-632) | 55,110 w50 centred | **underlined, hand cursor, `tabStop`, Space/Enter work** (`onKeyDown` keyCode 32/13); `eq.reset(); player.settings.balance = 0;` | "Reset audio controls" |
| Display | `Visualizer` (33-44) | 330,202 | `onClick="Visualizer.previous();"` never raised (windowed effects) | |

## 7. Media features

Visualization (194×109, or 320×240), album art (75 / 200 px), track name and duration, seek, transport, playlist drawer (music library), audio drawer (bass/treble tilt, balance, volume, reset), video (not applicable).

## 8. Easter eggs & hidden behaviours (exhaustive)

No timers, random behaviour, preferences or URLs.

1. **Sparkling treasure**: five jewels (two rubies, two diamonds, the pendant) glint on their own schedules (§4). They are disabled buttons: you can't click them.
2. **Keyboard reset**: the audio drawer's underlined "reset" is a focusable text with its own Space/Enter handler (wms:629-630), the only keyboard handling in these Plus! skins.
3. **A cut 640×480 mode.** The script keeps positions for a third screen size (`iScreenCtrls640Left = 745`, `iVolume640Left = 869`, js:59-62; the latter is past the 860-px window) and commented-out `sv640.visible = false;` lines (js:219, 268), next to commented-out code for movable `svScreenCtrls`, `svVolume`, `svMinClose` and `svProgress` subviews (js:220-229, 272-281, 310) that the shipped skin replaced with per-frame copies.
4. **A cut reset button**: `btnEqualizerReset` lines commented out (js:140, 150); the reset became the text link.
5. **Headspace leftovers**: `visClosedPos`, `visOpenedPos`, `visIsOpen`, `vidIsPlaying`, `widthClosed = 549`, `widthOpened = 760` (Headspace's two window widths, js:68-74), `bVisualizerOpen` (js:20), and the `xVisTt` "visualization chooser" strings (wms:740-744), none used.
6. **Asymmetric drawers**: the left drawer opens to an absolute x of 58 (187 px of travel), the right one to `311+iBaseOffsetLeft` = 548 (190 px).
7. **Drawers teleport** when the screen mode changes: `ShowVideo320` / `ShowVideoSmall` set `left` directly, keeping each drawer open or closed.
8. **Click-to-go-back that never fires** (as in da Vinci): `onClick="Visualizer.previous();"` on a windowed effects.
9. **Two pairs of window buttons**: the chest's own close/minimize (stacked, × on top) hide in 320 mode, where the big frame shows its own (side by side, – first).
10. **The porthole**: the screen-button sheets paint a black (small) or magenta (320) porthole between the buttons; it belongs to no element, so only the frame's own porthole shows.
11. **Album art** and the **320×240 mode** (with large art), as in da Vinci; **Full Screen** is `Video.fullScreen` (video only).
12. Typos WMP ignored: `fontType` (default font), `tabStop="wmpenabled:player.controls.play();"`, a missing `;` (js:43, 74).

## 9. Runtime requirements

As da Vinci (`docs/skin-specs/da-vinci.md` §9), plus: animated GIF `image` on disabled buttons (frame delays rounded up to WMP's 1/64 s tick, minimum ~47 ms), text `onKeyDown` with `event.keyCode`, `tabStop` on a text, `fontStyle="Underline"`, `cursor="hand"`; vertical sliders whose tiled background is taller than the slider (95-px image, 85-px slider, 13-px caps).

## 10. Web-port notes

- 860×600 canvas, mostly empty; the chest is centred in it.
- The two drawers are independent state machines; the left one only shows its playlist on `onEndMove` (use a timer).
- Mode switches set `left` directly: jump, don't animate.
- Play the GIFs with their authored delays (the importer's 100 ms stand-ins for 0 cs would slow the glints and stretch the diamond's cycle).

## Port notes

Hand-ported to `components/skins/aquarium/` (2026-12-01): `index.tsx` (window), `main-view.tsx` (the view and aqua.js, function for function, with the script's state in a ref), `extras.tsx` (jewel GIF timing, the drawer mover). Album art and full screen come from `components/skins/da-vinci/extras.tsx` (same Plus! template), `MappedGroup` / `WmpSlider` / `WmpText` from `components/skins/windows-classic/extras.tsx`, `writeGains` from `components/skins/age-of-kings/extras.tsx`.

Album window: `album.tsx` on da Vinci's `AlbumMonitor` (`components/skins/da-vinci/album-monitor.tsx`), the 320x240 silver frame img_screen_resize.bmp trimmed to the monitor (the lid behind it cut away, the painted transport covered by a stretched column of the bezel), album title and year in the name strip, the Small Screen / 320x240 knobs flipping info / art, btn_quit closing; 373x339, right of the chest (under it on phones), opened by clicking the track name on either frame.

**Ported**
- The chest, the small screen frame with name, duration, screen buttons and seek; the 320×240 frame with its own buttons, minimize/close, texts and seek; the chest's own close/minimize (hidden in 320 mode); the transport above everything, with disabled art.
- Both drawers as independent state machines: 120 ms linear slides (left 245 ⇄ 58, right 358 ⇄ 548; 187 ⇄ 0 and 417 ⇄ 607 in 320 mode); the playlist appears on the left drawer's (timer-based) `onEndMove`, the audio controls show and hide at once; tooltips from the string table; three ways to toggle each drawer (handle button, dimpled pad, ×).
- Screen modes: `ShowVideo320` / `ShowVideoSmall` resize the display, swap the frames and make the drawers jump to the new mode's positions.
- Audio drawer: bass / treble tilt (gem thumbs, the 95-px slot image squeezed into 85 px by its 13-px caps), balance, underlined "reset" link (bands and balance), volume on the handle strip (un-mutes). Playlist drawer: the music library.
- Album art (75 / 200 px from the display's top-left) and "Next visualization".

**Easter eggs / hidden behaviours implemented**
1. The sparkling jewels: two rubies, two diamonds and the pendant glint on their own authored cycles (≈6.0, 10.4, 7.4, 6.9 and 8.9 s), with WMP's frame timing (0 cs frames at ~47 ms) instead of the importer's 100 ms. They are click-through.
2. The keyboard-accessible "reset" link (Tab to it, Space or Enter).
3. Drawers teleporting with the screen mode, staying open or closed.
4. The asymmetric drawer travel (187 vs 190 px) and the porthole that belongs to no button.
5. Clicking the visualization does nothing (the original's `onClick` sat on a windowed effects element).

**Deviations**
- No video. "Full Screen" puts the visualization in browser full screen instead of `Video.fullScreen`.
- Album art comes from the music library's cover URL; with no cover the display stays black.
- The playlist shows the kit's header and footer rows (the footer wraps in the 155-px drawer); columns are Title and Length.

**Verified in the browser**: both drawers open with their contents, 320×240 mode with the drawers jumping and back, the jewel frame timing (sampled through the DOM). **Not verified**: browser full screen, album art in this skin (same component as da Vinci, verified there).

### Kit migration

Phase 2 (2026-12-01):
- `useDrawer` → kit `useMover` (`components/wmp/motion`): `const [pos, moveTo, , jump] = useMover(x, y)`; `setLeft(n)` → `jump(n)` (no animation, a running move's end event still fires).
- `jewel()` → kit `wmpGifCs(img, AUTHORED[name])` with the kit's `runs`; the AUTHORED delay table stays in `extras.tsx` (skin data). The private `wmpFrameMs` copy is gone.
- `MappedGroup` / `WmpSlider` / `WmpText` / `writeGains` (borrowed from windows-classic and age-of-kings) → kit `ButtonGroup`, `WmpSlider` with the Windows Classic preset `snap="start" thumbSize="base" tiled="caps" foregroundWhenDisabled={false}` (`SLIDER` in `main-view.tsx`; no slider here has a foreground), `WmpText`, `writeGains`. `AlbumArt` / `FullScreenVis` / `useFullScreen` still come from da-vinci (skin-specific).
- Verified in the browser: left drawer out with the playlist on its end event, right drawer, 320×240 mode (drawers jump to 0 / 607 without animating) and back (58 / 548), bass drag, the reset link (Enter), the ruby's frame timing (5000 ms, then ~110 ms frames), no console errors.
