# nascar — "NASCARPC" WMP skin (TheSkinsFactory for Cisnet, 2005)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/nascar/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `nascar.wms` (437 lines), `nascar.js` (2129 lines), `preview.js` (13 lines). Assets: 213 files in `public/skins/nascar/` (`frames/1..45.png` intro, `shutter/1..13.png`, 15 looping hover GIFs, 5 sounds; the archive also carries `frames/Thumbs.db` and `shutter/Thumbs.db`).

**Not the controlView template.** This is TSF's 2005 single-window design (shared with Alienware Invader / Darkstar / Superman, whose tooltips it still carries): one resizable `mainView` whose screen switches between four **modes** (audio, visualization, playlist/library, video), plus two small floating views (EQ, video remote). There is no hidden controller view and no preference mailbox: buttons call `theme.openView` / `closeView` directly (`toggleView`, js:903-912).

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `NASCARPC` (wms:9) |
| author | `TheSkinsFactory.com` |
| copyright | `© Copyright 2005. NASCARPC by Cisnet. All Rights Reserved.` |
| Header comments | "The Skins Factory / http://www.theskinsfactory.com / info@theskinsfactory.com / Nascar" (wms:1-7, js:1-7) |

NASCARPC was Cisnet's NASCAR-branded Windows PC; the skin promoted it (both links go to `cisnetpc.com/nascarpc.html`).

**Main window: 354 × 302** (`mainView`, wms:15; min 354×302, resizable). `preview.png` is 354×302 (the closed shutter).

### Views

| id | Size | Purpose | Opened / closed by |
|---|---|---|---|
| `previewView` (wms:11) | bg `preview.png` | chooser thumbnail; `onLoadSkinPreview()` (preview.js:6-13) → `theme.currentViewID = "mainView"` | WMP |
| `mainView` (wms:15-355) | 354×302, resizable in vis/pl/video modes | the whole player: intro, shutter, four screen modes | always; × = `view.close()` |
| `eqView` (wms:358-403) | 286×305 (`eq_back.png`, magenta-keyed shape) | EQ, balance, SRS WOW, TruBass, crossfade, skin sounds | ⫼ button → `toggleView('eqView','eqViewer')`; reopened on load if `eqViewer` (js:128-131); × → `onViewClose('eqViewer')` |
| `vidRemoteView` (wms:406-435) | 266×140 | video settings (brightness/contrast/saturation/hue) | remote button in video mode; closes itself for audio (js:2112-2127) |

---

## 2. Look

- **Main window**: a black, carbon-and-chrome race-car dashboard: grooved tyre-tread side rails with blue/orange racing stripes at the corners, a recessed screen in the middle, and a chrome **tachometer-style VOL gauge** (0-25-50-75-100, red needle) in the bottom hub flanked by four glowing round transport buttons (⏮ ▶ | ⏹ ⏭) and a small mute switch. Top centre: a notch with − / ⧉ / × buttons.
- **Screen (audio mode)**: `m_back_static.png` (298×122): a blue digital panel with the striped **NASCAR PC by Cisnet** logo and a "TIME" readout in big italic blue digits (`time_1.png`, 33 px frames). Rows of 16×16 blue glyph buttons run along the screen's top edge (left: ⇅ shuffle, ↻ repeat, i, ◉ shutter; right: ♪ audio, open, ✱ vis, ☰ playlist, ⫼ EQ).
- **Shutter closed** (`preview.png`, `shutter/1.png`): two brushed-steel plates with the NASCAR PC logo badge cover the screen.
- Text: metadata Tahoma 7 bold white; playlist colours from `formatPlColors()` (js:1063-1097): white on black, playing white on **#032B74**, selected white on #91AEDB (#ADC4E4 unfocused), disabled #666666.
- **EQ** (`eq_back.png`): a chrome rack with ten slots, small black pill buttons, BALANCE / SRS / WOW / TRUBASS label strips and blue/orange stripes top and bottom; speaker label images "HEADPHONES" / "NORMAL SPEAKERS" / "LARGE SPEAKERS" (`speaker_0..2.png`).
- **Playlist mode** (664×492 minimum): the screen becomes a media-library console: left column = album-art bay (closed by a NASCAR PC logo plate `pl_shutter.png` when art is off; `pl_glare.png` over the art), a search field, a "MEDIA LIBRARY" label and the playlist list box; right = the playlist grid.
- **Vis overlay**: navy bars (`vis_star_back.png` tiled over #c85c1f) with white artist/title, five stars at top-right, effect name bar at the bottom.

---

## 3. States & modes

### 3.1 Intro and shutter: `toggleShutter()` (js:10-114), the mainView timer (initially 200 ms)
Globals: `frameCount=0`, `introStatus=0`, `shutterStatus=false`. Layers: `animBack` (24,57, z50, passThrough, bg `frames/1.png`), `shutterBack` (24,57 · 306×186, z52, passThrough).

**Intro** (`!introStatus`):
| Condition | Actions |
|---|---|
| `frameCount==0 && soundFX=="false"` | `frameCount=45`; `animBack.bg=""`; return (**sounds off = no intro**) |
| `frameCount==45 \|\| playState==3 \|\| openState==12` | if playing / opening / sounds off: `animBack.bg=""` (instant), else `animBack.alphaBlendTo(0,800)`; timer 0; `introStatus=true`; show `mainBackGroup1`, `mainBackGroup2`, `seekSub`; `frameCount=14`; `onChangeMainPlayerState()` |
| otherwise | `frameCount++`; `animBack.bg="frames/"+frameCount+".png"`; timer 100; frame 1 → timer 1500 + **`intro_in.wav`**; frame 13 → timer 3000; frame 14 → **`shutter.wav`**; frame 26 → timer 1000 + **`intro_out.wav`** |

**Shutter** (`introStatus`): every tick first hides both button groups, `seekSub` and `shutterSub`.
| State | Actions |
|---|---|
| open (`shutterStatus=false`) | `frameCount--`; `shutterBack.bg="shutter/"+frameCount+".png"`; timer 50; at 1: timer 0, `shutterStatus=true`, `shutterSub` visible, `btnShutter2.alphaBlendTo(255,500)` |
| closed | `frameCount++`; same bg; timer 50; at 14: bg `""` (after briefly naming the non-existent `shutter/14.png`), timer 0, `shutterStatus=false`, groups + seek visible, `btnShutter2.alphaBlend=0` |

`shutter/1` = closed, `shutter/13` = almost gone. Close = 13 × 50 ms; open = 13 × 50 ms.

### 3.2 Screen modes (js:239-378)
`setDisplay(value)` / `setMusicMode()` / `setVisMode()` / `setPlMode()` / `setVidMode()`; `setModesMinWidth(mode)`:
| Mode | Shown | Min size | Size |
|---|---|---|---|
| audio (`mainSub`) | static screen, logo, big time; shutter button | 354×302 | **forced to 354×302** |
| vis (`visSub`) | visualization + overlays, small time (`timeSub`), resize grip, ♪ button | 354×302 | saved `mWidth/mHeight` else min |
| playlist (`plSub`) | library console, small time, grip, ♪ | **664×492** | saved `mWidth/mHeight` (clamped to min) |
| video (`vidSub`) | video, remote/zoom buttons | 354×302 | snap to video × zoom + (56,180) |

The vis and ☰ buttons are sticky toggles: pressing the lit one returns to audio mode. ♪ (`btnAudio`, "Show Audio Mode") appears only outside audio mode. Metadata width: `metaSub.width−20` in audio, `−110` elsewhere (room for the small clock). `mWidth/mHeight` are shared by vis and playlist ("player size will be global", js:352) and saved on the grip's **mouse-down** (`saveViewSize` after `view.size`, wms:308) and by video zoom.

At load (`onLoadMain`, js:116-150): `videoItem=false`, `loadSoundPref()`, both clocks set up, EQ reopened if `eqViewer`, `updateMetadata('status')`, `onLoadVis()` and `onLoadPl()` (both run even though their modes are hidden; each calls `autoSizeView` and saves `visViewer`/`plViewer=true`), then `setMusicMode()` — which does nothing, because `mainSub` is already visible.

### 3.3 Playlist mode details
- **Album art** (`btnAlbumArt`, sticky, pref `albumArt` default "false"): `plAlbumArt` (28,15 · 128×128, `WMPImage_AlbumArtLarge`) with `pl_glare.png`; when off, the logo plate `pl_shutter.png` covers the bay (js:1099-1148). Also writes never-read prefs `albumArtOn` / `albumArtOff`.
- **Library list box** `plListBox1` (26,211, 131 wide): "Now Playing", one entry per CD drive, then every WMP playlist **except the three picture auto-playlists** (js:1150-1206); its height shrinks to fit (`resizeListBox`, 14 px rows). Single-click shows that list in the grid (`getSelPlaylist`, js:1262-1317); double-click plays it (`playSelPlaylist`, js:1319-1343).
- **Search** `plSearchEdit` (28,166 · 97×15, Verdana 8 white on black, "Search..." placeholder cleared on focus / restored on blur, js:1477-1491); Enter or the 🔍 button (enabled only with real text) builds a temporary playlist of library items whose author, title, album, album artist or genre contains the text (`onMlSearch`, js:1493-1518).
- **Info lines**: `plCountText` (top centre, y 62) "N Items / <size>" with the total file size in MB/GB (`calcPlSize`, js:1427-1458; "CD Drive" when the size is NaN, i.e. for streams); `plNameText` "N Items in <list>" is positioned with `view.height-42` **inside** `plSub`, i.e. below the window: never visible.
- **CD rip mode** (`btnCdCopy`, sticky, "Rip Audio CD" / "Show Playlist"; `loadCopyPlaylist`, js:1522-1568): swaps in `playlist2` (checkboxes + Rip Status column), a drive list, the label `rip_text.png`, and a status bar "Insert an audio CD and select tracks to rip..." / "Click Rip Music to start copying audio CD" / "The selected CD does not contain any songs..." with **Rip Music** / **Abort Copy** text buttons (hover #ABDFFF, press nudges them 1 px). `pl_copy_left/right.png` are missing.

### 3.4 Vis mode overlays (js:1842-1995)
- `visMeta` (top-left, width −100, 44 high): artist (12 pt) and **track name in the "album" field** (14 pt bold); "There are no items in playlist" when empty.
- `visRating` (top-right 100×44): five `vis_star_off` stars (hover `vis_star_on`) → `rateSong('10'/'40'/'60'/'80'/'99')`; rated stars `vis_star_on` (hover `vis_star_hov`); WMP's auto-rating dots `vis_star_auto`; caption "Rate Song" / "Rated" / "Rating" / "Auto Rated"; `vis_star_big.png` (five grey stars) when there is no playlist.
- Both bars start opaque; moving over the visualization or the stars fades them in (200 ms), leaving fades them out (400 ms) **only while media is open** (`hideVisElements`).
- `visName` (bottom bar, alpha 0): "<effect> - <preset>", fades in (200 ms) while the ◀/▶ vis buttons are hovered, focused or clicked, out (500 ms) on leave.

### 3.5 EQ SRS state (js:1639-1752)
`setSrsOn()` fades `speakerText`, `btnLabelSRS`, `btnLabelWowEffect`, `btnLabelTruBass` to 255 over 300 ms and enables the WOW/TruBass sliders (hand cursor); `setSrsOff(speed)` fades them to **100** (dimmed) and disables the sliders (`srs_thumb_dis.png`). On load: `setSrsOff('0')` / `setSrsOn()` from `eq.enhancedAudio`.

---

## 4. Intro/outro & animations

### 4.1 Intro (every load, when sounds are on and nothing is playing)
| t (from load) | Frame(s) | Event |
|---|---|---|
| 0 | `frames/1` | closed steel shutter |
| 0.2 s | 1 | **`intro_in.wav`** (5.8 s) |
| 1.7–2.7 s | 2–12 (100 ms) | blurred stock cars streak past behind the shutter |
| 2.8 s | 13 (held 3 s) | clean closed shutter |
| 5.8 s | 14 | **`shutter.wav`** (3.8 s) |
| 5.9–6.9 s | 15–25 | the plates part (logo badge rises, lower plate drops) onto a black screen |
| 7.0 s | 26 (held 1 s) | **`intro_out.wav`** (4.0 s); blue light sweeps start |
| 8.0–9.8 s | 27–45 | the screen powers up, the NASCAR PC logo zooms in, "TIME" appears (frame 45 = `m_back_static.png`) |
| 9.9 s | – | `animBack` fades out over 800 ms; button rows and seek bar appear |

### 4.2 Shutter: 13 × 50 ms each way; "Open Shutter" tab fades in over 500 ms.
### 4.3 Hover GIFs (the "15 animated images"): `m_shuff/rep/info/shutter/music/open/vis/pl/eq_hov.gif`, `vis_prev/next_hov.gif`, `pl_album_hov.gif`, `pl_rip_hov.gif`, `vid_remote_hov.gif`, `vid_zoom_hov.gif`: 16×16 (15×16 for open), **10 frames × 100 ms, looping forever** while hovered: the glyph's blue glow breathes.
### 4.4 Fades: vis overlays 200/400 ms, effect name 200/500 ms, EQ labels 300 ms.

---

## 5. Sounds

`checkSoundPref(file)` (js:550-554), pref `soundFX` (default "true", `loadSoundPref`, js:541-548).

| File | Duration | When |
|---|---|---|
| `intro_in.wav` | 5.8 s | intro frame 1 |
| `shutter.wav` | 3.8 s | intro frame 14; shutter close (◉) and open (tab) |
| `intro_out.wav` | 4.0 s | intro frame 26 |
| `window.wav` | 1.4 s | mode buttons (♪, ✱, ☰), EQ toggle, video remote |
| `button.wav` | 0.4 s | shuffle, repeat, i, logo, open, vis ◀/▶, album art, rip, zoom, search, transport, EQ buttons (incl. the skin-sound button itself, *before* it toggles) |

Not on: − ⧉ ×, mute, EQ ×, rating stars, time digits. The EQ skin-sound button is labelled "Turn Off Skin Sounds **and Intro Animation**" — and it does both (§8.3).

---

## 6. Controls map

### mainView (W×H = current size)
| Control | Pos / size | Images | Action |
|---|---|---|---|
| Top centre plate | centred, `m_top_center.png` 168×56 | | min (30,1) `m_min_*` "Minimize" → `view.minimize()`; ⧉ (62,1) `m_full_*` 48×25 "Return To Full Mode"; × (110,1) `m_close_*` "Close" → `view.close()` |
| `mainBackGroup1` | 59,61 · 150×16, hidden until intro ends | | shuffle (0) `m_shuff_*` sticky "Turn Shuffle On/Off"; repeat (21) `m_rep_*`; **i** (42) `m_info_*` "Learn More About NASCARPC" → cisnetpc.com; slot 62/84 by mode: audio ◉ `m_shutter_*` "Close Shutter"; vis ◀ ▶ `vis_prev/next_*`; playlist `m_album_*` (hover `pl_album_hov.gif`, sticky "Show/Hide Album Art") + `pl_rip_*` (sticky "Rip Audio CD"/"Show Playlist"); video `vid_remote_*` + `vid_zoom_*` |
| `mainBackGroup2` | W−163,61 · 105×16 | | ♪ (0) `m_music_*` "Show Audio Mode" (non-audio modes only); open (23) `m_open_*` "Open Media File"; ✱ (45) `m_vis_*` sticky "Show/Hide Visualizations"; ☰ (68) `m_pl_*` sticky "Show/Hide Playlist"; ⫼ (89) `m_eq_*` (file `m_eq_Hov.gif`) → EQ window, tooltip "Show/Hide Equalizer" set on mouse-over |
| `mainSub` | 28,77 · `m_back_static.png` 298×122 | | **logo** (44,4) `m_logo_no/hov.png` 224×75 (hover = glowing) "Learn More About NASCARPC", visible only with the button rows; big clock at (76,71): dash (0,11) `time_dash_1.png`, `time_1.png` 33 px digits at 18/44/82/108, colon `time_colon_1.png` at 69 — all toggle elapsed/remaining |
| `metaSub` | 30,H−103 · (W−59)×18 | | `metadata` (10,3) Tahoma 7 bold white, scroll 80 ms/2 px; small clock `timeSub` (W−154 rel., `m_time_base.png` 94×18; `time_2.png` 17 px digits at 21/35/55/69, colon 49, dash 10) outside audio mode |
| `seekSub` | 74,H−79 · (W−147)×21 | thumb `seek_thumb.png` 44×21, hover `seek_thumb_hov.png`, borderSize 19, no track art | seek on drag end; tooltip "m:ss / duration"; arrows ±10 s |
| `shutterSub` | 157,225 · 40×19 (z60) | `m_shutter2_*` "Open Shutter", alpha 0 until closed | opens the shutter |
| Transport hub | centred at H−58, `m_bot_center.png` 204×58 (magenta-keyed) | | prev (5,8), play (33,8), pause (33,8, over play while playing), stop (151,8), next (179,8): 20×20, **with disabled art** (`*_dis.png`); `volume` customSlider (62,7) 80×51: `volume.png` 80×969 = **19 frames stacked vertically (first = 0)**, hover strip `volume_hov.png` (orange needle), map `volume_map.png`; mute (147,41) `m_mute_*` 21×14 sticky "Mute"/"Sound" |
| `mainResize` | W−42,H−41 `m_resize.png` | | `view.size('bottomright')` + save `mWidth/mHeight`; arrows ±20 px; non-audio modes only |

### eqView
Close (226,0) `eq_close_*` 32×23. Preset ◀ (28,37) / ▶ (237,37) 21×14 + title (69,36, w148, Arial 8 bold white). Sliders `eq1..eq10` at x 37+22n, y 65, 15×87, thumb `eq_thumb.png` 15×32 (hover `eq_thumb_hov.png`), borderSize 14, ±14. Row 1 (y 178): reset (24), crossfade (76, sticky), skin sounds (128, sticky, "Turn Off/On Skin Sounds and Intro Animation"). SRS (24,212, sticky) + label `srs_text.png` (60,214); speaker (24,244, `eq_speaker_dis.png` when SRS off) + label `speaker_N.png` (55,246, tooltip = WMP speaker name). Balance (176,174 · 86×15, thumb `srs_thumb.png` 32×15 + hover, border 14, −100..100, tooltip = value while dragging, "Balance" after); WOW (176,212) + `wow_text.png` (203,229); TruBass (176,244) + `trubass_text.png` (197,262): 0..100, `srs_thumb_dis.png` when SRS is off.

### vidRemoteView (video only)
Close (205,0); brightness (32,38), contrast (148,38), saturation (32,81), hue (148,81) sliders −127..127 with reset labels `vid_*_no/hov.png` under each.

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:662-730, wrapped in try/catch): media open: `"<status> - <author> - <name> / <playlist name>"`; otherwise `"<author> - <name> / <playlist name>"` (non-scrolling).
- **Time**: two clocks (big in audio mode, small elsewhere) sharing pref `seekStatus` ("true" = remaining, default "false" = elapsed); the minus sign shows in remaining mode.
- **Playlist / library** (§3.3), album art, search, ratings (§3.4), CD rip.
- **EQ**: 10 bands, presets, reset (+balance 0), balance, SRS WOW + speaker size + TruBass + WOW level, crossfade (7 s window).
- **Visualization** in the screen, effect name bar; restored from `mediacenter.effectType/effectPreset`.
- **Video** mode with zoom (75/100/150/200 %, snap) and the remote window.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Race-day intro** (§4.1): stock cars streak past behind the closed steel shutter to `intro_in.wav`, the shutter splits open with `shutter.wav`, and the blue display powers up with the NASCAR PC logo flying in to `intro_out.wav`. Trigger: load the skin with sounds on and nothing playing. (js:14-69)
2. **Intro auto-skip**: if playback starts (or media is opening) at any intro tick, the intro ends **instantly** (no fade) and the controls appear. Trigger: press ▶ (or X) during the intro; or load the skin while music plays. (js:24-29)
3. **Sounds off = intro off**: with the EQ's skin-sound button off, the first tick jumps to frame 45 and clears the animation, so the next tick reveals the player with no intro at all — the only TSF skin of this family whose "…and Intro Animation" tooltip is literally true. (js:18-23; wms:382)
4. **Shutter with a hidden reopen tab**: ◉ (audio mode, top-left row) closes the steel plates over the screen (13 frames, 50 ms) and hides every screen button; a small "Open Shutter" tab then fades in at the bottom of the screen (157,225) over 500 ms. (js:70-113; wms:59, 287-289)
5. **Click either clock** to flip elapsed / remaining (big digits in audio mode, small clock in the other modes); both share one preference. (js:608-635)
6. **The logo and the i button** both open the NASCARPC page (`http://www.cisnetpc.com/nascarpc.html`); the logo lights up blue on hover. (wms:57, 83)
7. **The window transforms with the mode**: ☰ grows the player into a 664×492 media-library console, ✱ turns the screen into a resizable visualizer, ♪ or pressing the lit button again snaps back to 354×302. (js:239-378)
8. **Star ratings inside the visualizer**: move the mouse over the visualization to reveal artist/title and five stars; click a star to rate the playing track (caption "Rated", then "Rating"). Leaving fades the bars away — but only while a track is open. (js:1937-1995)
9. **Effect name bar** appears only while hovering the vis ◀/▶ buttons. (js:1972-1981)
10. **Album art bay**: the album-art button swaps the NASCAR PC logo plate for the album cover under a glass glare. (js:1099-1148)
11. **Library search** with a "Search..." placeholder; Enter searches; the 🔍 button is disabled until text is typed. (js:1460-1518)
12. **CD rip screen**: the rip button turns the library into a ripping console ("RIP AUDIO CD", drive list, Rip Music / Abort Copy text buttons that nudge 1 px when pressed). (js:1522-1632)
13. **Picture playlists are hidden** from the library list ("All Pictures", "Pictures rated 4 or 5 stars", "Pictures taken in the last month"). (js:1178-1192)
14. **Winamp hotkeys** on every view: `Z` previous, `X` play, `C` pause, `V` stop, `B` next (key codes 122/90, 120/88, 99/67, 118/86, 98/66). **`L` is broken**: it calls `openMediaFile()` without `'file'`, so nothing happens (108/76; js:953-982). Focused volume: arrows ±5 + unmute (js:847-871); focused seek: ±10 s (js:873-897); focused resize grip: ±20 px (js:984-1004).
15. **Template leftovers** (dead code / strings): "Show/Hide **Alienware Information**" tooltips (wms:318-319), `locShowBars/locHideBars` ("Bars Visualization"), `locShowMeta/locHideMeta`, `locOpenShutter/locCloseShutter` (wms:322-327); `SetTimeShowState2` and `updateSeekToolTip2` for a missing `seek2`; `fixSeek` (missing `screenTrackTime`); `onFastFwd`/`onRewind`; `onVolInc`/`onVolDec` (missing `btnVolUp/Down`); `test()`; `eqKey`/`sliderKey`; `setPresetText` (graphic preset names `eq_<n>.png`, none shipped); `toggleXfade` (missing `btnXfade`); `onVisResize` (missing `visLeftStretch`); `checkForVideoPlaying` ("reserved…"); `onClosePl`/`onCloseVis` (never wired, so sizes and effects are not saved through them); commented `main_back.png`, `pl_album_hov.png`, `pl_dropdown*.png`.
16. **Binding typos**: `visEffects visible="wmppprop:visFrame.visible"` (triple p, wms:156); `playlist1 visible="wmpprop:plMode.visible"` (`plMode` doesn't exist, wms:205); `plNameText` positioned below the window (never visible).
17. **Assets**: `pl_background.png` (143×140, striped list background) and `pl_background2.png` (41×136) are shipped but only named in an XML comment (wms:206) — a cut skinned list background. Missing: `pl_copy_left.png`, `pl_copy_right.png` (active, rip bar), `main_back.png`, `pl_album_hov.png`, `pl_dropdown.png`, `pl_dropdown_arrow.png` (comments). Case mismatch: `m_eq_hov.gif` vs file `m_eq_Hov.gif`. `frames/Thumbs.db`, `shutter/Thumbs.db` (Windows thumbnail caches). `shutter/14.png` is named by the script but never shown.
18. **Grip saves the size on mouse-down** (`view.size('bottomright');saveViewSize(...)`, wms:308): if `view.size` returns before the drag ends, the *pre-drag* size is what gets remembered.
19. **Preferences**: `soundFX`, `seekStatus`, `eqViewer`, `vidRemoteViewer`, `videoItem`, `videoZoom`, `albumArt` (+ write-only `albumArtOn/Off`), `plViewer`/`visViewer` (write-only), `mWidth/mHeight` (+ never-saved `plWidth/plHeight`, `visWidth/visHeight`), `loadList`, `loadCopyList`, `searchPl`, `selectAudioCd`.

---

## 9. Runtime requirements

- Object model: player/controls/settings/currentMedia (`getItemInfo`, `setItemInfo("UserRating")`, `UserEffectiveRating`, `FileSize`, `imageSourceWidth/Height`), currentPlaylist (`Name`, `count`), `playlistCollection`, `mediaCollection` (`getAll`, `getByAttribute`, `getMediaAtom`), `cdromCollection`, `newPlaylist`, `theme.openView/closeView/loadPreference/savePreference/openDialog/playSound`, `view.width/height/minWidth/minHeight/timerInterval/close/minimize/size/returnToMediaCenter`, `mediacenter.effectType/effectPreset/videoZoom`, `eq.*`, `vidset.*`.
- `view.timerInterval` as a sequencer (200 → 1500 → 100 → 3000 → 100 → 1000 → 100 → 0; 50 for the shutter); `alphaBlendTo` with fades.
- Resizable view whose `minWidth/minHeight` change at run time; `autoSizeView` setting `view.width/height`.
- `listbox`, `editbox` (`onkeyup`, `event.keyCode`, focus/blur), `playlist` with `checkboxesVisible`, `copy()`, `abortCopy()`.
- `customSlider` with `hoverImage` and a vertical 19-frame strip (min first); `slider` `thumbHoverImage`, `thumbDisabledImage`; buttons with `disabledImage`, looping hover GIFs.
- `WMPImage_AlbumArtLarge` background with `resizeBackgroundImage`.
- Fonts: Tahoma 7-8 bold, Verdana 8, Arial 8 bold, default 12/14 pt texts.

---

## 10. Web-port notes

1. Gate the intro on `powered` (intro_in.wav at 0.2 s); preload the 45 intro frames (2.9 MB) progressively and start once they are in.
2. The main window must resize with the mode (354×302 ↔ ≥664×492) and remember `mWidth/mHeight`.
3. Library console: map the list box to "Now Playing" + library albums, search to a filter over the library, album art to the album cover; ratings to per-song prefs (no WMP rating store).
4. CD ripping and video are out of scope; the rip screen can be shown in its "no CD" state.
5. Dead link `cisnetpc.com/nascarpc.html` → Internet Archive.

---

## Port notes

Ported 2026-12-01 to `components/skins/nascar/` (`index.tsx`, `main-view.tsx`, `screens.tsx`, `eq-view.tsx`, `extras.tsx`, `meta.ts`).

Album window: the equalizer window's art (`album-view.tsx`; `eq_back.png`'s striped bars, rims and panel cut and stretched, its ✕ in the top bar's notch and its ◀ ▶ preset row flipping between info and art), 330×316 left of the main window, placed by the main window's current size (under it on phones, one side window at a time with the EQ, album first), opened by clicking the scrolling metadata line; the album-art bay in playlist mode is unchanged.

**What was ported**
- One resizable main window with the full dashboard (corners, stretching rails, glass edges, top plate, transport hub), sized per mode: audio snaps to 354×302, visualization ≥ 354×302, playlist ≥ 664×492; vis and playlist share the saved `mWidth/mHeight` (saved after a grip drag or arrow-key resize).
- `toggleShutter()` statement for statement: the 45-frame intro on the 200 / 1500 / 100 / 3000 / 1000 ms timer with `intro_in` / `shutter` / `intro_out`, the instant skip when playback is running or opening, the "sounds off = no intro" path, the 13-frame shutter and the fading "Open Shutter" tab. The intro waits for `powered` and for its frames (preloaded in the background); with sounds off it runs at once.
- Audio screen (logo button, big clock), metadata line (`… / <album>`), small clock in the other modes, seek bar (hover thumb, "m:ss / duration" tooltip, ±10 s keys), VOL gauge (19-frame vertical strip + orange hover strip, ±5 keys), transport with disabled art, mute, both button rows with their looping hover GIFs and mode-specific slots, sounds (button / window / shutter, read from `soundFX` at call time).
- Visualization mode: visualizer plus the artist/title and rating bars (fade in 200 ms on pointer move, out 400 ms on leave while media is open), five clickable stars with "Rate Song" / "Rated" / "Rating" (ratings stored per song in prefs, `rating:<videoId>`), effect-name bar on the ◀/▶ buttons.
- Playlist mode: the library console with album-art bay (album cover + glare, or the logo plate), "Search..." box (Enter or 🔍), library list box ("Now Playing" + every album: single click shows it in the grid, double click plays it and returns to "Now Playing"), the playlist grid (formatPlColors colours; double-click plays), "N Items" line, and the rip screen in its no-CD state.
- EQ window: ten bands, presets + title, reset (+balance), crossfade, skin-sound switch (also disables the intro), SRS with the 300 ms label dimming, speaker button with disabled art and the HEADPHONES / NORMAL / LARGE label, balance (value tooltip while dragging), WOW / TruBass with the disabled thumb. Reopens on load if it was open.
- Compact layout: the EQ window under the main window.

**Easter eggs implemented and how to trigger them**
1. Race-day intro: load the skin with nothing playing and click to power on.
2. Intro auto-skip: press ▶ (or X) during the intro, or switch to the skin while music plays.
3. Sounds off = no intro: EQ → third button (heartbeat), then reload or come back to the skin.
4. Shutter: ◉ in the top-left row (audio mode); the "Open Shutter" tab fades in at the bottom of the screen.
5. Clock toggle: click the big or the small clock (no hand cursor, shared setting).
6. NASCARPC links: the logo and the **i** button (Internet Archive snapshot of `cisnetpc.com/nascarpc.html`).
7. Window transformation: ☰ (library console), ✱ (visualizer), ♪ or the lit button again (back to 354×302).
8. Ratings: move over the visualization, click a star.
9. Effect name bar: hover the vis ◀/▶ buttons.
10. Album-art bay, library search, rip screen: the album and rip buttons in the playlist row, the Search box.
11. Hotkeys Z/X/C/V/B; L does nothing, as in the original.

**Deviations**
- Video mode, the video remote window and zoom are not ported (audio only); the remote/zoom slots never appear.
- CD ripping: the rip screen shows the no-CD state ("The selected CD does not contain any songs...", Rip Music / Abort Copy disabled, "0 Items / CD Drive").
- "Open Media File" switches to the library (playlist mode) instead of a file dialog.
- The list box lists library albums instead of WMP playlists/CD drives; search matches artist, title and album (no genre / album-artist data).
- The "N Items / size" line shows the total length instead of the file size (no file sizes); the never-visible `plNameText` is left out.
- No WMP auto-rating, so "Auto Rated" and the auto-rating dots never appear.
- The grip saves the size after the drag (the original saved on mouse-down, possibly the pre-drag size).
- The vis overlays are drawn above the visualization (the WMP z-order puts the effects element higher; the designers' intent is clearly overlays on top).

**Kit gaps worked around locally**
- `extras.tsx` `StripSlider`: vertical customSlider strips with a hover strip; `Digits`: the windowed digit-strip clocks; `alpha` / `fadeStyle` / `useLater`.
- `screens.tsx` `Grid`: a local playlist grid, because the kit's `PlaylistControl` picks its own album and can't show a list chosen elsewhere (list box, search).
- `eq-view.tsx`: a scoped CSS rule keeps disabled sliders at full opacity so `srs_thumb_dis.png` shows as drawn (the kit dims disabled sliders and has no `thumbDisabledImage`).
- `main-view.tsx`: a `display: contents` wrapper gives the kit Slider its arrow-key handler (no `onKeyDown` prop).

**Verified** in the browser: intro frames and timing (frame 9 at 2.5 s, end at ~10 s), intro auto-skip on Play, playlist mode (grow to 664×492, list box → grid), visualization mode (overlays, rating stars, effect name bar), EQ window, shutter close/reopen, compact layout; no console errors; tsc and eslint clean. **Not verified**: sounds by ear, every hover GIF, grip resizing by drag, the search box with real typing.

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged.
- `StripSlider` → kit `CustomSlider` with `hoverImg` (the gauge's stacked strip is picked by `layout="auto"`).
- `alpha` / `Alpha` / `fadeStyle` → kit `blend` / `Blend` / `fadeStyle` (`components/wmp/motion`). Units changed: `Blend.a` is 0..255 (the old `Alpha.a` was 0..1); nothing reads `.a` directly, and VisScreen's overlay literals became `blend(255)` / `blend(255, 200)` / `blend(0, 400)`.
- `splitDigits(s)` → `seekDigits(Math.max(0, Math.floor(s)))`; the `Digits` cells are kit `DigitCell`s inside a small local `Digits` wrapper (the clock layout stays here).
- The unused `useLater` copy was dropped. `extras.tsx` is gone (nothing else imported it).
- Two kit-gap workarounds dropped: the seek slider's arrow keys moved from a `display: contents` wrapper to the kit `Slider`'s `onKeyDown`, and the SRS sliders' undimming CSS / swapped thumb became `thumbDisabled` + `dimDisabled={false}`.
- Kept local: ratings (`wmp:nascar:rating:<song>`), the resize grip (it saves the size on release).
- Checked in the browser: intro fade-out, volume hover strip and drag, clock digits and the elapsed / remaining toggle, seek arrow keys (±10 s), vis-name and overlay fades, shutter tab fade in / out, SRS sliders disabled (own thumb, no dimming) and enabled (hover thumb); no console errors.
