# Star Wars — "Star Wars" WMP skin (TheSkinsFactory for Alienware, 2005)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/star-wars/source/` (`sw.wms`, 445 lines; `sw.js`, 1862 lines; `preview.js`, 14 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising. `docs/skin-history.md` has no entry for this skin.

Assets: 166 images (3 animated GIFs), 3 hit maps, 6 slider maps, 4 WAVs (`public/skins/star-wars/`, manifest `components/skins/star-wars/assets.gen.ts`).

The WMP skin of the **Alienware Aurora Star Wars Edition** PC (2005; the video window's idle art reads "ALIENWARE AURORA STAR WARS EDITION"). It uses TSF's 2005 Alienware template (shared with Alienware Superman, see `alienware-superman.md`): a hidden `controlView` with a preference mailbox, a main window whose round screen hides behind a **shutter iris**, a **Darth Vader intro**, image-based EQ captions, a playlist window with a media-library list, search and CD ripping, and a visualization window with a **star-rating overlay**. There is no info window (strings for one survive, §8).

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `Star Wars` (wms:9) |
| author | `TheSkinsFactory.com` |
| copyright | `© Copyright 2005. Alienware Corporation. All Rights Reserved. Star Wars logo is a trademark of Lucasfilm Ltd. and are the sole and exclusive property of Lucasfilm Ltd.` |
| Header comments | "The Skins Factory / http://www.theskinsfactory.com / info@theskinsfactory.com / Star Wars" (wms:1-7, js:1-7) |

**Main window: 442 × 254** (`main_back.png`, magenta-keyed). Preview `preview.png` 442×254 (the open state, with the STAR WARS logo).

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `previewView` (wms:11) | bg `preview.png` | 0×0 | chooser thumbnail; `onLoadSkinPreview()` (preview.js:6-14) → `currentViewID = "controlView"` | WMP | – |
| `controlView` (wms:13-16) | – | invisible | controller: `onLoadSkin()` (js:78-107) resets `vidViewer`/`exitView`, reopens pl/eq/vis/info whose `xxxViewer` pref is "true", opens `mainView`; `timerInterval=100` → `checkRemoteViewStatus()` (js:116-173) polls the mailbox prefs `remoteCallPl/Eq/Vis/Info/VidRemote/VidRemoteStart`, `minimizeView`, `exitView`; auto-opens `videoView` for video (js:176-194); hotkeys | theme load | `exitView` |
| `mainView` (wms:19-126) | 442×254 | 442×254 | the ship-shaped player; `timerInterval=1000`, `onTimer=introStart()` | controller | × (pref `exitView`) |
| `eqView` (wms:129-178) | 336×248 | 336×248 | EQ / balance / SRS / skin-sound toggle | EQ button | its × / toggle |
| `plView` (wms:181-276) | 472×256, min 500×256, resizable | saved `plWidth/plHeight` else **500×256**, height capped at 550 | playlist + library list + search + CD rip | playlist button | × / toggle |
| `visView` (wms:279-361) | 300×238, min 355×238, resizable | saved `visWidth/visHeight` else **355×238** | visualization + now-playing / rating overlay | vis button | × / toggle / auto-close for video |
| `videoView` (wms:364-411) | 300×238 | video×zoom + (42,71); idle 492×309 | video, idle art | **auto** for video | × (**stops playback**) / auto-close for audio |
| `vidRemoteView` (wms:414-440) | 263×184 | 263×184 | video settings | video window's remote button | × / video closes |

Protocol: buttons save `remoteCallXx="true"`; the controller's 100 ms timer calls `toggleView(view, prefId)` (js:616-625) and resets the mailbox. Each view's `onLoad` saves `xxxViewer="true"`; `onViewClose(id)` (js:627-637) saves "false" and closes (stopping playback for the video window). The first controller tick runs `onChangeControlPlayerState()` instead of the mailbox (`controlStatus` toggle, js:114-123).

---

## 2. Look

- **Main window**: a top-down **Millennium-Falcon-like freighter** in cream-grey panels with Alienware-orange plating: mandibles on the left, a round cockpit-dish screen on the right half. The screen is an amber HUD on dark brown: a volume arc (left, "VOLUME + −"), a seek arc (right, "SEEK + −"), transport glyphs (▶/❚❚ ■ ⏮ ⏭), ◄ mute, ✲ / III / ☰ window buttons along the top, a folder (open), the **STAR WARS** logo in the middle, the scrolling title and a small amber clock at the bottom. A glass glare (`m_glare.png`) lies over the screen.
- **Shutter** (`m_shutter_static.png`, 180×180, shaped): a cream iris disc with a yellow dome in the middle and a three-light "•••" slot; the window icons (×, ⧉, –) are painted on its upper right edge, under the real window buttons.
- Text **#EAA62F** (Tahoma 10 title and clock), playlist **#F5A317** on **#2E2E2E**, playing row white on **#E77100**, library list #EAA62F on #261800.
- **EQ** (`eq_back.png` 336×248): cream frame with orange side lights, an amber 10-band LED bank, a "BALANCE" box, ⤨ / waveform / III buttons top left; captions are **images** (`eq_0..21.png` preset names, `speaker_0..2.png` "HEADPHONES" / "NORMAL SPEAKERS" / "LARGE SPEAKERS", `srs_text`, `trubass_text`, `wow_text`).
- **Playlist / vis frames**: cream 4-corner frames (202 px and 116 px corners) with an orange bottom bar and side lights.

---

## 3. States & modes

### 3.1 Shutter (mainView)

| Layer | Element | Pos / size | z | Notes |
|---|---|---|---|---|
| Screen controls | `mainBackGroup1` (wms:31-92) | full view | 20 | volume, mute, vis/EQ/pl, open, transport, logo, seek, title, clock. **Visible from the start** (no `visible="false"`) |
| Glare | (wms:29) | 193,45 · 164×164, passThrough | 30 | `m_glare.png` |
| Shutter | `shutterSub` (wms:104) | 185,37 · 180×180, **passThrough** | 40 | `m_shutter_static.png` initially; `m_intro_anim.gif`, `m_shutter_open.gif`, `m_shutter_close.gif`, `""` |
| Static iris | `shutterStatic` (wms:105) | child, **zIndex 39** (under its parent's picture), `visible=false` | | `m_shutter_static.png` |
| Window buttons | `mainBackGroup2` (wms:94-102) | | 52 | shutter switch, ×, ⧉, – (above the shutter) |

`toggleShutter()` (js:52-74), `shutterStatus=false` initially:

| From | Actions |
|---|---|
| `shutterStatus` true (open) | bg `m_shutter_close.gif`; static on; **controls hidden**; status false; tooltip "Open Shutter" |
| false (closed) | bg `m_shutter_open.gif`; static off; controls shown; status true; tooltip "Close Shutter" |

The switch plays `button.wav` (wms:96); `shutter_open.wav` / `shutter_close.wav` calls are commented out and the files are not in the archive. The switch has no tooltip until the intro sets "Close Shutter".

### 3.2 Intro state machine (`introStart`, js:12-49; mainView timer 1000 ms; `introStatus=1`)

| Tick | Condition | Actions | Next |
|---|---|---|---|
| any | `playState==3` (playing) **or** `openState==12` (media opening) | bg `""` (no animation), static off, controls on, status toggled, "Close Shutter", `introStatus=1`, timer 0 | stop |
| 1 s | `introStatus==1`, pref `soundFX=="false"` | timer **50**, `introStatus=0` (skip Vader) | 50 ms |
| 1 s | `introStatus==1`, sounds on | **`vader.wav`** (8.41 s), timer **8500**, `introStatus=0` | 8.5 s |
| 9.5 s (or 1.05 s) | `introStatus==0` | **`intro.wav`** (4.57 s), bg `m_intro_anim.gif`, static off, controls on, status toggled (→ true), "Close Shutter", `introStatus=2`, timer 0 | stop |

`onLoadMain()` (js:202-225) applies the first row immediately when the main view loads during playback, so switching to this skin mid-song skips the whole intro.

### 3.3 Clock mode
Pref `seekStatus` ("false" = elapsed, "true" = remaining; created "false"), toggled by clicking any clock glyph (`SetTimeShowState`, js:380-402); remaining time shows a "−" (`time_dash.png`). Persisted across sessions.

### 3.4 SRS dimming (eqView)
`setSrsOn()` / `setSrsOff(speed)` (js:1380-1410) fade the speaker caption, the TruBass / WOW labels and both sliders with `alphaBlendTo(255 | 100, 300)`; on load `setSrsOff('0')` dims them instantly when SRS is off.

### 3.5 Vis overlays (visView)
Three overlays over the visualization (§6): now-playing panel (`visMeta`) and rating panel (`visRating`) start opaque, fade in over 200 ms when the pointer moves over the vis and out over **400 ms** when it leaves (only while media is open, js:1641-1653); the effect-name bar (`visName`) starts transparent and fades in (200 ms) while the pointer is over the ◀ ▶ buttons, out over 500 ms (js:1630-1639).

### 3.6 Playlist modes
Library mode (`playlist1` + `plListBox1`, "Media Library") ↔ CD-rip mode (`playlist2` with checkboxes + `plListBox2` of CD drives + a copy bar "Insert an audio CD…", "Rip Music", "Abort Copy"; "Rip Audio CD") via the third top-left button (`loadCopyPlaylist`, js:1206-1241).

---

## 4. Intro / animations

| Image | Size | Frames | Timing | Content |
|---|---|---|---|---|
| `m_intro_anim.gif` | 180×180 | 31, once | frame 0 **1100 ms**, frame 23 **500 ms**, others 60 ms (≈3.3 s) | the "•••" lights pulse, the yellow dome splits and the iris opens onto a black screen, a small STAR WARS logo grows, holds, then the HUD fades in; **last frame transparent** |
| `m_shutter_open.gif` | 180×180 | 31, once | 60 ms (frame 23: 100 ms) ≈1.9 s | same opening without the long holds |
| `m_shutter_close.gif` | 180×180 | 31, once | 60 ms (frame 6: 100 ms) ≈1.9 s | HUD fades out, logo shrinks, iris closes; **last frame = closed iris** |

Sequence on load (sounds on): t=0 closed iris (controls live underneath); t=1 s Vader speaks (`vader.wav`, 8.4 s) over the closed ship; t=9.5 s `intro.wav` + `m_intro_anim.gif`; ≈12.8 s live HUD.

Other animation: SRS fades (300 ms), vis overlay fades (200/400/500 ms), video idle art cross-fade (`vid_back.jpg` fades in over 600 ms when playback stops, then `vid_back2.jpg` over 1000 ms after 3 s, js:1804-1824). No hover GIFs; all button hovers are static PNGs.

---

## 5. Sounds

`checkSoundPref(file)` (js:348-352), pref `soundFX` (created "true" by `loadSoundPref`, js:339-346).

| File | Length | When |
|---|---|---|
| `vader.wav` | 8.41 s | intro, 1 s after the main view loads (skipped when sounds are off or something is playing) |
| `intro.wav` | 4.57 s | with `m_intro_anim.gif` |
| `button.wav` | 0.21 s | open, prev, play, pause, stop, next (main), shutter switch, EQ set group / prev / next / SRS / speaker, playlist set group, search, vis set group, video set group |
| `window.wav` | 1.29 s | vis / EQ / playlist buttons on the main screen, video remote button |

Not sounded: mute, ×, ⧉, –, the clock, sliders. `shutter_open.wav` / `shutter_close.wav` are referenced only in comments (js:62, 72).

**Skin-sound toggle**: EQ set group element #0033ff (`btnSoundFx`, wms:137): sticky, **down = sounds off** ("Turn Off Skin Sounds" / down "Turn On Skin Sounds") → `toggleSkinFx()` (js:1357-1363).

---

## 6. Controls map

### mainView
| Control | Pos / size | Images | Action |
|---|---|---|---|
| `metadata` | 233,162 · 85×30 | Tahoma 10 #EAA62F, centred, scrolling 40 ms / 1 px, passThrough | §7 |
| `time` text | 240,190 · 69 | `visible=false` (dead; still written by `updateSeekToolTip`) | – |
| title mask | 228,163, z5 | `m_meta_mask.png` (disabled button): dark corner wedges over the title's ends | – |
| `volume` customSlider | 194,70 · 30×81 | `volume.png` 390×81 = **13 frames**, `volume_map.png` | volume (unmutes), tooltip = value while changing, "Volume" on release; `onVolKeyPress` ±5 |
| `mute` | 227,59 · 14×15 | `m_mute_*` | sticky, "Mute"/"Sound" (no sound) |
| `btnVis` / `btnEq` / `btnPl` | 246,49 / 272,48 / 295,53 | `m_vis_*`, `m_eq_*`, `m_pl_*` | `window.wav` + mailbox; Show/Hide tooltips via `updateToolTip` |
| open | 221,151 | `m_open_*` | `button.wav`; `openMediaFile('file')` (`theme.openDialog`) "Open Media File" |
| prev / play / pause / stop / next | 221,120 / 226,101 / 226,101 / 239,84 / 258,74 | `m_*_no/hov/do` + `_dis` | `button.wav` + action; pause visible while pausable |
| logo | 248,114 · 55×25 | `m_logo_no.png`, disabled | the STAR WARS logo |
| `seek` customSlider | 326,118 · 30×67 | `seek.png` 330×67 = **11 frames**, `seek_map.png` | max = duration; clock follows the drag (`value_onchange=drawSeekDigits`); release seeks; tooltip "m:ss / total" while dragged; `onSeekKeyPress` (open media only) ±10 s |
| clock (z22) | 247,191: "−" 0, d1 7, d2 16, ":" 25, d3 30, d4 39 | `time_1..4.png` (90×12, glyphs 0-9 at 9 px), `time_dash.png`, `time_sign.png` (":") | click any → `SetTimeShowState`; digit tooltips "Click to show remaining time" / "Click to show elapsed time" |
| `btnShutter` | 315,24 · 14×14, z52 | `m_shutter_*` | `button.wav` + `toggleShutter()` |
| × / ⧉ / – | 331,62 / 342,78 / 349,94, z52 | `m_close_*`, `m_fullmode_*`, `m_min_*` | Close (pref `exitView`), Return To Full Mode, Minimize (pref `minimizeView`) |

### eqView (children of `eq_back.png`; glare `eq_glare.png` 22,36, z20, passThrough)
| Control | Pos | Action |
|---|---|---|
| set group (`eq_set_*`, 62×19; group `button.wav`) | 20,11 | #0000ff ⤨ crossfade (sticky, 7000); #0033ff waveform = skin sounds (§5); #0066ff III "Reset Equalizer" (`eq.reset()`, balance 0, tooltip, `setPresetText`) |
| × | 300,12 | `onViewClose('eqViewer')` |
| ◀ / ▶ preset | 40,48 / 171,48 | `button.wav`; previous / next preset; `setPresetText` |
| preset caption | 84,54 | button whose **image** is `eq_<eq.currentPreset>.png` (`setPresetText`, js:1441-1445): 0 DEFAULT, 1 ROCK, 2 RAP, 3 GRUNGE, 4 METAL, 5 DANCE, 6 TECHNO, 7 COUNTRY, 8 JAZZ, 9 ACOUSTIC, 10 FOLK, 11 NEW-AGE, 12 CLASSICAL, 13 BLUES, 14 OLDIES, 15 REGGAE, 16 OPERA, 17 SWING, 18 SPEECH, 19 MUSIC 56k, 20 MUSIC 28k, 21 CUSTOM; tooltip = preset title |
| `eq1..eq10` customSliders | x 47+14n, y 71 · 10×90 | `eq_slider.png` 160×90 = 16 frames, `eq_slider_map.png`; −14..14; `setPresetText` on change; `eqKey` Up/Right +1, Down/Left −1 |
| `balance` customSlider | 223,67 · 78×10 | `balance_slider.png` 78×130 = **13 frames stacked vertically**; −100..100; tooltip = value while changing; `sliderKey` ±10 |
| `btnSrs` | 250,115 | `eq_srs_*` (hoverDown = hover), sticky → `setSrsEffect()` |
| speaker | 250,151 | `eq_speaker_*` + `_dis`, enabled = SRS → `toggleSpeaker()` (0→1→2→0) |
| speaker caption | 217,137 | image `speaker_<size>.png`, tooltip = speaker name, disabled |
| `truBass` / `wowEffect` | 87,190 / 231,190 · 72×10 | `srs_slider.png` 72×130 = 13 vertical frames; 0..100; enabled = SRS; `sliderKey` ±9 |
| labels | 229,103 `srs_text` ("WOW EFFECTS"); 34,190 `trubass_text`; 166,190 `wow_text` | disabled image buttons |

### plView (W×H)
| Control | Pos | Action |
|---|---|---|
| frame | `pl_top_left` / `pl_top_right` / `pl_bot_left` / `pl_bot_right` 202×124 corners, `pl_top_tile` (68×132) and `pl_bot_tile` from x 202 (68+W−472 wide), side tiles from y 124 (8+H−256 tall) | |
| set group (`pl_set_*`, 62×19; group `button.wav`) | 20,11 | #0000ff shuffle, #0033ff repeat (sticky, synced on `modeChange`), #0066ff "Rip Audio CD" / "Show Playlist" (sticky) → CD-rip mode |
| × | W−35,13 | `onViewClose('plViewer')` |
| `playlist1` in `plFrame` | 22,37 · W−186×H−112 | columns #/Title/Artist/Album/Bitrate/Length, background image `pl_background.png` (dark stripes), colours from `formatPlColors` (js:771-805) |
| search | W−156,44: edit box (98×14, Verdana 8 #EAA62F on #261800, "Search…", clears on focus / restores on blur) + `pl_search_*` button (disabled until text) | Enter or the button → `onMlSearch` (js:1175-1200): every library item whose author, title, album, album artist or genre contains the text (case-insensitive) |
| "Media Library" / "Rip Audio CD" caption | W−145,76 | Tahoma 8 bold |
| `plListBox1` | W−156,93 · 129×H−168 | "Now Playing", CD drives, every saved playlist (minus three picture playlists); select → shows it in `playlist1`; double-click → plays it (js:1001-1025) |
| footer | 35,H−58: "N Items in <list>"; W−97,H−58: total file size "x.xx MB/GB" (or "CD Drive") | `updatePlInfo` / `calcPlSize` (js:1059-1140) |
| grip | W−33,H−33 `pl_resize.png` | "Resize"; arrow keys ±20 px (`onViewResize`, js:697-717) |

### visView (W×H)
| Control | Pos | Action |
|---|---|---|
| frame | `f_*` corners 116×115, tiles from 116 / 115 | |
| set group (`vis_set_*`, 40×19, map `vis_set_map.png`; group `button.wav`) | 20,11 | #0000ff previous / #0033ff next visualization (+ effect-name bar) |
| × / grip | W−35,13 / W−33,H−33 | |
| `visFrame` | 21,36 · W−42×H−71, black | effects + overlays |
| `visMeta` | top-left, (W−42−100)×44, `vis_star_back.png` tiled | artist (12 pt, y 21) and **track title** (14 pt bold, y 0) in #F5A317; "There are no items in playlist" when empty |
| `visRating` | top-right 100×44 | five stars at x 0/20/40/60/80: `vis_star_off` (hover `vis_star_on`) to rate 1-5 (`rateSong('10'/'40'/'60'/'80'/'99')`), `vis_star_on` (hover `vis_star_hov`) for the user rating, `vis_star_auto` for WMP's auto rating; caption "Rate Song" / "Rating" / "Rated" / "Auto Rated"; `vis_star_big.png` placeholder when the playlist is empty |
| `visName` | bottom 20 px, `vis_star_back2.png` | "Effect - Preset" |

---

## 7. Media features

- **Title** (`updateMetadata`, js:406-474): open media → `"<status> - <author> - <title> / <playlist name>"` (scrolls when wider than 85 px); otherwise `"<author> - <title> / <playlist name>"` (not scrolling); empty with no playlist.
- **Clock**: 4 glyph strips + dash + colon, elapsed/remaining (persisted). Returns early while the playlist is empty.
- **Volume/seek arcs** with keyboard; mute.
- **Playlist**: library list, search, item count and size footer, shuffle/repeat, CD ripping (`playlist2.copy()` / `abortCopy()`).
- **EQ**: 10 bands, presets with image captions, reset (+balance), crossfade, SRS WOW, speaker size, TruBass, WOW, balance.
- **Vis**: effects + now-playing + **star rating** (writes `UserRating` into the media library) + effect name.
- **Video**: auto-open, zoom 75/100/150/200 % (`onVideoZoom`, js:1715-1730), resize, idle art, settings remote (brightness / contrast / saturation / hue, labels reset on click).

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Darth Vader intro** (js:12-49): the ship sits closed for a second, then `vader.wav` plays (8.4 s) before the iris opens with `intro.wav` and the STAR WARS logo animation. Trigger: load the skin (with skin sounds on).
2. **Sound switch skips Vader**: with skin sounds off (EQ waveform button down) the intro jumps straight to the iris animation at ≈1.05 s (timer 50 ms, js:26-31), silently.
3. **Playing skips the intro**: if playback is running when the main view loads (`onLoadMain`, js:215-224) or at any intro tick (js:14-23), the shutter just vanishes, no animation, no sound. Pressing Play (or X) during Vader's line makes the iris disappear at the 9.5 s tick.
4. **Blind controls before the intro**: the controls group is visible from the start and the shutter is `passThrough`, so during the closed 9.5 s every control under the iris (transport, volume, seek, mute, open, vis/EQ/pl, clock) already works. After the user closes the shutter the group is hidden and they don't.
5. **Shutter switch** (14×14 at 315,24, above the iris): "Close Shutter" plays the HUD fade-out / logo / iris close, "Open Shutter" the reverse. Clicking it during the intro wait opens the iris early; the intro then plays its own animation and flips `shutterStatus` back to false, so the next click replays the *opening* instead of closing (two clicks to close).
6. **Clickable clock**: elapsed ↔ remaining (persisted pref `seekStatus`); the clock follows the seek arc while you drag it (scrub preview).
7. **Image-based captions**: preset names and speaker names are 22 + 3 pre-rendered bitmaps; WMP's 21 presets map 1:1 to `eq_0..20`, `eq_21` = CUSTOM (manual slider moves). Speaker sizes read HEADPHONES / NORMAL SPEAKERS / LARGE SPEAKERS.
8. **Star rating in the vis window**: hover over the visualization to reveal the now-playing and rating panels; click a star to rate the track (stored in the media library); they fade away 0.4 s after the pointer leaves.
9. **Effect-name bar** appears only while hovering the ◀ ▶ vis buttons (or after clicking them), not on its own.
10. **Hotkeys** on every view (`onHotKeyPress`, js:666-695): 122/90 `z` previous, 120/88 `x` play, 99/67 `c` pause, 118/86 `v` stop, 98/66 `b` next, 108/76 `l` open file. Focused sliders: volume ±5, seek ±10 s, EQ bands ±1 dB, balance ±10, TruBass/WOW ±9, grips ±20 px.
11. **Video idle art**: when a video stops, the video window shows Darth Vader ("ALIENWARE AURORA STAR WARS EDITION", `vid_back.jpg`) and 3 s later cross-fades to Obi-Wan and Yoda (`vid_back2.jpg`) — the dark side gives way to the light. Video-only.
12. **Library quirks**: `fillListBox` hides "All Pictures", "Pictures rated 4 or 5 stars" and "Pictures taken in the last month" by index arithmetic; height capped at 550 px "to fix a listbox issue" (js:756); the size footer reads "CD Drive" whenever any file size is unknown (`NaN`).
13. **Leftovers from the template**:
    - `locShowInfo` / `locHideInfo` "Show/Hide Star Wars Information" and `remoteCallInfo` handling exist but there is **no info view**; `locShowBars` / `locHideBars` ("Bars Visualization") and `locOpenShutter2` "Close Outer Shutter" (Half-Life 2's three-state shutter) are unused.
    - Dead functions: `onFastFwd` / `onRewind`, `onVolInc` / `onVolDec` (reference missing `btnVolUp` / `btnVolDown`), `fixSeek` (`screenTrackTime`), `updateAlbumArt` / `toggleAlbumArt` (`plAlbumArt`), `toggleVidDrawer` / `checkVidDrawer` (`vidDrawer`).
    - Broken bindings: `visible="wmpprop:mainModeVis.visible"` on both vis overlays (no such element), `visible="wmppprop:visFrame.visible"` (typo) on the effects, `currentEffectType_onchange` on a `<player>` element.
    - Referenced but missing: `shutter_open.wav`, `shutter_close.wav` (commented), `pl_copy_left.png`, `pl_copy_right.png` (CD copy bar ends), `pl_dropdown.png`, `pl_dropdown_arrow.png` (commented), `pl_shuff_*`, `pl_rep_*` (commented), `vid_drawer_do.png`, `vid_drawer_do1.png` (dead drawer).
    - **Unreferenced images** (per the importer): `eq_1..21.png` and `speaker_1..2.png` are built at run time by `eval`; `vid_set_map.png` is truly unused (the video strip borrows `vis_set_map.png`).

---

## 9. Runtime requirements

- Controller view + mailbox preferences; `theme.openView/closeView`, `view.minimize/close/returnToMediaCenter`.
- `view.timerInterval` as a sequencer (1000 → 8500 / 50 → 0); subview `backgroundImage = ""`.
- `customSlider` with **vertical** film strips (balance, TruBass, WOW, video), horizontal ones elsewhere.
- Button `image` swapped at run time (`eval("presetText.image='eq_N.png'")`); `upToolTip` bound with `wmpprop:`.
- `alphaBlendTo` on buttons, sliders and subviews.
- `listbox`, `editbox`, `playlist` with `backgroundImage` / `checkboxesVisible` / `copy()`; `mediaCollection`, `playlistCollection`, `cdromCollection`, `newPlaylist`, `setItemInfo("UserRating")`.
- Fonts: Tahoma 8/10, Verdana 8, Arial 8; text size 12/14 in the vis overlays.

---

## 10. Web-port notes

1. Gate the intro on the first click; until then show the closed iris over live controls.
2. `vader.wav` + 8.5 s wait is long but intended; keep it, and keep the skip paths (sounds off, already playing).
3. Vertical film-strip custom sliders need a local slider (the kit's `CustomSlider` only slices horizontally).
4. EQ captions: map `useEqualizer().presetTitle` to the index of `EQ_PRESETS` (21 → CUSTOM).
5. Ratings: no media library; keep them per track in local preferences.
6. Playlist: host `PlaylistControl` in `plFrame`; the library list becomes the album list ("Now Playing" + albums), search filters the library; CD ripping is out of scope.
7. Video window, remote and idle art: leave out (audio only).

---

## Port notes

Ported 2026-12-01 to `components/skins/star-wars/` (`index.tsx`, `main-view.tsx`, `side-views.tsx`, `playlist-view.tsx`, `extras.tsx`).

Album window: the visualization window's frame, ◀ ▶ pair (flips between the info page and the zoomed cover), close button and resize grip (`side-views.tsx` `AlbumView`), 360×290 (min 355×238) left of the player, from 36 px above its top down to its bottom so it clears the playlist below (the closed-by-default vis window opens on that side too), opened by clicking the HUD's scrolling metadata. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

**Ported**
- Main window (442×254) with every HUD control, pressed / disabled art, the glare, the title's corner mask, the glyph clock (persisted elapsed/remaining pref `seekStatus`) following the seek arc while dragging; window buttons above the iris.
- `introStart` and `toggleShutter` statement for statement (`introStatus` / `shutterStatus` in a ref, the view timer reprogrammed 1000 → 8500 / 50 → 0), gated on the first click: Vader (`vader.wav`) at 1 s, `intro.wav` + `m_intro_anim.gif` at 9.5 s; the 50 ms fast path when skin sounds are off; the instant open when something is playing at load or at any intro tick. Static iris under the GIFs; HUD hidden while closed by the user; shutter click-through.
- EQ: bands, presets with the bitmap captions (`eq_0..21`, CUSTOM for manual moves), reset (+balance), crossfade, the skin-sound switch (down = off), SRS with the 300 ms dimming of the speaker caption / labels / sliders (instant on open), speaker-size bitmaps, TruBass / WOW, balance with its numeric tooltip; arrow-key steps (±1 dB, ±10, ±9).
- Playlist window (500×256, resizable, arrow keys on the grip): the kit's `PlaylistControl` as "Now Playing" over `pl_background.png`, the "Media Library" list box (Now Playing + every album: click shows its tracks, double-click plays it and returns to Now Playing), the search box (Search… placeholder, Enter or the magnifier) over artist / title / album, "N Items in <list>" footer, shuffle / repeat.
- Vis window (355×238, resizable): visualizer, now-playing panel (title over artist, "There are no items in playlist"), the star rating panel (rate 1-5, "Rate Song" / "Rating" / "Rated", the big empty-stars placeholder with no playlist), both fading out 400 ms after the pointer leaves the visualization while media is open and back in on hover; the effect-name bar fading in while hovering ◀ ▶ and out over 500 ms.
- Sounds per §5, hotkeys Z X C V B L, open-window prefs.

**Easter eggs implemented (how to trigger)**
1. Vader intro: power on with nothing playing and wait 9.5 s.
2. Skip Vader: EQ → waveform button (down), then reload / reselect the skin: the iris opens at once.
3. Skip the whole intro: start playback (X or the play glyph, clickable through the closed iris) before the 9.5 s tick, or switch to the skin while a song plays.
4. Blind controls: during the wait every HUD control under the iris already works.
5. Shutter switch: the small button at the top of the dish (above the ×). Clicking it during the wait reproduces the "two clicks to close" quirk.
6. Clock: click the digits (remembered across sessions).
7. Ratings: open the vis window and hover the visualization; click a star. Stored per track in this skin's preferences (`rating:<YouTube id>`).

**Deviations**
- Video window (Vader → Obi-Wan/Yoda idle art), video remote and CD ripping left out; the CD button on the playlist strip has no element. File-open → library.
- The library list box lists albums, not WMP playlists; picking one shows a local track list (`extras.tsx` `TrackList`), since the kit control can't be pointed at an album from outside. Search results play their album from the chosen track (the player has no ad-hoc playlists).
- The size footer shows the list's total length when tracks know their durations (most don't), instead of a file size.
- `openState==12` ("media opening") is approximated by the player's "buffering" state.
- No auto-ratings (WMP's `UserEffectiveRating`), so the `vis_star_auto` stars never show.

**Kit gaps worked around locally**: `extras.tsx` `StripSlider` (custom slider with a vertically stacked film strip), `CornerFrame` (4-corner frame), `TrackList` (track list for an arbitrary album / search results), `totalDuration`.

**Not verified**: compact layout; sounds by ear; the exact pixel fit of the vertical-strip sliders' hit maps; the effect-name bar's fade when leaving the buttons by keyboard.

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged.
- `extras.tsx` removed: `StripSlider` → kit `CustomSlider layout="vertical"` (balance, TruBass, WOW; its `BLANK` stand-in image went with it), `CornerFrame` → kit `layer`, `TrackList` / `TrackRow` / `totalDuration` → kit `playlist` (identical code).
- No re-exports kept: Alienware Superman, Transformers and Darkfussioon now import those helpers from the kit, so nothing imported `star-wars/extras`.
- The clock's drawSeekDigits arithmetic → kit `seekDigits`. The `Glyph` cells stay local (an out-of-range glyph draws nothing, unlike `DigitCell`).
- Vis prev/next: the wrapper's `onPointerLeave` → `GroupElement.onLeave` on both buttons.
- Checked in the browser: balance drag (frame 11 of 13 at 84) and arrow key, TruBass drag with SRS on, a library album's track list, the vis window frame and its name bar fading in (200 ms) and out (500 ms) across both buttons; no console errors.
