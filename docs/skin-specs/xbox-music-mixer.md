# XBOX Music Mixer — WMP skin (TheSkinsFactory, 2003)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/xbox-music-mixer/source/` (`mmixer.wms`, 300 lines; `mmixer.js`, 1056 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Assets: 110 images (4 animated GIFs), 4 hit maps, 1 slider map, no cursors, **no sounds** (`public/skins/xbox-music-mixer/`, manifest `components/skins/xbox-music-mixer/assets.gen.ts`). Archive dates 2003-11-03 … 11-13, matching the launch of Xbox Music Mixer (PC software for streaming music and photos to the Xbox, autumn 2003). `docs/skin-history.md` has no entry for it.

TheSkinsFactory's late-2003 controller template (the same `controlView` mailbox protocol as Half-Life 2 and World of Warcraft) wrapped around a purple, pebble-shaped **Xbox Music Mixer remote**: a round green screen behind an iris-less "glass" shutter, and a **second colour theme** (`_2` images, white/silver on grey) that the whole skin switches to.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `XBOX Music Mixer` (wms:8) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2003, Microsoft Corporation. All Rights Reserved.` |
| Header comments | `http://www.theskinsfactory.com`, `info@theskinsfactory.com`, "XBOX Music Mixer" (wms:1-5, js:1-5) |

**Main window: 344 × 422** declared (`mainView`); the art `main_back.png` is 202×411, so the right 142 px and bottom 11 px of the view are empty. Preview `preview.png` 200×410 (the skin, green theme, shutter open).

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `mediaSwitcherView` (wms:10) | bg `preview.png` | 0×0 | `onLoadPreview()` (js:44-50) → `controlView` | WMP | – |
| `controlView` (wms:12-15) | – | invisible | `onLoadSkin()` (js:52-85) reopens views by pref, opens `mainView` and **always opens `eqView`**; `timerInterval=100` → `checkViewStatus()` (js:87-125) polls the mailboxes `remoteCallPl/Eq/Vis/Info/Meta`, `minimizeView`, `exitView`; auto-opens `videoView` for video (`checkControlPlayerState`, js:132-151) | theme load | `exitView` |
| `mainView` (wms:17-82) | 344×422 | 344×422 | the remote; `timerInterval=1500` → `toggleShutter()` | always | Close → `exitView`; `mainShutDown` also saves `exitView=true` |
| `plView` (wms:86-125) | 343×365, **min 363×354**, resizable | saved `plWidth/plHeight` else 363×354 (`autoSizeView`, js:442-461) | playlist | ☰ → `remoteCallPl` | × (`closeView('plViewer')`) |
| `visView` (wms:128-165) | 343×365, **min 280×350**, resizable | saved `visWidth/visHeight` else 280×350 | visualizations | ✲ → `remoteCallVis` | × / auto-close for video |
| `eqView` (wms:168-223) | 265×207 | 265×207 | EQ + balance + SRS | III → `remoteCallEq`, **and every skin load** | × |
| `videoView` (wms:226-298) | 343×365, min 300×350 | snaps to video×zoom + (23,200) | video, zoom, settings drawer | auto for video | × (**stops playback**) |

`onLoadSkin` also reopens `infoView` / `metaView` and the controller polls `remoteCallInfo` / `remoteCallMeta`, but **those views don't exist** in this .wms: leftovers from the template (along with the "Show/Hide Media Mixer Information" tooltips in `locSub`, wms:77-78).

---

## 2. Look

- **Main window**: a glossy purple, rounded "pebble" remote (202×411). At the top a ring of four green buttons around a big round ▶ (⏮ ▶ ⏭ on top, folder and ■ below), the pause button replacing ▶ while playing. In the middle a **round green screen** (dark green glass) with three small icons (⧉ – ×) for the window, the time (Arial 11 bold) and a ruler-style **seek bar** with a triangle thumb, then the scrolling title. Below it the blue "XBOX MUSIC MIXER" logo (a link), two round buttons (◐ colours, ◉ shutter), a pill holding III / ☰ / ✲ / 🔈 (EQ, playlist, vis, mute), speaker grilles, and at the bottom a **green arc volume bar** (`volume_1.png`, 24 frames stacked vertically, 85×27 each).
- **Theme 1 ("green")**: green `#99FF00` icons and text.
- **Theme 2 ("white")**: `m_cover.png` (159×156 at 22,78) covers the screen with grey-lavender glass; every button sheet, the seek bar, the volume arc and the shutter animations switch to their `_2` versions (white / silver icons); text turns white.
- **Shutter** (129×127 at 36,93): a black glass disc. `shutter_open_N.gif` flashes it white and fades into the screen (theme 1 to green, theme 2 to lavender); `shutter_close_N.gif` is the reverse. Both end on a fully transparent frame; `shutter_close_static.png` is the closed disc.
- **Secondary windows**: purple frames with a dark screen and speaker grilles along the bottom; round green icon buttons top-left (⇅ shuffle, ⟲ repeat / ◀ ▶ vis), green × top-right, quarter-round grip. The frames leave the bottom **116 px of the view empty** (`f_bot_*` are 149 tall at H−265): room for the video window's slide-out drawer. Playlist: `#99FF00` on black, playing row black on `#99FF00`.
- **EQ** (265×207): purple panel with a dark screen holding ten LED-bar sliders (lit from the bottom up to the thumb), ◀ preset ▶, four round buttons (III reset, ⤨ crossfade, (•) SRS, ×), three small bars (balance, TruBass, WOW) and a round speaker-size button; labels in green with a dark and a magenta shadow (three stacked texts).

---

## 3. States & modes

### 3.1 Colour themes ("eColor")

Pref `eColor`: `"true"` = theme 2, anything else = theme 1 (the images the .wms declares).

- **Main** — `toggleColors()` (js:806-822), the ◐ button "Toggle Skin Colors": flips `eColor`, and **at once** sets `time` / `metadata` to white (`#ffffff`) or green (`#99FF00`), shows / hides `mainCover`, and `setMainColor(n)` (js:782-804) `eval`s 14 assignments built from strings: `pauseBtn`, `set1` (incl. disabled sheet), `set2` images, `seek.backgroundImage / thumbImage / thumbHoverImage`, `volume.image` → `…_n.png`. `loadMainPrefs()` (js:473-484) applies theme 2 at load.
- **Followers** — each secondary window polls `eColor` on its own 500 ms timer and switches only when it differs from its `xColorCheck` flag: `checkPLColor` (js:844-870: `plSet`, `plClose`, playlist foreground `#ffffff` / `#99FF00` and playing background), `checkVisColor` (js:893-915: `visSet`, `visClose`), `checkEqColor` (js:948-982: `eqSet`, `eqSpeaker`, the three small bars' `eq_slider_3_n`, the ten bands' `eq_slider_n`, and the five main label texts white / green), `checkVidColor` (js:1017-1055). Each also applies theme 2 in its `onLoad`. So **the other windows follow the main window up to half a second later**, each on its own timer.

### 3.2 Shutter — `toggleShutter()` (js:7-41), global `shutterStatus = true` (closed)

| From | Actions |
|---|---|
| open (`false`) | `shutterSub.bg = shutter_close_2.gif` if `eColor` else `_1`; `mReturn`, `mMin`, `mClose`, `seek` **disabled**; `shutterStatic` visible; status = true; `timerInterval = 0` |
| closed (`true`) | `shutterSub.bg = shutter_open_2.gif` / `_1`; those four enabled; `shutterStatic` hidden; status = false; `timerInterval = 0` |

`shutterSub` (z20) is **passThrough**, which is why the script disables the window buttons and the seek bar under the closed glass. Z-order intent: the close GIF ends transparent and `shutterStatic` (a child, which WMP would draw over its parent's animation) belongs **under** it (HL2 rule).

### 3.3 Window toggles

The EQ / playlist / vis elements write their mailbox; the controller calls `toggleView(name, id)` (js:419-428). Their tooltips are recomputed on mouse-over (`updateToolTip`, js:295-305) by `eval`ing `locShow…` / `locHide…` texts: "Show/Hide Equalizer", "Show/Hide Playlist", "Show/Hide Visualizations".

---

## 4. Intro / animations

- **Start-up**: the main window opens with the closed black disc (`shutter_close_static.png`). After **1.5 s** the view timer runs `toggleShutter()`: the disc flashes white and fades into the green (or lavender) screen; the timer is then stopped for good.
- GIF timing: all four shutter GIFs use **0 cs** frames (25-26 frames). WMP shows each for 3 ticks (≈ 46.9 ms): ≈ 1.2 s per animation. The importer stores them as 100 ms (2.5-2.6 s).
- No hover animations (all static PNGs), no fades, no drawers outside the video window.
- Video drawer (not ported): `toggleVidDrawer` (js:760-771) `moveTo(0, h−116 | h−232, 500)` into the empty band under the frame; `checkVidDrawer` on end.

---

## 5. Sounds

None. `toggleSkinFx()` (js:604-610) toggles a `soundFX` pref, but no button calls it and the skin ships no WAV files: a leftover of the template.

---

## 6. Controls map

### mainView (`mainBackFrame`, z3, unless noted)

| Control | Pos / size | Images / map | Action |
|---|---|---|---|
| `mainBack` | 0,0 · 202×411, z1 | `main_back.png` | window shape |
| `mainCover` | 22,78 · 159×156, z2 | `m_cover.png` | theme 2 only |
| `metadata` | 52,172 · 98×30 | Arial 8 `#99FF00` / white, centred, scrolling 80 ms / 2 px, passThrough | §7 |
| `time` | 72,140 · 60 | Arial 11 bold `#99FF00` / white, centred | `currentPositionString`, "00:00" when Stop isn't available |
| `pauseBtn` | 80,24 · 41×40, z10 | `m_pause_no/hov/do_N.png`; `visible=wmpenabled:pause` | pause |
| `set1` | 38,13 · 130×110 | `m_set1_no/hov/do/dis_N.png`, map `m_set1_map.png` | #0033ff prev, #0000ff play, #00ccff next, #0066ff "Open Media File" (`openFile('file')`), #0099ff stop; in the screen #00ffff "Return To Full Mode", #00ffcc "Minimize" (→ `minimizeView`), #00ff99 "Close" (→ `exitView`) |
| `seek` | 48,162 · 108×8 | `seek_slider_N.png` background, thumb `seek_thumb_N.png` / hover `seek_thumb_hov_N.png`, slide=false, borderSize 4 | max = duration; `onDragEnd` seeks; tooltip "Seek", "m:ss / duration" on position change (`updateSeekToolTip`, js:307-337), "Seek" again on mouse-up |
| logo | 51,238 · 101×24 | `m_logo_no/hov/do.png` | "Visit XBOX Music Mixer Website" → `launchURL('http://www.xbox.com/musicmixer')` |
| `set2` | 70,263 · 56×93 | `m_set2_no/hov/do_N.png`, map `m_set2_map.png` | #0000ff ◐ "Toggle Skin Colors"; #0033ff ◉ shutter (**no tooltip**); #0066ff III EQ; #0099ff ☰ playlist; #00ccff ✲ vis; #00ffff 🔈 mute (sticky, "Mute" / "Sound") |
| `volume` | 57,371 · 85×27 | `volume_N.png` 85×648 = **24 frames stacked vertically**, map `volume_map.png` | volume + unmute; tooltip = the number while changing, "Volume" on mouse-up; `volKey` |
| `shutterSub` | 36,93 · 129×127, z20, passThrough | §3.2 | |

### plView / visView (W×H)

Frame: `f_top_left` (0,0, z5), `f_left_s` (0,91, tiled down), `f_bot_left` (0,H−265), `f_bot_s` (131,H−265 across), `f_bot_right` (W−150,H−265), `f_right_s` (W−150,91), `f_top_right` (W−150,0), `f_top_s` (131,0). Top-left set at 7,4 (map `pl_set_map.png`); × `f_close_*_N` at W−30,4; screen box (black, z10) at 12,39 · (W−23)×(H−200); grip `f_resize.png` at W−31,H−149 (`cursor="sizenwse"`, "Resize - Use Mouse or Arrow Keys", `viewResizer` ±20 px).

| View | Top-left set | Content |
|---|---|---|
| plView | `pl_set_*_N`: #0000ff shuffle, #0033ff repeat (sticky, "Turn Shuffle On/Off", "Turn Repeat On/Off", synced by `updateShuffRep` on `modeChange`) | `playlist1`: bg black, fg `#99FF00` / white, playing black on `#99FF00` / white, columns # / Title / Artist / Album / Type / Length, drop-down with `pl_dropdown*.png` (not in the archive) |
| visView | `vis_set_*_N` over a `pl_set_no_1.png` subview: #0000ff "Previous Visualization", #0033ff "Next Visualization" | windowless effects in a black box |

### eqView (265×207, `eq_back.png`)

| Control | Pos | Action |
|---|---|---|
| `eqSet` (5,3; `eq_set_*_N`, map) | #0000ff "Reset Equalizer" (`eq.reset(); balance = 0; balance.toolTip = 'Balance'`); #0033ff crossfade (sticky, window 7000 ms); #0066ff SRS WOW (sticky); #0099ff "Close"; #00ccff / #00ffff previous / next preset |
| `eq1..eq10` | x 21,44,66,89,112,135,158,180,203,226 · y 54 · 13×67 | thumb `eq_thumb.png` / hover, `foregroundImage eq_slider_N.png` revealed from the bottom to the thumb (slide=false), borderSize 8, −14..14, tooltips 31hz…16khz |
| `balance` | 16,147 · 76×12 | thumb `eq_thumb_2(_hov).png`, fill `eq_slider_3_N.png`, −100..100; tooltip = the value while changing, "Balance" on mouse-up |
| `truBass` / `wowEffect` | 16,162 / 16,177 · 76×12 | same art, 0..100, enabled = SRS |
| `eqSpeaker` | 198,145 · 28×26 | `eq_speaker_*_N`, disabled `eq_speaker_dis.png`, enabled = SRS: "Next Speaker Size" (`toggleSpeaker`, js:612-618) |
| `eqPresetText` | 78,38 · 109 | Arial 8 bold, centred |
| speaker name | 172,176 · 87 (+ shadows at 171,175 `#300c2c` and 173,177 `#c232b4`) | Verdana 7 bold, centred, visible with SRS |
| labels | "Balance" 98,145; "TruBass" 98,160; "WOW Effect" 98,176 (same three-text emboss) | |

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:191-229): on status change with media open, `"<status> - <author> - <name>"`; on playlist change without open media, `"<author> - <name>"`. A playlist change while media is open **appends** the new name to the existing text (until the next status change rewrites it).
- **Volume keys** (`volKey`, js:365-389): 39 Right / 38 Up +5, 37 Left / 40 Down −5, then unmute.
- **Seek keys**: `seekKey` (js:391-415) exists but the seek slider has no `onKeyDown`, so it never runs.
- **Hotkeys** (`viewHotKeys`, js:245-274), every view: 122/90 z/Z previous, 120/88 x/X play, 99/67 c/C pause, 118/86 v/V stop, 98/66 b/B next, 108/76 l/L open file (`openFile('file')`, which also starts playback).
- **Playlist**: shuffle / repeat, saved size. **EQ**: bands, presets, reset (+ balance), crossfade, SRS WOW, speaker size, TruBass, WOW, balance. **Vis**: bound to `mediacenter.effectType/effectPreset`.
- **Video**: zoom (50/75/100/150/200 %, "Change Video Size - Current: N% - Next: M%", or "Click To Set Video Size" after a manual resize), drawer with brightness / contrast / saturation / hue sliders whose labels reset them on click or Enter. Closing it stops playback.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Second colour theme** (js:782-1055): the ◐ button turns the green remote white: the screen gets a lavender cover, every icon sheet, the seek bar and the volume arc swap to `_2` art, the text turns white. The choice is saved (`eColor`).
2. **Ripple**: the playlist, visualization and EQ windows each poll the theme every 500 ms on their own timers, so they **follow the main window a moment later**, one by one (EQ bands, bars, labels and speaker button included).
3. **Theme-matched shutter**: the ◉ button (no tooltip) closes the screen with a white flash into black glass, and opens it with the flash fading into green or lavender: `toggleShutter` picks `shutter_*_1` or `_2` from the theme at the time of the click.
4. **Start-up**: the screen is closed for 1.5 s, then opens. Clicking ◉ during those 1.5 s opens it early and cancels the timer.
5. **Window buttons under the glass**: while the shutter is closed, the ⧉ – × buttons and the seek bar in the screen are disabled (the shutter is passThrough, so the script has to). Before the first opening they are still enabled: for the first 1.5 s you can minimize or close through the closed glass.
6. **The EQ always opens** with the skin: `onLoadSkin` opens `eqView` a second time without checking its pref (js:82), so closing the EQ only lasts until the next load.
7. **Live tooltips**: volume shows its number while dragging and "Volume" on release; balance likewise; seek shows "m:ss / total"; the EQ / playlist / vis buttons say Show or Hide.
8. **Hotkeys** Z X C V B and L (L opens a file and plays it).
9. **Logo link**: the XBOX MUSIC MIXER logo opens xbox.com/musicmixer.
10. **Template leftovers**: `infoView` / `metaView` / `remoteCallInfo` / `remoteCallMeta` and the "Show/Hide Media Mixer Information" tooltips for views that don't exist; `toggleSkinFx` / `soundFX` with no button and no sounds; `seekKey` never wired; `displayVisText` / `hideVisText` refer to a `visEffectsSub` that doesn't exist; `checkPlayerState`'s video branch commented out; `pl_dropdown.png` / `pl_dropdown_back.png` referenced but missing from the archive; `vid_drawer_2.png` is 160×116, half the height of `vid_drawer_1.png`, so the theme-2 video drawer would be cut short.
11. **Unreferenced images**: the importer's 39 "unused" `*_2` files are all built at run time by the `eval`ed colour tables (§3.1); every image in the archive is used.

---

## 9. Runtime requirements

- `controlView` with a 100 ms mailbox timer; per-view 500 ms timers.
- `eval` of strings that assign image properties; `theme.loadPreference` polled from several views.
- Sticky buttonelements bound with `wmpprop:`; `pausebutton`; `buttongroup` with `disabledImage`.
- `slider` with `slide="false"` + `foregroundImage` (reveal from min to the thumb), `thumbHoverImage`, `onDragEnd`, `onPositionChange`.
- `customSlider` with a vertically stacked film strip.
- Fonts: Arial 8 / 11 bold, Verdana 7 bold.

---

## 10. Web-port notes

1. Reuse World of Warcraft's `useControlView` (same mailbox protocol); the followers are plain 500 ms polls (no fades, unlike WoW).
2. Shutter stacking: `shutterStatic` under the GIF; WMP frame timing (≈ 47 ms frames).
3. EQ needs a reveal slider (vertical, min at the bottom) with hover thumbs and an enabled state.
4. The volume strip is vertical (halo-2's `StripSlider` handles stacked strips).
5. Open File / L → the library; video window left out.
6. xbox.com/musicmixer → `https://web.archive.org/web/2003/http://www.xbox.com/musicmixer`.

---

## Port notes

Ported 2026-12-01 to `components/skins/xbox-music-mixer/` (`index.tsx`, `main-view.tsx`, `side-views.tsx`, `extras.tsx`). Preview: the skin's own `preview.png`. `meta.main` is the declared 344×422 view (the art is 202×411 at its top-left).

Album window: the vis window's purple frame (`side-views.tsx` `Frame`: slices, themed ◀ ▶ set, ×, resize grip, following the colour theme) in `AlbumView`, 320×420 (304 painted; min 280×350) left of the main window (where the vis window, closed by default, also opens), opened by default and by clicking the scrolling title; ◀ ▶ and the cover flip between info and art.

**Ported**
- The `controlView` mailbox protocol via World of Warcraft's `useControlView` (`remoteCallPl/Eq/Vis`, `minimizeView`, `exitView`), with the windows' `xxxViewer` prefs (the playlist starts open as the library) and the **EQ forced open on every load**.
- Main window: every button and state (set1 with its disabled sheet, the pause button, set2 incl. the sticky mute, the logo link to `web.archive.org/web/2003/http://www.xbox.com/musicmixer`), the seek bar (tooltip "m:ss / total" or "Seek"), the vertical volume strip (halo-2's `StripSlider`; numeric tooltip while dragging, "Volume" on release; unmutes), title and time ("00:00" when stopped).
- `toggleShutter` statement for statement, including the 1.5 s start-up opening, the theme-matched GIFs at WMP's ~47 ms frame timing, the window buttons and seek bar disabled while closed, and the static disc under the close animation.
- Both colour themes: the main window switches at once (`eColor`), and the playlist, visualization and EQ windows each follow on their own 500 ms poll (`useThemeFollower`), including the EQ band / bar art, label colours and the playlist colours.
- Playlist (shuffle / repeat, saved `plWidth/plHeight`), visualization window (prev / next, saved `visWidth/visHeight`), EQ (bands lit from the bottom, balance with live tooltip, crossfade, SRS, TruBass / WOW and speaker size gated on SRS, three-layer embossed labels). Hotkeys Z X C V B L.

**Easter eggs implemented (how to trigger)**
1. Second colour theme: the ◐ button under the logo; watch the other windows follow a moment later.
2. Shutter: the ◉ button next to it (no tooltip); the flash colour matches the theme.
3. Start-up: the screen opens after 1.5 s; clicking ◉ earlier opens it early. Minimize / Close in the screen work through the closed glass during those 1.5 s.
4. The EQ reopens with the skin even after you close it.

**Deviations**
- Video window, zoom and drawer left out; Open Media File / L open the library (without starting playback).
- `mainShutDown`'s `exitView = "true"` isn't written on unmount (it only closed the controller with the main window). The `infoView` / `metaView` mailboxes are dropped (those views don't exist).
- The grip's tooltip is the shared `ResizeGrip`'s "Resize". The playlist uses the kit's drop-down (the skin's `pl_dropdown*.png` are missing from the archive anyway). Window placement is mine.
- The buttongroups draw their whole sheet (WMP drew only mapped regions over the parent's art); the sheets are transparent outside the buttons, so this looks the same.

**Kit gaps worked around locally** (`extras.tsx`): `FillSlider` (slider `foregroundImage` revealed to the thumb, vertical or horizontal, with hover thumb, enabled state and release callback), `useThemeFollower` / `themed` (the eColor theme follower), `zeroCs` (WMP timing for 0 cs GIFs). Reused: `useControlView`, `remoteCall`, `ResizeGrip`, `loadViewSize`, `useSaveViewSize` (world-of-warcraft/tsf-template), `StripSlider` (halo-2).

**Verified in the browser**: start-up opening, theme 2 on all three open windows, shutter close in theme 2 (static disc under the transparent last frame). **Not verified**: playback-dependent states (pause button, seek tooltip while playing), compact layout, hotkeys, the vis window.

### Kit migration

Now on the shared kit (2026-12-01): `zeroCs` (`components/wmp/gif-timing`), the volume strip as `CustomSlider layout="vertical"` (its strip is picked at run time; previously halo-2's `StripSlider` alias), and `useControlView`, `remoteCall`, `ResizeGrip`, `loadViewSize`, `useSaveViewSize` from `wmp/tsf`. `FillSlider` is the kit `WmpSlider` with `REVEAL_SLIDER` (`snap="none" keys="none" dragEmptyRange slide={false} thumbTakesMouse={false}`; the last keeps the 1 px the thumbs stick out of their sliders from taking the mouse, as before) and `revealKeys` (±range/28, onChange only); its `onRelease` is `onCommit`. Kept local by design (`extras.tsx`): the colour themes (`ID`, `colorOf`, `themed`, `textColor`, `useThemeFollower`) and those two slider settings.
