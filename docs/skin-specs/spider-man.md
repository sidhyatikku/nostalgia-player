# Spider-Man (WMP 7/8 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/spider-man/source/` (`spider-man.wms`, 514 lines; `spider-man.js`, 169 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `spider-man.wmz` (41 GIFs, no mapping images, no sounds). Promo skin for Sony Pictures' *Spider-Man* (2002 film; the .wms says ©2001).

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `Spider-Man` (wms:1) |
| author | `Sony Pictures Digital Entertainment Inc.` (wms:2) |
| copyright | `©2001 Sony Pictures Digital Entertainment Inc. All rights reserved.` |
| scriptFile | `Spider-Man.js;res://wmploc.dll/RT_TEXT/#132;` |
| view events | `onload="Init()"`, `onClose="OnClose()"` |
| player events | `PlayState_onchange="OnPlayStateChange()"`, `OpenState_onchange="OnOpenStateChange()"` |

**One view**, 524×231 at load, `backgroundColor="none"`, frameless, not resizable; the script widens it to **763** while a side tray is out and makes it **416** tall while the video tray is out, and shrinks it back when they close (the top-left stays put).

| id | pos | size | z (absolute for subviews) | notes |
|---|---|---|---|---|
| `base` | 0,0 | 524×231 | 1 | base.gif, key #7d7d7d; holds every main control (wms:19-205) |
| vis subview | 129,40 (in base) | 255×80 | −1 | black; `viss` EFFECTS 255×80, click `next()`; seen through the transparent screen hole in base.gif |
| `eqtr` | 150,0 ↔ 510,0 | 253×231 | −2 / −3 (script) | eqtray.gif, hidden at load; EQ (wms:206-403) |
| `pltr` | 150,0 ↔ 510,0 | 253×231 | −2 / −3 (script) | pltray.gif, visible (tucked under base); playlist frame (wms:404-408) |
| `plst` | 537,22 | 202×197 | (windowed: always on top) | the playlist, hidden at load (wms:409-422) |
| `vitr` | 74,104 ↔ 74,215 | 450×185 | −3 | vidtray.gif, hidden; video + VIDEO SETTINGS (wms:423-513) |

## 2. Look

A rust-brown leather-and-copper panel with a gold "SPIDER-MAN" title strip, "sony.com/spider-man" under it, and **Spider-Man's masked head** peeking over the top-left corner. A black screen (visualization) above a dark status bar; a row of gold buttons in a recessed groove: a spider-emblem web link, ⏮, ⏪, a big round ▶/‖, ⏩, ⏭, ■. On the right a vertical copper volume groove whose thumb is a gold spider emblem, and a column of five square gold buttons: equalizer, video, playlist, full mode, next visualization; tiny minimize/close at the top right. Hover states light the gold (orange glyphs). Text is a pale gold #DFC88D.

Trays (same leather): GRAPHIC EQUALIZER (ten copper slots with gold spider thumbs, "RESET", "NEXT" and the preset name), PLAYLIST (an empty framed box the playlist fills), VIDEO SETTINGS (a black screen and four grooves: brightness, contrast, hue, saturation, with spider thumbs and a RESET).

## 3. States & modes

Globals (js:1-7): `vis=0`, `vid=1`, `currentPane=0`, `vidIsRunning`, `eqhold`, `plhold`, `vhold` (false).

### 3.1 Side trays: `eqMOVE()` (js:56-81), `PlMOVE()` (js:111-132), `Show()` (js:83-94)

Both trays slide between x 150 (under the base) and 510 in **1000 ms**. Opening sets `view.width = 763` first; the window only narrows back (to 524) in a tray's `onendmove` when **both** trays are back at 150 (wms:209, 407); otherwise `onendmove` calls `Show()`.

- `eqMOVE()`: toggle `eqhold`.
  - Opening: `view.width=763; eqtr.visible=true; eqtr.moveto(510,0,1000); pltr.zindex=-3; eqtr.zindex = plhold ? -2 : -3; plst.visible=false`.
  - Closing: if the playlist tray is out **and in front** (`pltr.left==510 & pltr.zindex==-2`), don't close: send it back (`pltr.zindex=-3`, hide `plst`), bring the EQ tray forward (`eqtr.zindex=-2`) and set `eqhold` back to true. Otherwise `eqtr.moveto(150,0,1000); eqtr.onendmove(eqtr.visible = false); eqhold=false`: the argument expression hides the tray **at once**, so the EQ tray vanishes instead of sliding back (it slides home invisibly).
- `PlMOVE()`: toggle `plhold`.
  - Opening: `view.width=763; pltr.moveto(510,0,1000); pltr.zindex = eqhold ? -2 : -3; eqtr.zindex=-3`.
  - Closing: if the EQ tray is out and in front, swap them instead (`eqtr.zindex=-3; pltr.zindex=-2; plst.visible=true; plhold=true`). Otherwise slide home and hide `plst` at once.
- `Show()` (at a tray's move end): if the playlist tray is out and the EQ tray home, show `plst` and hide `eqtr`; if the playlist tray is out and in front, show `plst`.

With both trays out, each tray's button brings that tray to the front; clicking the front tray's button closes it.

### 3.2 Video tray: `VidMove()` (js:96-109), `ShowVideo()` (js:134-145)

`VidMove()` toggles `vhold`: opening sets `view.height=416`, shows `vitr` and slides it from 74,104 down to 74,215 (1000 ms); closing slides it back and hides the video. At the end of each move `ShowVideo()`: back at 104 → `view.height=231`, hide `vitr`, **enable** "Next Visualization"; out → show the video and **disable** "Next Visualization".

### 3.3 Open / play state

- `OnOpenStateChange()` (js:26-34): on MediaOpen, `SetVisibility(video ? vid : vis)`.
- `SetVisibility(vis)` (js:147-169): show `viss`, hide the video, `vitr.moveto(74,104,1000)` (**closes the video tray** if it was out; a zero-distance move otherwise, whose `onendmove` still runs `ShowVideo()` a second later), `vhold=false`. `SetVisibility(vid)` opens the tray (video only).
- `OnPlayStateChange()` (js:36-54): `stat.left=290; stat.width=55`; stopped or paused hide `viss` (the black screen stays), playing shows it (no video) and narrows the status text to 50 px.
- `Init()` (js:9-18): visualization from `mediacenter`, playlist column modes, then both handlers. `OnClose()` writes the visualization back.

## 4. Intro/outro & animations

- No intro. Init's zero-distance `vitr.moveto` ends after 1 s (`ShowVideo()`), invisibly.
- Tray slides: linear 1000 ms (slow, deliberate).
- No animated GIFs.

## 5. Sounds

None.

## 6. Controls map (abs coordinates)

### Base

| control | pos | size | action | images | tooltip |
|---|---|---|---|---|---|
| WebLink | 102,183 | 42×29 | `player.launchURL('http://www.sony.com/spider-man')` | ssite / ssiteh | "sony.com/spider-man" |
| prevbutton | 146,183 | 40×29 | previous | prev / prevh | (Previous) |
| REWBUTTON | 186,183 | 40×29 | fastReverse; `enabled="wmpenabled:player.controls.fastReverse"` | rev / revh | "Video Rewind" |
| playbutton `Playb` | 224,165 | 62×62 | play (key #5E392B) | play / playh | (Play) |
| pausebutton | 224,165, z2 | 62×62 | pause; `visible="wmpenabled:player.controls.pause"` | pause / pauseh | (Pause) |
| ffwdbutton | 287,183 | 40×29 | fastForward; `enabled="wmpenabled:…fastForward"` | ff / ffh | "Video Fast Forward" |
| nextbutton | 329,183 | 41×29 | next | next / nexth | (Next) |
| stopbutton | 369,183 | 43×29 | stop | stop / stoph | (Stop) |
| volume slider | 450,38 | 16×181 | vertical 0..100, borderSize 16, `slide="false"`, foreground volbak.gif revealed from the bottom, thumb volbut.gif (spider) | | "Volume" |
| EQ | 487,51 | 26×25 | `eqMOVE()` | eqb / eqbh | "Equalizer" |
| Video | 487,82 | 26×25 | `VidMove()` | video / videoh | "Video" |
| Playlist | 487,114 | 26×25 | `PlMOVE()` | plb / plbh | "Playlist" |
| Full mode | 487,148 | 26×25 | `view.returnToMediaCenter()` | full / fullh | "Return to Full mode" |
| `nextvis` | 487,181 | 26×25 | `viss.previous()` (!) | vis / vish | "Next Visualization" |
| Minimize | 472,2 | 15×15 | `view.minimize()` | minimize / minimizeh | "Minimize" |
| Close | 490,2 | 15×15 | `view.close()` | close / closeh | "Close" |
| `metadata` | 133,133 | 157×20 | `currentmedia.name`, 8 pt (Tahoma) #DFC88D, left | | |
| `stat` statusText | 290,133 | w55 (50 while playing) | `player.status`, right-justified, word-wrapped | | |
| currentPositionText | 343,133 | w37 | 8 pt #DFC88D, right-justified, passThrough | | |
| `viss` | 129,40 | 255×80 | click `next()` | | |

### eqtr (abs = tray left,0 + rel)

| control | rel | notes |
|---|---|---|
| RESET | 22,20 | 7 pt bold underlined #DFC88D, hover white; click or Enter → `eq.reset()` |
| NEXT | 62,20 | same style; `eq.nextPreset()` (no "previous") |
| `curpreset` | 112,20 w110 | `eq.currentPresetTitle`, 8 pt bold, centred |
| `eq1..eq10` | x 28,48,68,88,108,129,150,171,193,215; y 36 | 10×181 (eqbck.gif), vertical, borderSize 21, `slide="false"`, thumb eqbutt.gif; **eq1 is −25..25, eq2..eq10 −14..14**; tooltips 31Hz … 16KHz |

### plst

Playlist at 537,22 (202×197): backgroundImage plback.gif, text #DFC88D, playing #FFFFFF, `columnsVisible=false`, Name + Time, drop-down visible; `onclick="plhimove()"` and `onmouseout="reset()"` are undefined functions (and playlists don't raise mouse events anyway).

### vitr (abs = 74, tray top + rel)

| control | rel | notes |
|---|---|---|
| brightness / contrast / hue / saturation | 299, 44 / 75 / 105 / 137 | horizontal −80..80, 133×16 (vidslide.gif revealed from the left), borderSize 16, thumb vidbutton.gif; bound to `VideoSettings vs` |
| RESET | 270,162 w120 | `vs.reset()` |
| `vidd` video | 21,38 | 180×125 |

## 7. Media features

Transport (with fast forward / rewind for media that allow them), volume, title, status, elapsed time, visualization, 10-band EQ (reset, next preset, preset name), playlist, video with brightness / contrast / hue / saturation. No seek bar, no shuffle/repeat, no mute.

## 8. Easter eggs & hidden behaviours (exhaustive)

No key handlers (except Enter on the EQ/video RESET and NEXT texts), timers, counters or random behaviour.

1. **Spidey's head** pokes out over the top-left corner of the window (part of base.gif).
2. **"Next" visualization goes back.** The "Next Visualization" button calls `viss.previous()` (wms:157); clicking the screen itself goes forward (`next()`).
3. **Tray juggling.** With both side trays out, the EQ and playlist buttons swap which tray is in front instead of closing (§3.1). The playlist control only shows while its tray is in front.
4. **The vanishing EQ tray.** Closing the EQ tray hides it at once (`eqtr.onendmove(eqtr.visible = false)`, js:78) while it slides home unseen; the playlist tray slides home visibly.
5. **Slow trays and a growing window.** Trays take a full second; the window grows to 763×416 and only shrinks back once everything is home.
6. **New track closes the video tray.** Every MediaOpen runs `SetVisibility(vis)`, which slides the VIDEO SETTINGS tray back up (js:155).
7. **Next Visualization is disabled while the video tray is out** (`ShowVideo()`, js:142-143), even for music.
8. **Mismatched EQ band.** Band 1 (31 Hz) spans ±25 while the others span ±14 (wms:254 vs 269…), so the same gain sits lower on the first bar; a preset gain beyond ±14 is rejected by bands 2-10 (the slider keeps its last accepted value).
9. **Status text shuffle.** The status field is 55 px wide, 50 px while playing (js:38-51), so the right-aligned word shifts as playback starts.
10. **Dead playlist handlers**: `plhimove()` / `reset()` don't exist.
11. `<VideoSettings enabled="true">` / `<equalizerSettings enable="true">`: harmless; `titleBar` is given twice (wms:7-8).
12. **Unreferenced images**: none (all 41 are used; the importer found no hit maps because the skin has no buttongroups).

## 9. Runtime requirements

- Predefined PREV/REW/PLAY/PAUSE/FFWD/NEXT/STOP buttons, CURRENTPOSITIONTEXT, STATUSTEXT; `wmpenabled:` on `visible`/`enabled`.
- `view.width` / `view.height` from script (top-left fixed); subview `zindex` changed at run time; `moveto` with `onendmove`; reading `left`/`top` mid-move; calling an element's `onendmove`.
- EQUALIZERSETTINGS `gainLevel1..10`, `reset`, `nextPreset`, `currentPresetTitle`; VIDEOSETTINGS `brightness/contrast/hue/saturation`, `reset`.
- Absolute subview z (vis −1 above trays −2/−3); a windowed PLAYLIST on top.

## 10. Web-port notes

- Resize the window with the script's `view.width` / `view.height`.
- Trays need timer-based move ends and live positions (`left == 510` checks).
- Music only: fast forward / rewind are unavailable for streams (disabled), the video screen stays empty; the video settings only store their values.
- sony.com/spider-man → Internet Archive.

## Port notes

Hand-ported to `components/skins/spider-man/` (2026-12-01): `index.tsx` (the window) and `main-view.tsx` (the view and spider-man.js, function for function). `WmpSlider`, `MiniPlaylist`, `useLiveMover` and `useAcceptedValues` come from `components/skins/gorillaz/extras.tsx`.

Album window: `album-view.tsx`, the playlist tray's leather (pltray.gif in slices: its rounded right-hand corners, the edges stretched whole so the light still falls from the top left, the bevelled inner panel; ALBUM where the tray reads PLAYLIST) with the base's own ✕ to close it and an invisible resize grip; the cover click flips between info and art; 300×280 (min 200×160), left of the player, as the trays open to the right and below (under it on phones, where it grows with the stage's smaller scale). The window grows evenly about its centre when a tray opens, so it then reaches under the album window's right edge. Opened by clicking the title under the screen. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button).

**Ported**
- The base panel with every button and its hover art, pause covering play while playing, the spider-thumb volume groove (lit from the bottom), title / status / time in pale gold, the visualization behind the screen hole (click: next preset).
- The three trays with 1 s linear slides, timer-based `onendmove` handlers and live `left`/`top` checks; the run-time `zindex` juggling (WMP's absolute subview z mapped to CSS stacking, ties by document order); the window resizing itself to 763 wide / 416 tall and back, top-left fixed.
- EQ tray: ten spider-thumb bars (band 1 ±25, the rest ±14, out-of-range values rejected), RESET / NEXT as underlined gold texts (Enter works), preset name. Playlist tray: the library (album drop-down and tracks on plback.gif). Video tray: brightness / contrast / hue / saturation (stored per skin, `wmp:spider-man:vs*`) and RESET.

**Easter eggs / hidden behaviours implemented**
1. "Next Visualization" goes to the previous preset; clicking the screen goes forward.
2. Tray juggling: with both side trays out, each tray's button brings it to the front; the front one's button closes it.
3. The EQ tray vanishes at once when closed (and the playlist reappears when it gets home, if its tray is out).
4. A new track slides the video-settings tray home; "Next Visualization" is disabled while that tray is out.
5. Band 1's different range, status text narrowing while playing.

**Deviations**
- Fast forward / rewind are disabled (WMP disables them for streams; the YouTube player has no fast-scan).
- No video: the video tray's screen stays empty, and the video settings only store their values.
- On a narrow screen the window rescales as it grows to 763 px (the stage fits wide windows).
- Chooser preview composed from base.gif and its buttons (`public/previews/spider-man.png`).

**Not verified**: whether calling `eqtr.onendmove(...)` as a function also ran the handler in WMP (either way nothing visible changes); whether WMP's `left` reads the in-between position mid-move.

### Kit migration

Now on the shared kit (2026-12-01): the tray moves with live mid-move positions `useMover` (`components/wmp/motion`), `MiniPlaylist` (`wmp/playlist`), `WmpSlider` and the per-range EQ `useAcceptedValues` (`wmp/sliders`), all previously imported from gorillaz' folder. Kept local: `LinkText` (an underlined, keyboard-activated TEXT; the kit `SkinText` has no underline or Enter handling).
