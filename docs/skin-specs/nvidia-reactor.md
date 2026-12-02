# NVIDIA Reactor — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/nvidia-reactor/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `nvidia.wms` (506 lines), `nvidia.js` (2176 lines), `preview.js` (13 lines). Line numbers refer to the UTF-8 copies in `skins-src/nvidia-reactor/source/`.
Assets: 310 files, 6.7 MB. `frames/` holds 129 JPG intro frames (3.6 MB) plus a Thumbs.db.

---

## 1. Identity

| Field | Value |
|---|---|
| theme title | `NVIDIA Reactor` (wms:9) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2004, NVIDIA Corporation. All Rights Reserved.` |
| year | 2004 |

### Views

There is **no hidden controlView** in this skin. `mainView` is the root, and almost everything is a **mode inside one window**.

| id | size | purpose | open / close |
|---|---|---|---|
| `previewView` (wms:11) | `preview.png` 400×382: a promo composite of main, EQ and video-remote with "Created by: www.TheSkinsFactory.Com" | Skin-chooser thumbnail. `onLoadSkinPreview()` (preview.js:5-13) sets size 0 and `theme.currentViewID = "mainView"`. | — |
| `mainView` (wms:15-418) | **285×301** default and min. Resizable in vis/video/playlist modes. **Playlist mode min is 700×480.** | Compact black "reactor" player with four mutually exclusive modes: **Audio**, **Playlist** (incl. CD-rip sub-mode), **Visualization**, **Video**. Has a JPG intro. | Root view. Close via the × in the top-right cluster (`view.close()`). Opens `eqView` on load if pref `eqViewer=="true"` (js:44-47). |
| `eqView` (wms:421-470) | 285×277, fixed | Equalizer / balance / SRS / skin-sound / crossfade | ||| buttons in any mode → `toggleView('eqView','eqViewer')`. Close → `onViewClose('eqViewer')`. |
| `vidRemoteView` (wms:473-502) | 153×234, fixed | Floating "video remote": brightness, contrast, saturation, hue | TV icon in video mode → `toggleView('vidRemoteView','vidRemoteViewer')`. Reopened automatically on video mode if the pref is true (js:316-319, 52-55). It closes itself when non-video plays (js:2159-2174). |

---

## 2. Look

- **Chassis**: a glossy **black, rounded, rugged** handheld shape with angled side "flaps" and grey chrome bevels. Bright **NVIDIA lime green (#9DE24F / #9ee250)** accents.
  - Top-left: the NVIDIA eye logo badge (lime) plus the "nVIDIA" italic wordmark.
  - Top-right: a cluster of ⧉ / − / ×.
  - Bottom-left: a transport bar (|◀ ■ ▶ ▶|).
  - Bottom-right: a ridged resize corner.
  - Side rails: left has «, a vertical seek slider and »; right has a "00" volume readout, a vertical volume slider and a speaker/mute button.
- **Center "screen"** (audio mode): a **green glass display** built from `s_*` 9-slice pieces with a mode toolbar on top: (eye-orbit "playback animation", ⇄ shuffle, ↻ repeat … folder / ✱ / ≡ / |||).
  - When playing it shows a **crackling green electric-arc "reactor"** animation.
  - When paused it shows a calm green sine wave.
- **Metadata strip**: bold Tahoma 7 lime text and 15-px lime LCD digits "MM:SS" just above the transport.
- **Playlist mode**: the window grows to ≥700×480.
  - Left column: a 140×135 rounded black tile that shows the **"The way it's meant to be played" badge** by default (or album art, or playback anim), a white search field with a green magnifier, and a white listbox.
  - Right: a white playlist grid with **green (#9ee251) now-playing rows**.
- **EQ** (`eq_back.png` 285×277): black panel with lime NVIDIA logo, ◀ ▶ preset bar, 10 vertical black slider wells, "L BALANCE R", a speaker label button, SRS ON/OFF, TruBass/WOW wells, and bottom buttons (|||, wave, crossfade).
- **Video remote** (`vid_remote_back.png` 153×234): black panel with four slider wells (BRIGHTNESS, CONTRAST, SATURATION, HUE).

---

## 3. States & modes

Mode prefs (exactly one is "true"): `modeAudio`, `modePl`, `modePlCopy`, `modeVis`, `modeVid`. `modeCleanUp()` (js:504-522) clears them all. It also hides album art when leaving playlist mode and calls `onCloseVis()` when leaving vis mode.

| mode | entered by | visible | window size (`setModesMinWidth`, js:525-549) | resize grip |
|---|---|---|---|---|
| **Audio** (`audioModeToggle`, js:242-277) | end of intro (`onEndAlphaBlend` of `introAnim`); ♪ button in vis/playlist modes; ≡ again in playlist mode; ✱ again in vis mode; when video stops | `mainModeAudio`: green screen, playback/pause anim at (44,106) 197×87 | **forced to 285×301** (min 285×301) | hidden |
| **Playlist** (`plModeToggle`, js:345-401) | ≡ button (audio, vis or video mode) | `mainModePlaylist`, `playlist1`, `plListBox1`; plPlaybackAnim at (23,15) 135×135 | min **700×480**, then `autoSizeView('mWidth','mHeight')` (last saved size, clamped) | shown |
| **Playlist / CD-rip** (`plCopyModeToggle`, js:403-450) | rip button in playlist mode (toggles back) | `playlist2` (checkboxes, rip status), `plListBox2` (drives), `plCopySub` bar | same as playlist | shown |
| **Visualization** (`visModeToggle`, js:279-297) | ✱ button (audio, video or playlist mode) | `mainModeVis`: effects at (45,106) w−90 × h−214, overlays | min 285×301, `autoSizeView(mWidth,mHeight)` | shown |
| **Video** (`vidModeToggle`, js:299-322) | **automatic** when `playState==3` and `ImageSourceWidth>0` (`checkForVideoPlaying`, js:149-168) | `mainModeVid`, video at (45,106) w−91 × h−214 | min 285×301, then autosize or zoom-snap | shown |

- When video is playing, `audioModeToggle()` redirects to video mode (js:246-250).
- When playback stops after video (`videoItem && modeVid`), the skin returns to audio mode (js:133-137).
- `metadata` strip layout per mode: audio/vis/vid use left 55, width w−101. Playlist uses left 220, width w−266, so the metadata moves right of the left column.
- `mWidth`/`mHeight` are shared by all resizable modes. They are saved on resize-grip mouse-down and by video zoom.

### Playback animation (audio/playlist modes)

- Pref `audioVis` (default "true", js:16-19).
- `togglePlaybackAnim()` (js:1353-1389) toggles it via the eye-orbit button.
- `showAudioPlaybackVis()` (js:1245-1277):
  - in audio mode: fades `playbackAnim` 0→255 over 500 ms, or swaps from pauseAnim (pause fades out over 500 ms, playback set to 255)
  - in playlist mode: the same with `plPlaybackAnim` / `plPauseAnim`
- `showAudioPauseVis()` (js:1279-1300): fades `pauseAnim` (or `plPauseAnim`) in over 500 ms on top.
- `hideAudioVis()` (js:1302-1351): 200 ms fade-out on stop or toggle-off.
- In vis/video modes the anims are moved off-screen and set to 0 size and alpha 0 (`removeAudioVisuals`, js:325-343).
- In playlist mode the left tile is **mutually exclusive** between playback anim, album art and the mini visualization (`plVis`). Turning one on turns the others off (js:653-664, 1369-1387, 487-498).

### Intro state

- Pref `introAnim` is set "true" on every load (js:23). `introStatus` starts false and `fCount=1`.
- See §4. When it finishes it fades out (500 ms), sets `introAnim=false`, and the `onEndAlphaBlend` → `audioModeToggle()`.
- If video starts during the intro, `checkForVideoPlaying()` hides the intro instantly and goes to video mode (js:153-159).

### Post-intro polling

`onViewTimer` at 100 ms forever (js:201-220) syncs:
- `btnEq.down` ⇐ pref `eqViewer`. `btnEq2/3/4` mirror it through `down="wmpprop:btnEq.down"`.
- `btnRemote.down` ⇐ `videoItem && vidRemoteViewer`.

---

## 4. Intro/outro & animations

### 4.1 Intro: 128 JPG frames + `intro.wav`

- Element: `introAnim` (wms:383). It sits at (17,2), is 252×296, zIndex 50, `passThrough="true"`, so controls underneath stay clickable. It starts with `frames/intro_f1.jpg`.
- Frame pattern: `frames/intro_f{fCount}.jpg` (js:184), fCount 2…128. `intro_f129.jpg` exists but is a blank magenta frame and is never shown.
- Driver: `onViewTimer()` (js:174-221) with `mainView timerInterval="500"`.

| tick | action | next interval |
|---|---|---|
| t=0 | f1 shown (static: dark grey NVIDIA logo on a black panel) | 500 |
| 1st tick (0.5 s) | `checkSoundPref('intro.wav')` (9.16 s) starts; `fCount=2` → f2 | **500** (js:186-189) |
| f3…f32 | 50 ms each | 50 |
| **f33** | hold | **500** (js:190-193) |
| f34…f77 | 50 ms | 50 |
| **f78** | hold | **500** |
| f79…f93 | 50 ms | 50 |
| **f94** | hold | **500** |
| f95…f127 | 50 ms | 50 |
| **f128** | `introAnim.alphaBlendTo(0,500)`, pref `introAnim=false`, interval 100 (js:194-199) → `onEndAlphaBlend="audioModeToggle();"` | 100 (polling) |

- Nominal total ≈ 0.5 + 0.5 + 6.1 + 1.5 + 0.5 = **9.1 s**, which matches `intro.wav` (9.16 s). Here the designer synced to the nominal 50 ms. On real WMP (62.5 ms effective ticks) it runs to about 10.6 s. **Port at nominal 50 ms, or slave the frames to audio time.**
- Content, from the contact sheet:
  - f1–f33: the NVIDIA eye logo "powers on" from grey to lime; the transport and side buttons light up. Hold.
  - f34–f53: lime light bars race along the chassis rails; the logo panel starts to tilt.
  - f55–f77: the logo panel is replaced by the round **"The way it's meant to be played"** NVIDIA badge.
  - **f78 = "rotation begin"**, hold.
  - f79–f93: the panel rotates and retracts, revealing black glass with side rails.
  - **f94 = "rotation end"**, hold.
  - f95–f109: a green scan line expands.
  - f110–f121: green energy streaks and the glass screen materialise.
  - f122–f128: the final green screen with toolbar icons and "00:00", which matches the live audio mode beneath.
  - The names come from the frames' Thumbs.db: `rotation_begin_f78.jpg`, `rotation_end_f94.jpg` (see §8).
- The intro plays **on every load regardless of play state**. It is only skipped when video starts.

### 4.2 Looping GIFs (all loop forever)

| file | frames × delay | where |
|---|---|---|
| `m_playback_anim.gif` 197×87 | 45 × 100 ms (4.5 s) | `playbackAnim`, audio-mode screen: **green electric lightning arcs** while playing |
| `m_pause_anim.gif` 197×87 | 30 × 100 ms | `pauseAnim`: a slow green sine-wave line while paused |
| `pl_playback_anim.gif` 135×135 | 30 × 100 ms | `plPlaybackAnim`, playlist left tile |
| `pl_pause_anim.gif` 135×135 | 30 × 100 ms | `plPauseAnim` |
| `m_logo_hov.gif` 47×35 | 5 × 70 ms | logo hover pulse |
| `*_hov.gif` (m_top, m_audio, m_set, m_music, m_prev, m_next, m_pause, m_ffwd, m_frev, m_mute, pl_shuff, pl_cd, vis_nav, vid_set) | 10 × 100 ms | hover glow pulse |
| `eq_close_hov`, `eq_fx_hov`, `eq_reset_hov`, `eq_xfade_hov` | 9 × 100 ms | EQ hover pulse |

### 4.3 Fades

- Vis overlays: `visMeta` / `visRating` in 200 ms on mouse-move over the effect or rating area; out in 400 ms on mouse-out, only if media is open. `visName` in 200 / out 500 on hovering prev/next (js:1901-1924).
- EQ labels: 255 ↔ 70 alpha, 300 ms (or 0 ms on load) with SRS on/off.
- Intro fade-out: 500 ms.

### 4.4 Filmstrips

- `volume.png` 18×1500 = **100 frames of 15 px**. Each frame is a 2-digit lime LCD number. **Frame 0 (top) reads "99", frame 99 (bottom) reads "00".**
- Time strips `time_1..4.png` are 150×11, 15 px per digit.

---

## 5. Sounds

`checkSoundPref()` (js:1404-1408) plays only when pref `soundFX=="true"`, which defaults to "true" (js:1397-1402).

| file | duration | when |
|---|---|---|
| `intro.wav` | 9.16 s | First intro tick (js:178) |
| `win.wav` | 0.30 s | Mode/window buttons: ✱ vis, ≡ playlist, ||| EQ (audio, vis and video toolbars), playlist ≡ (`multiModeToglePl`), ♪ audio-mode button in playlist mode, CD-rip button, video-remote button |
| `button.wav` | 0.05 s | Open file, playback-anim toggle, shuffle, repeat, album art, search, rewind, ffwd, prev, stop, pause, play, next, vis prev/next, video zoom, EQ prev/next preset, speaker, SRS on/off, reset, FX, crossfade. Note: the ✱ button in **playlist** mode uses button.wav. |

Silent controls: the logo, ⧉ / − / ×, mute, ♪ in vis mode, star ratings, sliders, time clicks, close buttons, and video-remote reset labels.

**Mute setting:** EQ → `btnSoundFx` (wms:453) → `toggleSkinFx()` (js:2036-2050). It shows `eq_fx_on.png` when sounds are **off**; tooltips "Turn On Skin Sounds" / "Turn Off Skin Sounds". There is no other skip or mute for the intro animation.

---

## 6. Controls map

### Always visible (mainView)

| element (wms) | position | action | tooltip |
|---|---|---|---|
| logo (39) | (28,3) 47×35 `m_logo_no` / `m_logo_hov.gif` / `m_logo_do` | `player.launchURL('http://www.nvidia.com')` | "Visit the NVDIA homepage" (sic) |
| `m_nvidia_text` (40) | (77,11), disabled | wordmark | — |
| buttongroup `m_top` (41-45) | (w−107, 0) 86×34, map `m_top_map.png` | `#0000ff` `view.returnToMediaCenter()`, `#0033ff` `view.minimize()`, `#0066ff` `view.close()` | "Return To Full Mode", "Minimize", "Close" |
| rewind (50) | left rail (25,98) top | `onRewind()` −10 s | "Rewind" |
| `seek` vertical slider (52-55) | left rail, top 15, h = rail−29, thumb `m_thumb_*` | drag-end sets position; arrow keys ±10 s; tooltip "MM:SS / duration"; `value_onchange` → `drawSeekDigits` | "seek" / "Seek" |
| ffwd (57) | left rail bottom | `onFastFwd()` +10 s | "Fast Forward" |
| customSlider `volume2` (318-320) | right rail top (w−43,98), 18×15; `volume.png` 100-frame "00–99" readout; `volume_map.png` **solid white** | Clicking or dragging sets the volume to the map value, which is **always max (100)**, and unmutes. See §8. | "Volume" |
| `volume` vertical slider (322-325) | right rail | volume 0–100, unmute; arrow keys ±5 | "Volume" |
| `mute` (327) | right rail bottom, sticky | toggles mute | "Mute" / "Sound" |
| `metadata` text (332-333) | strip (55, h−106) | scrolling now-playing text, 80 ms / 2 px | — |
| `time1..4` + `timeSign` (338-359) | strip right (w−80+…): digits at 0 / 17 / 39 / 56, colon at 33 | click → `SetTimeShowState()` (elapsed ↔ remaining) | dynamic |
| buttongroup `m_prev` (365-368) | (21, h−36) 63×36 | `#0000ff` prev, `#0033ff` stop | default |
| pausebutton (369) | (84, h−36), zIndex 2, `visible=wmpenabled:player.controls.pause` | pause | default |
| buttongroup `m_next` (370-373) | (84, h−36) | `#0000ff` play, `#0033ff` next | default |
| `mainResize` (378-380) | (w−59, h−36) | `view.size('bottomright')`, `saveViewSize('mWidth','mHeight')`, `onVideoResize()` (zoom → "Click To Set Video Size") | "Resize" |

### Audio mode (65-95)

- `m_set` group (67-70) at (49,84), map `m_set_map.png`. Only `#0000ff` is wired: `btnAudioAnim` (eye-orbit icon) → `togglePlaybackAnim()`, tooltip "Show/Hide Playback Animation". The right half of the image (the CD-rip glyph) is covered by the shuffle group.
- `pl_shuff` group (71-74) at (76,84): `btnShuffle` / `btnRepeat`. They are sticky; `down` comes from `jscript:player.settings.getMode(...)`, and `onShuffRepeatModeChange` keeps them in sync.
- `m_audio` group (76-81) at (w−114,84), 60×22:
  - `#0000ff` folder → `openMediaFile('file')`, "Open Media File"
  - `#0033ff` ✱ → `visModeToggle()`, "Show Visualizations"
  - `#0066ff` ≡ → `plModeToggle()`, "Show Playlist"
  - `#0099ff` ||| `btnEq` → `toggleView('eqView','eqViewer')`, dynamic "Show/Hide Equalizer"

### Playlist mode (100-214)

- Toolbar at (180,5) inside the mode:
  - `m_set` group (anim, `btnPlAudioAnim`) at 0
  - `btnAlbumArt` (`pl_cd_*`, toggles album art) at 26
  - `m_set` group #2 at 19, where only `#0033ff` `btnRipCd` → `plCopyModeToggle()` ("Rip Audio CD" / "Show Playlist")
  - `pl_shuff` group at 70
  - **Overlap note:** the intended visual order is [anim 0–26][CD/album 26–45][rip 45–71][shuffle 70–88][repeat 88–105]. Group #2 is declared after `btnAlbumArt` and its left half overlaps it, so draw `btnAlbumArt` on top.
- Right toolbar:
  - `m_music` ♪ (w−82) → `audioModeToggle()`, "Show Audio Mode"
  - `m_audio` group (w−70): folder; `btnVis` ✱ → vis mode; `btnPlMode` ≡ → `multiModeToglePl()` (rip mode → playlist, otherwise → audio mode; sticky, `down=wmpprop:playlist1.visible`); `btnEq2`
- Search: `plSearchEdit` (156) "Search for media…", Enter or 🔍 (`btnPlSearch`, enabled when text is present) → `onMlSearch`.
- `plListBox1` (162): select → `getSelPlaylist`, double-click → `playSelPlaylist`. `plListBox2` (164) is the CD drive list.
- `playlist1` (170-173), `playlist2` (176-179).
- Rip bar: "Rip Music" / "Abort Copy" (147-151), colors `#9DE24F` / hover `#cff16d` / disabled `#3c5e21` on `#161f0c`.
- Info texts: `plNameText` ("N Items / size") and `plLibText` ("Media Library" / "Rip Audio CD").

### Vis mode (219-285)

- `vis_nav` group (221-224) at (49,84): prev/next effect. Hover/focus shows the effect name.
- `pl_shuff` (225) at (83,84).
- `m_music` ♪ (230) at w−126 → audio mode.
- `m_audio` group (231-236): folder; ✱ = "Hide Visualizations" → audio mode (sticky `down=wmpprop:mainModeVis.visible`); ≡ → playlist; ||| `btnEq3`.
- Overlay: `visMeta` (artist 12 pt / title 14 pt bold, `#9ee250` on `#283514`) and `visRating` (blank / user / auto stars).
- `rateSong('10'|'40'|'60'|'80'|'99')`.
- `visName` (effect name on `#222f0d`).
- `visEffects`.

### Video mode (290-314)

- `vid_set` group (292-295) at (49,84):
  - `#0000ff` `btnRemote` (TV icon) → `toggleView('vidRemoteView','vidRemoteViewer')`, "Show/Hide Video Settings"
  - `#0033ff` `btnZoom` (+) → `onVidZoom()`, dynamic tooltip "Change Video Size - Current: X% - Next: Y%" or "Click To Set Video Size"
- `pl_shuff` (296) at (85,84).
- `m_audio` group (301-306): folder, ✱ vis, ≡ playlist, ||| `btnEq4`.

### eqView

- Close (425), prev/next preset (426-427).
- `eq1..10` (431-440): x = 22 + 25·i, y = 67, h = 85, thumbs `m_thumb_*`, ±14. Tooltips 31hz…16khz.
- `balance` (442).
- Speaker (444): enabled only with SRS; `disabledImage` = `eq_speaker_dis`.
- `btnSrsOn` (446) / `btnSrsOff` (447): separate ON and OFF buttons. Their images swap between lit and `_dis`.
- `truBass` / `wowEffect` (449-450): disabled thumbs when SRS is off.
- Reset (452), `btnSoundFx` (453), `btnXfade` (454).
- `speakerText` (456): `speaker_{n}.png`, 0 HEADPHONES / 1 NORMAL SPEAKERS / 2 LARGE SPEAKERS.
- Labels (458-459), `eqPresetText` (461).

### vidRemoteView

- Close (480).
- Reset labels and sliders for brightness / contrast / saturation / hue, −127…127 (484-498).

---

## 7. Media features

- **Playlist**:
  - `playlist1` columns `WM/TrackNumber= ;name=Title;artist=Artist;album=Album;UserRating=Rating;Bitrate=Bitrate;duration=Length;`, background `pl_background2.png`.
  - `playlist2` columns `WM/TrackNumber= ;name=Title;duration=Length;Status=Rip Status;artist=Artist;album=Album;Genre=Genre;` with checkboxes.
  - Colors (`onLoadPl`, js:565-617): white background, black text; playing item black on **#9ee251**; status text #fec017 on #000000; selected #555555 on #cccccc; selected without focus #2e2e2e on #a0a0a0.
- **Library list** (`fillListBox`, js:668-698): "Now Playing", CD drives, then all playlist-collection titles. It is lazily filled when entering playlist mode (`loadList`).
  - `getSelPlaylist` (js:721-809) uses pref `nList` to remember which list "Now Playing" refers to. After "Open File", "Now Playing" maps to the playlist WMP created.
  - "All Music" and "All Video" use `mediaCollection.getByAttribute`.
  - Double-click plays the list and renames the current playlist (js:904-928).
- **Search** (js:1171-1193): substring over Author, Title, AlbumTitle, AlbumArtist and Genre.
- **Info line**: `"N Items / 123.4 MB"` or "CD Drive". The playlist2 change handler passes `'pl'` instead of `'cd'` (wms:179), so the rip status text updates only from `genCopyCdPlaylist`.
- **Album art**: `WMPImage_AlbumArtLarge` at 128×128 in the left tile. It shows only in playlist modes when pref `albumArt` is true (default false).
- **EQ**: 10 bands ±14, presets, balance, SRS WOW on/off, TruBass, WOW, speaker size, crossfade (`crossFadeWindow=7000`).
- **Visualization**:
  - Full mode `visEffects` is bound to `mediacenter.effectType/effectPreset` (no fixed preset), wrapped in try/catch "to play nice with some vis plugs that don't wanna play nice" (js:1202-1211).
  - Effect name format: `"<effect> - <preset>"`.
  - Mini `visEffects2` (140×135) is in the playlist tile; it is unreachable (§8).
- **Video**:
  - Embedded in the main window. Zoom cycles 75/100/150/200 %. `setToZoomSize()` sets view = source × zoom + (90,214) and saves `mWidth/mHeight` (js:2089-2102).
  - A manual resize sets `videoZoom=false`. `checkForVideoZoom` restores either the zoom snap or the saved size.
  - The separate remote view handles color settings.
- **Metadata** (js:1459-1509):
  - When not open: "Waiting for media...".
  - Status change: `"<status> - <author> - <name> / <playlist>"`, scrolling if too wide.
  - Playlist change: `"<author> - <name> / <playlist>"`, not scrolling.
  - `onPlayerResize` re-evaluates scrolling.
- **Time**:
  - `drawSeekDigits` (js:1410-1433) is filmstrip clipping, 15 px per digit, MM:SS.
  - Elapsed is the default (`seekStatus='false'`). Remaining = duration − position, with **no minus sign** (`time_dash.png` is commented out and missing).
  - The colon is a static `time_sign.png`.
- **Ratings**: identical to Invader; `UserRating` / `UserEffectiveRating` are scaled ×0.05.

---

## 8. Easter eggs & hidden behaviors

1. **"Reactor" boot intro (every load).** A 9 s NVIDIA power-on sequence with `intro.wav`:
   - the eye logo lights up, light bars race around the chassis
   - the **"The way it's meant to be played"** badge appears
   - the panel rotates away and the green reactor screen materialises
   - Trigger: load the skin.
   - Mid-intro **video** playback cancels it instantly (js:153-159). Audio playback does not.

2. **Lightning reactor and calm-wave pause screen.** The audio-mode screen crackles with green electric arcs while playing and shows a slow sine wave when paused (fades are 500 ms). The playlist tile has its own square version.
   - Toggle with the eye-orbit button ("Show/Hide Playback Animation").
   - Turning it on in playlist mode kicks out album art and the mini-vis.

3. **Winamp hotkeys in all three views** (`onHotKeyPress`, js:1718-1747). Here **L works** and opens the file dialog.

   | key | action |
   |---|---|
   | z / Z | previous |
   | x / X | play |
   | c / C | pause |
   | v / V | stop |
   | b / B | next |
   | **l / L** | **`openMediaFile('file')`** (file-open dialog) |

4. **Volume readout is a "max volume" button** (wms:318-320).
   ```xml
   <customSlider id="volume2" min="0" max="100" … image="volume.png" positionImage="volume_map.png" cursor="default" tabStop="false"
       value="wmpprop:player.settings.volume" value_onchange="wmpprop:player.settings.volume = value;player.settings.mute = false;" … />
   ```
   - `volume_map.png` (18×15) is **solid white (255)**, so any click or drag on the little "00–99" readout at the top of the right rail maps to the maximum: **volume jumps to 100 and unmutes**.
   - Trigger: click the number above the volume slider.
   - Also, the strip's frame order is top "99" → bottom "00". If the runtime uses the usual first-frame = minimum mapping, the readout shows the **inverse** of the volume (99 at 0 %). Verify against real WMP if possible. Otherwise render `99 − round(v·0.99)` for faithfulness, or patch it to show the real value.

5. **Click the time** to toggle elapsed/remaining (pref `seekStatus`).

6. **Rewind/FF buttons** jump ±10 s. Arrow keys on the focused seek slider do ±10 s; on the volume slider ±5; on the resize grip ±20 px.

7. **NVIDIA homepage link**: click the eye logo (tooltip typo "Visit the NVDIA homepage").

8. **Automatic video mode.** Playing video switches the main window into video mode, sized to the video, and reopens the video remote if it was open last time. When the video stops, the window returns to audio mode.

9. **Cut feature: a mini visualization in the playlist tile, with Shift-click to go full-screen vis.**
   `multiModeToggleVis()` (js:465-501) is fully written but **not wired to any button** (`btnVis` calls `visModeToggle()` directly, wms:132).
   ```js
   function multiModeToggleVis()
   {
       var shift = (event.shiftKey ? true : false);
       if(shift) { visModeToggle(); return; }
       if('true'==theme.loadPreference('plVis')) { … visEffects2.visible = false; … }
       else { theme.savePreference('plVis','true'); visEffects2.visible = true; btnVis.down = true; … }
   }
   ```
   `visEffects2` (wms:191-193, 140×135) exists but is hidden. `plModeToggle` would show it if pref `plVis=="true"` (js:388-392). **To enable it as an egg in the port:** wire playlist-mode ✱ to `multiModeToggleVis()`. A plain click toggles the mini vis in the tile; Shift+click goes to full vis mode.

10. **Cut feature: video inside the playlist tile.** It is a commented-out `plVideo` subview with the designer's note `<!-- can't be done with this setup... -->` (wms:184-189). It would have used the unused asset `pl_vid_back.png` (140×135 glass tile).

11. **Cut alternate intro.** `onViewTimer2()` (js:224-239) would show `m_intro_anim.gif` for 9 s and then switch to audio mode. That GIF is **missing**. The unused `m_intro_static.png` (252×296, the grey-logo first frame with transparency) belongs to that version.

12. **Thumbs.db developer leftovers** (`frames/Thumbs.db`). It caches thumbnails of `rotation_begin_f78.jpg`, `rotation_end_f94.jpg`, `rotation_begin.jpg`, `rotation_end.jpg`, `f34.jpg` and `intro_f100f79.jpg`. These are the designer's markers for exactly the frames where the script inserts 500 ms holds (33/34, 78, 94).

13. **Unused assets** (`intro_f*` and `speaker_*` are built by concatenation and are used):
    - `m_vis_no/hov/do` and `m_playlist_no/hov/do` (60×22): alternate 4-icon mode strips. They are folder/♪/≡/||| and folder/✱/♪/|||, with the ♪ "audio mode" icon taking the place of the current mode's icon. They were replaced by the separate `m_music` button.
    - `m_mode_cover.png` 119×22: a blank cover bar for hiding toolbar icons.
    - `pl_scroll_left.png`, `pl_scroll_tile.png`: custom scrollbar art.
    - `pl_background.png`: a striped playlist background (the skin uses `pl_background2`).
    - `pl_search_dis.png`: a disabled search icon (the button has no `disabledImage`).
    - `pl_vid_back.png`, `m_intro_static.png`: see above.
    - `frames/intro_f129.jpg`: a blank magenta frame.
    - Referenced but missing: `m_intro_anim.gif`, `time_dash.png` (commented), `pl_dropdown*.png` (commented).

14. **Developer comments worth keeping as trivia**:
    - "main mode ((super) modified version)" (js:10)
    - `// this is not working!!` above the unused `onCollectionChange()` (js:977)
    - `// older version in case new one gets out of control...` above `getSelPlaylist2()` (js:812)
    - `// clear the mess.. err preferences` (js:503)
    - `// killed code.. bleh` (js:771)
    - `createOpenFileList()` (js:1516-1525) is unused.

---

## 9. Runtime requirements

Same core runtime as the Invader and Teleport specs: theme/view/player APIs, preferences with the `"--"` default, buttongroup colour mapping with per-element hover/down, sliders and customSliders, `wmpprop:`, `wmpenabled:` and `jscript:` bindings, inline handlers scoped to the element, case-insensitive members (`loadpreference`, `savepreference`, `currentmedia`, `foregroundcolor`), the global `event`, and `eval` on ids (`eval("autoRate"+x+".visible='true'")`, `eval("speakerText.image='speaker_"+n+".png'")`). Specific to this skin:

- **Big layout engine needs**:
  - `jscript:` geometry that depends on **other elements' sizes**: `jscript:mainModeGlobalLeft.height-29`, `jscript:mainModePlaylist.width-304`, `jscript:visFrame.width-19`, `jscript:mainModeMetadata.width-80`.
  - `horizontalAlignment` / `verticalAlignment` = stretch / right / bottom / center anchors.
  - Tiled backgrounds (`backgroundTiled`) for 9-slice frames at 3 nesting levels: chassis, screen and playlist frame.
  - `wmpprop:` bindings between elements (`visible="wmpprop:mainModeAudio.visible"` on dozens of children; `left="wmpprop:playbackAnim.left"`, `width="wmpprop:playbackAnim.width"` on the pause anims; `down="wmpprop:btnEq.down"`) must propagate live.
- **Script-driven resizing with per-mode `view.minWidth/minHeight`**: 285×301 ↔ 700×480. The view must clamp `view.width/height` to the min when the script assigns smaller values or strings from prefs.
- `view.size('bottomright')` returns after the drag; then `saveViewSize` reads the new size.
- Element `onEndAlphaBlend` on `introAnim` (→ `audioModeToggle`). `alphaBlend` must be readable (`pauseAnim.alphaBlend==255` comparisons).
- `event.shiftKey` (only in the unwired function).
- `player.currentMedia.imageSourceWidth/Height`, `mediacenter.videoZoom`, `mediacenter.effectType/effectPreset`, `effects.previous/next/currentEffectTitle/currentPresetTitle`.
- `playlist.statusTextColor` / `statusColor`.
- **Fonts**: Tahoma 7/8 bold (lime #9DE24F), Arial 8 listboxes, default 12/14 pt in the vis overlay.
- **Preferences**:
  - modes: `audioVis`, `plVis`, `albumArt`, `modeAudio`, `modePl`, `modePlCopy`, `modeVis`, `modeVid`
  - state: `videoItem`, `introAnim`, `soundFX`, `seekStatus`, `loadList`, `loadCopyList`, `nList`, `selectAudioCd`, `eqViewer`, `vidRemoteViewer`, `mWidth`/`mHeight`, `videoZoom`
- Not used: `clippingColor`, `clippingImage`.

---

## 10. Web port notes

**Risks**
1. **Single-window multi-mode resizing**: switching modes changes the window size (285×301 ↔ ≥700×480), and many elements use `jscript:` and `wmpprop:` geometry. The layout engine must re-run all expressions on every resize and mode switch. In a carousel, allocate a stage that can fit 700×480, or scale playlist mode.
2. **Video detection with YouTube**: if every item reports `ImageSourceWidth>0`, the skin lives permanently in video mode. The lightning reactor and playlist anims never show, and audio-mode buttons redirect to video. Default to audio semantics (`ImageSourceWidth=0`) unless the user enables the video pane. In video mode, the YouTube iframe sits in `videoFrame` (45,106) and resizes with zoom (source size from the YouTube player, e.g. 640×360).
3. **Intro timing and assets**: 128 JPGs (3.6 MB) work fine as a sprite sheet or WebM. Keep the 500 ms holds at f2/f33/f78/f94 and the nominal 50 ms frames, or sync to `intro.wav` time. The intro plays on every load; on rapid carousel switching consider letting a click skip it (`passThrough` means controls already work beneath it).
4. Also:
   - EQ, SRS and crossfade are cosmetic (no DSP on the iframe).
   - CD rip, `cdromCollection`, `openDialog` and the media-library atoms need stubs or replacements.
   - `launchURL('http://www.nvidia.com')` is still live; use https and a new tab.
   - The volume-readout frame order and the white map (§8.4) should be decided explicitly.
   - The playlist toolbar overlap order (§6) should be decided explicitly.

**Where Artist → Album → Song browsing fits**
**Playlist mode's left column.** `plListBox1` (at 27,215 inside the mode, 127 px wide, under the "Search for media…" box) already lists "Now Playing", "All Music", "All Video" and playlists, and drives `playlist1` (the big right-hand grid). Add "Artists" and "Albums" roots that drill down in that listbox (with a back row), relabel `plLibText` ("Media Library") as a breadcrumb, and show the selected album's art in the 128×128 tile. This is the natural fit; the skin was designed as a compact media-library browser.

---

## Port notes

Hand-ported to `components/skins/nvidia-reactor/` (2026-12-01): `index.tsx` (windows, preload, intro frame streaming), `main-view.tsx` (chassis, rails, transport, metadata/time, audio mode, intro, the nvidia.js mode state machine), `playlist-mode.tsx`, `vis-mode.tsx`, `eq-view.tsx`, `controls.tsx` (shared mode/shuffle strips), `ratings.ts`, `extras.tsx` (kit gaps, below).

Album window: the equalizer window's art (`album-view.tsx`; `eq_back.png`'s title bar with the NVIDIA tab and ✕, its ◀ ▶ preset bar flipping between info and art with the page name in the preset's green, the rims and bottom bar, cut and stretched), 310×300 right of the main window, placed by the main window's current size when it opens (under it on phones, one side window at a time with the EQ, album first), opened by clicking the now-playing text.

**What works**
- One resizable window with audio (285×301, fixed), playlist (≥700×480) and visualization (≥285×301) modes. Mode switches resize the window like `setModesMinWidth()` / `autoSizeView()`: audio snaps to 285×301, the others restore the shared `mWidth`/`mHeight` (saved when a grip drag ends, as `saveViewSize` after `view.size('bottomright')`), clamped to the mode's minimum. All geometry is the .wms `jscript:` / stretch-anchor layout evaluated against the live size, including the nine-slice chassis, screen, playlist frame and vis frame. Grip arrow keys resize ±20 px (not saved, as in the original).
- Intro: all 128 frames on every load, gated on the first click (it has `intro.wav`). The script's timer is ported literally: 500 ms, then 50 ms frames with 500 ms holds at f2, f33, f78 and f94, then `alphaBlendTo(0,500)` and `onEndAlphaBlend` → `audioModeToggle()`. Frames 2–128 stream in after the rest of the skin; the intro starts when they are all in (or after 6 s, showing the newest loaded frame). It stays `passThrough`, so the controls underneath already work during it.
- Reactor screen: lightning while playing, sine wave while paused, 500 ms fades, 200 ms fade-out on stop. `showAudioPlaybackVis` / `showAudioPauseVis` / `hideAudioVis` / `removeAudioVisuals` are ported statement for statement, including their `alphaBlend == 255 / == 0` checks against the live mid-fade value (`useAlphaBlend`). The same in the playlist tile.
- The eye-orbit, album-art and (cut) mini-vis buttons keep the original's mutual exclusion; `audioVis`, `albumArt`, `plVis`, `seekStatus`, `soundFX`, `eqViewer`, `mWidth`/`mHeight` persist; the mode itself lives for the session (every load ends in audio mode).
- Rails: rewind/FF ±10 s, vertical seek (min at the bottom, as WMP draws vertical sliders; arrow keys ±10 s; down/disabled thumbs), vertical volume (Right/Up +5, Left/Down −5, any key unmutes), mute. LCD time from the `time_1..4` digit strips; click toggles elapsed/remaining (no minus sign, as shipped). The digits follow the seek thumb while dragging (`value_onchange` → `drawSeekDigits`).
- Metadata: `updateMetadata` semantics: a playlist change shows "artist - title / album" without scrolling; a status change prefixes the status and scrolls when too wide.
- Playlist mode is the media library. `plListBox1` lists "Now Playing" then every artist; clicking an artist drills into their albums ("‹ Back" returns, `plLibText` shows the artist). Click shows a list in the grid (`getSelPlaylist`), double-click / Enter plays it and jumps back to "Now Playing" (`playSelPlaylist`). "Search for media..." runs `onMlSearch()` (artist, title, album; Enter or the magnifier, which is enabled only with text) over the whole library. The grid uses the `onLoadPl()` colours (white, `#9ee251` playing row, `#cccccc`/`#555555` selection, `#a0a0a0`/`#2e2e2e` without focus) on `pl_background2.png` stripes, with the original columns; double-click, Enter or a tap plays. "Open Media File" and **L** open playlist mode and focus the search box (the file dialog's stand-in).
- Album art (CD button) shows the current album's cover at 128×128 over the badge.
- Vis mode: `Visualizer` + `useVisPreset`, ◀ ▶ change it and fade in "<effect> - <preset>" (200 ms in, 500 ms out on hover/focus); the artist/title strip and star box fade in on mouse move (200 ms) and out on leave (400 ms, only with media open). Star ratings are stored per song (`ratings.ts`, `rateSong` values 10/40/60/80/99 → 1–5 stars) and also shown in the grid's Rating column; "Rate Song" / "Rating" / "Rated" as scripted.
- EQ window (opens on load when `eqViewer` was left open): 10 bands, presets, balance, speaker size (`speaker_0..2`), separate SRS ON / OFF buttons that light up for the active state, TruBass / WOW with disabled thumbs, the label fade to alpha 70 (300 ms), reset, crossfade (`eq_xfade_on`), and the skin-sound switch (`eq_fx_on` while sounds are off).
- Sounds: `intro.wav`, `win.wav`, `button.wav` exactly where §5 lists them, all honouring `soundFX`.
- Window buttons: ⧉ → skin chooser, − minimize, × close. Logo → https://www.nvidia.com in a new tab (still live, so no archive link).
- Compact (phones): the EQ docks under the main window; playlist mode shrinks to fit the screen width.

**Easter eggs implemented**
1. Reactor boot intro, every load (click once to power on).
2. Lightning / calm-wave screen: play and pause in audio mode, or in playlist mode's tile. The eye-orbit button toggles it.
3. Winamp hotkeys Z X C V B, plus **L** for "open" (library + search).
4. **Max-volume readout**: click (or drag on) the tiny "00–99" number above the volume slider and the volume jumps to 100 and unmutes. Kept faithful in both respects: the map is solid white, and the strip runs "99" (top) to "00" (bottom) while WMP's first frame is the minimum, so the readout shows 99 − volume ("00" at full volume, "99" at silence).
5. Click the time to swap elapsed/remaining.
6. Rewind / FF ±10 s; arrow keys on the focused seek (±10 s), volume (±5) and resize grip (±20 px).
7. Logo link, with the original tooltip typo "Visit the NVDIA homepage".
8. **Cut mini visualization, wired up as designed** (`multiModeToggleVis`, js:465-501). It is coherent: the .wms already gives `btnVis` a "Hide Visualizations" down tooltip and `plModeToggle` already restores `plVis`. In playlist mode a plain click on ✱ toggles a 140×135 visualization in the badge tile (switching off the playback animation or album art); **Shift+click ✱** opens the full visualization mode. (The shipped skin's ✱ went straight to vis mode.)

**Deviations**
- Video mode and the video remote are not reachable: `videoItem` is always false because music plays as audio, so `checkForVideoPlaying` never fires and `audioModeToggle` never redirects. Their art is not preloaded.
- CD ripping is left out: the rip button is drawn but inert, and `plListBox2` / `playlist2` / the rip bar are not ported.
- The second `m_set` group in the playlist toolbar is drawn only inside its declared element's region, so its stray copy of the animation icon doesn't cover the album-art button (§6 overlap note).
- The vis overlays are drawn above the visualization (the .wms gives `visEffects` zIndex 30, above them; the fade functions only make sense with the overlays on top). `visAlbum`'s `fontWeight="bold"` isn't a WMP attribute, so the title is regular weight.
- No auto ratings (`UserEffectiveRating`): only your own stars show.
- `plNameText` reads "N Items / CD Drive", which is what the script really produces for items without a FileSize (streams): `calcPlSize()` sums NaN, and its own `"NaN"` check turns that into "CD Drive". Kept.
- The listbox's artist → album drill-down replaces WMP's playlist collection (no playlists exist here).
- Growing into playlist mode slides the window's content left/up when 700×480 would hang off the desk (WMP grows from the top-left corner regardless).
- The post-intro 100 ms polling timer is dropped; the ||| buttons' down state is derived from `eqViewer` directly.

**Kit gaps worked around locally** (`extras.tsx`): `useAlphaBlend` (readable mid-fade `alphaBlend`), `ThumbSlider` (slider thumbDown/thumbDisabled images), `StripSlider` (customSlider with a vertically stacked strip, `cursor="default"`), `StripDigit` (digit strip window). `playlist-mode.tsx` has its own listbox and grid because `PlaylistControl` can't be driven by an outside list selection or show search results.

**Not verified**
- Against real WMP: the inverted volume readout, the exact 9.1 s intro timing on WMP's 62.5 ms timer, and the vis overlay z-order.
- Checked in the browser: intro → audio mode, lightning/pause screens, playlist mode (tile, album art, mini vis, search, drill-down, grid), Shift+click to vis mode, vis overlays, grip resize + saved size, EQ, the max-volume click, a phone-width viewport. Not checked by hand: every hover GIF, keyboard focus paths, the sounds' audibility.
