# Pioneer AVIC-N3 — "Pioneer AVIC-N3" WMP skin (ChoiceInteractive.com for Pioneer, 2006)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/pioneer-avic-n3/source/` (`pioneer.wms`, 2550 lines; `pioneer.js`, 2183 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising. `docs/skin-history.md` has no entry for this skin.

Assets: 242 images (187 GIFs, 2 animated), 24 hit maps, 1 slider map, 2 WAVs (`public/skins/pioneer-avic-n3/`, manifest `components/skins/pioneer-avic-n3/assets.gen.ts`).

Not a TheSkinsFactory template. A one-view promotional skin that **is** the product: a single-DIN Pioneer AVIC-N3 in-dash DVD navigation unit whose **7" touchscreen motors up out of the head unit** on load and folds back down on request. Everything (menus, playlist browser, EQ, setup, product brochure) happens inside the touchscreen, as screens of an in-car UI, driven by one big `showMenu(n)` state machine. Written by Marcelo Caetano Martins Muniz (Choice Enterprises / choiceinternet.com) in 2004 for the **AVIC-N1** and re-skinned for the N3 in April 2006 (file dates 2003-12 … 2006-04-06); the code still says "Pioneer AVIC-N1 WMP Skin" (wms:8, js:7) and one tooltip says "AVIC-N1 Information" (wms:2172).

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme id>` / `title` | `Pioneer` / `Pioneer AVIC-N3` (wms:13-14) |
| author | `ChoiceInteractive.com` |
| copyright | `© 2006 by Pioneer Corporation and Pioneer Electronics (USA) Inc. All Rights Reserved.` |
| Header comments | "Copyright © 2004. CHOICE ENTERPRIESES, LLC … http://www.choiceinternet.com / Marcelo Caetano Martins Muniz / marcelo@marcelomuniz.com.br / Pioneer AVIC-N1 WMP Skin" (wms:1-9, js:1-14, Portuguese comments in the code: "esconde os botões", "troco os botões", "se é um diretório") |

**Main window: 535 × 407** (`mainView`, `main_background.png` 535×407, magenta-keyed; only the bottom 154 px, the head unit, are opaque). Preview `preview.png` 400×316 (the open screen on the main menu).

### Views

| id | Purpose |
|---|---|
| `mediaSwitcherView` (wms:18-24) | chooser thumbnail: `onLoadPreview()` (js:86-94) zeroes it and switches to `mainView` |
| `mainView` (wms:27-2547) | the whole player, 535×407. `timerInterval=2000`, `onTimer=AnimateScreen()`, `onmousemove=hideVisButtons()`, `onKeyPress=viewHotKeys()` |

There are no secondary windows: the "playlist", "EQ", "visualization" and "info" windows are **screens of the touchscreen** (`currentMenu` 1-16, js:18-37).

---

## 2. Look

- **Head unit** (always visible, y 253-407 of `main_background.png`): brushed-black single-DIN face with a black LCD/faceplate slot, two blue-ringed silver knobs (left: volume, `vol.png`; right: the 4-way `toggle_dial.png`), a blue-lit slot under the centre, "Pioneer" logo, "AVIC-N3" and "SAT RADIO READY / MP3" badges, SRC and EQ keys, a round eject key, and a row of six small keys "ENT REAR WIDE − + TRFC" (`unused_buttons.gif`).
- **Closed faceplate**: `lcd_glass.png` (473×58, translucent, "OPEN / CLOSE" printed top right) over a blue LCD text (`disp`, Arial Narrow 12 bold #3B63F0) and an elapsed time (`tempo`); keys DISP, PGM (left), ↺ and ▲ (right); a tiny ‒ ⧉ × strip at the top right (`system_buttons2*.png`, 44×11).
- **Open touchscreen** (`touchscreen.png`, 471×349 at 32,3): grey bezel with "Pioneer" on top, "MOSFET 50W×4", Dolby/dts/XM NavTraffic badges, NAVI/AV, POS and a glowing blue **NAVI MENU** button, "DVD" logo; a 4-px "OPEN/CLOSE" strip along the top edge (`top_buttons_back.gif`) with the screen's ‒ ⧉ × at the top right (`system_buttons*.gif`, 447,14).
- **Screen** (410×197 at 62,57): a black panel (`Touchscreen_back`) under a wallpaper (`background0..5.png`: NONE (black), ORIGINAL (blue highway into a city, the default), GRID, HAWK (a blurred whale tail at sea, despite the name), ORCA, STREAM) or a live visualization; menus drawn on top in the in-car UI style: teal translucent bars, blue/black rounded tiles with white labels, yellow value text (#FFFF00 with a #083840 shadow), white labels with black 1-px shadows (every text is drawn twice, `xxx2`/`xxx_dark` +1,+1 under `xxx`).
- Font everywhere: **Arial Narrow 9 bold** (Arial fallback).

---

## 3. States & modes

### 3.1 Screen open / closed (`AnimateScreen`, js:327-443)

Script globals (js:17-84): `change` (an animation is running), `opened`, `frame` (2..13), `isScreenOpen` (string pref), `currentMenu`, `playing`, `counter`, …

| State | Visible |
|---|---|
| **Closed** | `main_background`, `lcd` (LCD text), `lcd_glass`, faceplate keys `open_b` / `fold_b` / `pgm_b` / `disp_b`, `SystemButtons2` (faded in), `HeadButtons`, volume, `logo_closed_unit`, `unused_buttons` |
| **Open** | the above minus the LCD, faceplate keys and `SystemButtons2`, plus `Touchscreen`, `TouchscreenButtons` (NAVI MENU), `logo`, `Touchscreen_back`, `TopButtons` (Close Screen strip), `SystemButtons`, the wallpaper/vis and the current menu |

`OnLoad` (js:97-160): if pref `isScreenOpen == "true"` the screen is shown **open immediately** (no animation, no sound) on the last menu; otherwise `change = true` and `AnimateScreen()` runs the **opening animation**. So the screen always ends up open on load; closing it only lasts for the session (the next load replays the motor-up animation). `OnClose` saves `PictureAsBackground`, `isScreenOpen`, `bgImage` (js:164-172).

### 3.2 Menus (`showMenu(menu)`, js:446-519; `hideMenu()`, js:521-582)

`showMenu` sets `displayFolder = true`, hides the *current* menu's elements (`hideMenu` switches on `currentMenu`), hides `vid`, calls `showBackground()` (wallpaper or vis), then shows the new one. `mediaTypeDisp` (the file-type label in the disc icon of the title bars, 109,76) shows for menus 5, 6, 8, 9, 10, 12, 13, 15.

| # | Screen | Title bar | Contents | Exits |
|---|---|---|---|---|
| 1 | **Main menu** (js:585-599) | `main_menu_bar.png` "Status: [seek] min sec / Current: …" | tiles Playlist (3), VIS (4), Equalizer (6), Setup (5); MUTE, ⟲ repeat, ⇅ shuffle; transport cross ▶/II ■ ⏮ ⏭ on `controls_back.gif`; file-info (2); → (hide extras); DISP (hide tiles); folder (open file) | – |
| 2 | Additional Media Info (js:607-617) | none | `media_info_back.png` + labels Disc Title / Track Title / Folder Title / File Name / Artist Name / Genre / Year | BACK → 3 if `playlistOn` else 1 (`mediaInfoBack`, js:1482-1489) |
| 3 | **Playlist** (js:627-642) | main bar | own 6-row playlist browser (§7), UP, ⟲, ⇅, file info, ▶/II ■ ⏮ ⏭, → (hide extras), DISP (hide list) | ESC → 1 |
| 4 | Visualization (js:658-670) | none | full-screen `effects` + ◀ ▶ ESC that fade with the mouse (§8.12) | ESC → 1 |
| 5 | Setup (js:682-686) | `setup_menu_bar.png` | tiles BKGD Selection (7), VIDEO Settings (8), BALANCE Crossfade (9), SRS WOW Effects (10), AVIC-N3 Product Info (12) | ESC → 1 |
| 6 | EQ (js:693-710) | `eq_menu_bar.png` | §3.4 | ESC → 1 |
| 7 | Background (js:729-740) | none | "Visualization as Background", "Picture as Background" (sticky pair), "Select another Picture" (16), "Done" (5) | |
| 8 | Video Settings (js:746-754) | `video_set_menu_bar.png` | brightness / contrast / saturation / hue (−127..127) with ◀ ▶, RESET | BACK → 5 (or the video, `BackVideoSet`), ESC → 1 |
| 9 | Balance / Crossfade (js:764-782) | `balance_menu_bar.png` | balance slider −100..100 with ◀ ▶; crossfade OFF / ON | BACK → 5, ESC → 1 |
| 10 | SRS WOW (js:795-825) | `srs_menu_bar.png` | SRS WOW OFF / ON; speakers ◀ name ▶; WOW effects and TruBass sliders 0..100 with ◀ ▶ (all disabled while SRS is off) | BACK → 5, ESC → 1 |
| 11 | Video (js:834-842) | none | the video window + its own transport (`VideoMenu`, `VideoButtons`, `VideoStatus`) | ESC → 1; video only |
| 12 | Product info (js:852-856) | `product_info_menu_bar.png` "PIONEER AVIC-N3" | tiles AVIC-N3 Information (13), Product Gallery (14), Web Destinations (15) | BACK → 5, ESC → 1 |
| 13 | AVIC-N3 Information (js:864-870) | `…_bar2.png` "Product Information" | `product_info_text_back.png`: "Drive Happier — The AVIC-N3 provides the power of DVD navigation in a single-DIN profile …" | BACK → 12 |
| 14 | Product Gallery (js:880-890) | none (wallpaper hidden) | 9 screenshots `gallery1..9.jpg` with captions `gallery1..9_title.png`, ◀ ▶ wrap 9↔1 | BACK → 12 |
| 15 | Web Destinations (js:898-903) | `…_bar3.png` "Web Destinations" | `web_dest_back.png` with two link buttons and "© 2006 by Pioneer Corporation …" | BACK → 12 |
| 16 | Picture selection (js:911-950) | none | six list buttons NONE / ORIGINAL / GRID / HAWK / ORCA / STREAM, the current one down; the picture shows behind even in vis-as-background mode | BACK → 7 |

### 3.3 Wallpaper (`showBackground`, js:963-973)
`isPicAsBack == "true"` (pref `PictureAsBackground`, default "true") shows `background<bgImage>.png` (pref `bgImage` "0".."5", default "1"; any other stored value → "1", js:151-158); otherwise the **live visualization plays behind every menu**. `showGalleryMenu` and the video menu hide both.

### 3.4 EQ screen (js:1594-1830)
Script globals `band` (1 Low, 2 Mid, 3 High) and `freq` (1..10 = 31 Hz … 16 kHz).
- Rows: BAND ◀ ▶ (`prevBand` / `nextBand`: Low⇄Mid⇄High, resetting `freq` to the band's first, no wrap), LEVEL − + (`levelSlider.value−−/++` then `updateGinLevels`), FREQUENCY ◀ ▶ (`prevFreq` / `nextFreq`, clamped within the band), PRESETS ◀ ▶ (`prevPreset` / `proxPreset`).
- `BandLow` / `BandMid` / `BandHigh.png` (227,101): a tab marked LOW / MID / HIGH plus the level scale and the preset box.
- Frequency buttons of the band (31/62/125 Hz, 250/500 Hz/1 kHz, or 2/4/8/16 kHz) at y 165, the selected one in its `_down` art; clicking one selects it.
- `levelSlider` (241,138; 132×17, thumb `balance_thumb.gif`, borderSize 8, −20..20) = `eq.gainLevels(freq)`; the yellow `levelLabel` shows "+N" / "N".
- Preset title in yellow capitals in `presets_label_back.gif` (239,193).

### 3.5 LCD display modes (closed unit, `updateDisp` / `nextDispMode`, js:1086-1125)
`currentDispMode` 1 track name (tooltip "Track Name: …"), 2 **artist** (tooltip "Artist Name: …"; the comment says "disc title"), 3 album ("Disc Title: …"). The DISP faceplate key cycles them.

---

## 4. Intro / animations

### 4.1 Screen opens (load, or the ▲ OPEN/CLOSE key)
`AnimateScreen` with `change = true`, `opened = false` (js:332-377). Each tick sets the next interval:

| Tick | Action | Next interval |
|---|---|---|
| frame 2 | **`open.wav`**, hide `SystemButtons2`, `animation` = `open2.png` | 150 |
| frames 3-6 | `open3..6.png`: the faceplate tilts forward and drops | 150 |
| frames 7-11 | `open7..11.png`: the screen rises out of the slot and stands up | 90 |
| frame 12 | show Touchscreen, NAVI MENU, logo, black panel, Close-Screen strip, screen system buttons; hide the faceplate keys and the animation | 1000 |
| frame 13 | `change=false`, `opened=true`, wallpaper, `showMenu(currentMenu)` (1 the first time; 11 → 1), hide the LCD, save `isScreenOpen="true"` | 1000 (idle) |

On load the first frame is drawn synchronously from `OnLoad`, so the motor-up takes ~1.2 s to the bare screen and the menu appears 1 s later (≈2.2 s). Frames are 535×346 in a 535×343 subview (bottom 3 rows clipped).

### 4.2 Screen closes ("Close Screen", the top strip)
`Close()` (js:979-982): interval 150, `change = true`. Then (js:380-433):

| Tick | Action | Next |
|---|---|---|
| frame 13 | hide wallpaper/vis, the menu and the video; `frame = 11` | 700 |
| frames 11-7 | (11: **`close.wav`**) `open11..7.png` backwards, faceplate keys back, touchscreen parts hidden | 110 |
| frames 6-2 | LCD on; `open6..2.png`; `SystemButtons2` set to alpha 0, visible, `alphaBlendTo(255, 1500)` (restarted every tick, so it really fades in from the last one) | 150 |
| frame 1 | animation hidden | 700 |
| frame 0 | `change=false`, `opened=false`, `frame=2`, save `isScreenOpen="false"` | 1500 |

### 4.3 Other animations
- `unused_buttons.gif` (206×20 at 165,379, 5 frames, **2500 ms** then 4 × 70 ms, plays once): the ENT/REAR/WIDE/−/+/TRFC keys light up blue at load and dim to grey.
- `top_button_hover.gif` (31×4, 4 × 70 ms, once): the Close-Screen strip glows on hover.
- Vis buttons fade (§8.12); `SystemButtons2` fade (§4.2).

---

## 5. Sounds

No skin-sound toggle; both play unconditionally.

| File | Length | When |
|---|---|---|
| `open.wav` | 1.4 s | screen starts opening (frame 2, js:337) |
| `close.wav` | 1.4 s | screen starts folding (frame 11, js:389) |

---

## 6. Controls map (positions are view pixels)

### Head unit (`HeadButtons` 10,253, always visible)
| Control | Pos | Art | Action |
|---|---|---|---|
| SRC | 96,378 | `src*.gif` (hover) | "Show Main Menu": `showMenu(1)` if open (`sourceFunction`, js:1555-1557) |
| EQ | 397,378 | `eq*.gif` | "Next Equalizer Preset": `proxPreset()` (js:1584-1592) |
| eject | 371,371 | `eject*.gif` | "Open Media File": `openFile()` (file-open dialog) |
| ▲ OPEN/CLOSE `open_b` | 460,303 | `open*.gif` | "Open": `Open()` (closed only) |
| ↺ `fold_b` | 423,303 | `fold*.gif` | **disabled**, no tooltip, no handler |
| PGM `pgm_b` | 77,303 | `pgm*.gif` | tooltip "Pause" (always): `PlayPause()` |
| DISP `disp_b` | 40,303 | `disp*.gif` | "Display": `nextDispMode()` |
| 4-way dial | 445,351 | `toggle_dial*.png`, map: top #3140E1 "Previous Playlist", left #FF0000 "Previous Media File", right #00FF00 "Next Media File", bottom #FFFF00 "Next Playlist" | §7 |
| volume knob | 51,359 (32×32) | `vol.png` / `vol_hover.png` (23 frames), `vol_map.png` (rotary, min bottom-left, clockwise) | volume; tooltip "Volume - [N%]" |
| logo | 234,361 | `logo_unit.png` | "Visit Pioneer Website" → www.pioneerelectronics.com |
| faceplate ‒ ⧉ × | 455,260 | `system_buttons2*.png` | Minimize / Return To Full Mode / Close (closed only) |
| LCD | `disp` 235,302 (117×20); `tempo` 184,302 (70) | Arial Narrow 12 bold #3B63F0 | `disp`: §3.5; `tempo`: `currentPositionString` |

### Touchscreen bezel
| Control | Pos | Action |
|---|---|---|
| Close Screen | 459,0 (31×4!) on `top_buttons_back.gif` (32,0) | `Close()` |
| ‒ ⧉ × | 447,14 | Minimize / Return To Full Mode / Close |
| logo | 234,15 | "Visit Pioneer Website" |
| NAVI MENU | 367,277 (`TouchscreenButtons`) | "Show Product Info": `showMenu(12)` |

### Main menu (`mainMenu` 62,57 unless noted)
Tiles 82,120 Playlist / 157,120 VIS / 82,180 Equalizer / 157,180 Setup (68×54, `*_button*.gif`, `button_g_map`). Transport on `controls_back.gif` (342,134): ▶/II 370,139 ("Play"/"Pause", `PlayPause`), ■ 370,189 (`Stop`), ⏮ 346,164, ⏭ 403,164 (predefined prev/next elements). MUTE 287,104 (sticky), ⟲ 345,104 (repeat, sticky), ⇅ 402,104 (shuffle, sticky). File info 287,191 ("Additional Media Info" → 2). → 287,225 ("Hide/Show Additional Controls": file info, mute, repeat, shuffle). DISP 345,225 ("Hide/Show Menu": the four tiles). Folder 402,225 ("Open Media File").
Title bar (`MainMenuBar` 77,62): file type 109,76 (in the disc icon); `progressMain` seek 213,68 (126×8, `seek_back.gif` revealed up to `seek_thumb.gif`, borderSize 3; seeks on mouse-up; tooltip "Seek - [m:ss]"); minutes 339,65 and seconds 385,65 (right-justified, 24 wide) next to the printed "min" / "sec"; "Current:" `metadata` 213,82 (216 wide) = "Author - Name".

### Playlist (`PlaylistMenu` 62,57)
Six rows at 107,100+25k (`folder_list_button*.gif` in playlist mode, `file_list_button*.gif` in file mode, 165×22) with labels at 133,104+25k; scroll ▲ 77,100 and ▼ 77,209 (`scroll_*.gif`, auto-repeat while held); `scroll_seeker` 82,138 (vertical, `scroll_background.gif` 16×71, thumb `scroll_thumb.gif`, borderSize 6, top = max); UP 287,104 (`up_disable.png` at the top level, `up*.gif` inside a playlist); ⟲ 345,104, ⇅ 402,104; file info 287,191; ▶/II ■ ⏮ ⏭ as main; → 287,225 ("Hide/Show Additional Controls": file info, ⟲, ⇅, UP); DISP 345,225 ("Hide/Show Playlist": the rows and the scroller); ESC 402,225.

### EQ, Balance, SRS, Video settings
See §3.4. Balance screen: − 266,125 / + 394,125 around `balanceSlider` 291,127 (103×17); crossfade OFF 266,174 / ON 345,174 (75×22 `off*`/`on*.gif`). SRS screen: OFF 266,113 / ON 345,113; speakers ◀ 266,138 ▶ 394,138, name 293,141 (yellow when SRS on, white when off); WOW ◀ ▶ y 163 + slider 291,165; TruBass ◀ ▶ y 188 + slider 291,190; ◀/▶ art swaps to `left_p_disabled` / `right_p_disabled.gif` while SRS is off. Video settings: ◀ 266 / ▶ 394 and sliders at 291 for rows y 113/138/163/188; RESET 287,225.

### Other screens
Media info texts at 190,81 / 190,104 / 190,130 / 190,155 / 190,179 / 190,204 / 190,227 (186 wide); BACK 402,225. Vis: ESC 402,225, ◀ 326,225 ("Previous Visualization", id `visnext`), ▶ 364,225 ("Next Visualization", id `visprev`). Product tiles 116/220/324,134 (94×56). Gallery picture 62,57 (410×161), caption 99,225, ◀ 302,225, ▶ 342,225, BACK 382,225. Web links 155,107 (pioneerelectronics.com) and 155,157 (drivehappier.com), 232×36 with yellow hover art. Background screen buttons 287,141 / 169 / 197 / 225 (171×26). Picture list 107,75+25k with labels at 117,79+25k.

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:174-254; on `currentPlaylist` and `status` change): "Current:" = `author - name`; file type = `FileType` upper-cased, with "AUDIO" shown as **"CD"**; refreshes the media-info page, the LCD, and the open playlist file list if it shows the current playlist.
- **Time**: status bar min / sec (`updateTime`, js:290-324; blank unless openState 13; hours are folded into the minutes); every third position update refreshes the LCD (`counter`), which is what makes "PAUSE" or an EQ preset name stay on the LCD for ~3 s.
- **Play/pause**: the skin keeps its own `playing` flag (js:256-288): set from `playState` at load, flipped by its own ▶/II / PGM keys, cleared by ■. `PlayPause` writes "PAUSE" on the LCD.
- **Playlist browser** (js:1129-1449): top level = " : Current Playlist", " : All Media Files", " : Drive (X:)" per CD drive, then every saved playlist (`playlistCollection.getAll()`); 6 rows, with the scroller when there are more. Clicking a playlist lists its files "1: Name" … (UP returns); clicking a file makes that playlist current and plays the file.
- **Next/Previous Playlist** (dial up/down, js:2044-2101): steps `currentpl_n` through "All Media Files" (1) and the saved playlists, makes it current and plays.
- **Open file** (eject, folder, L): `theme.openDialog('FILE_OPEN','FILES_ALLMEDIA')`, then play.
- **Volume** knob, mute, repeat, shuffle, seek. **EQ** (10 bands one at a time, presets), balance, crossfade, SRS WOW (speaker size, WOW, TruBass), video settings (brightness/contrast/saturation/hue).
- **Video**: `vid` in `VideoMenu` (62,57, 410×160) with its own ■ ▶ II ⏮ ⏭, SETUP and a seek bar (`VideoStatus`); `onVideoStart` → `StartVideo()` switches to menu 11 when open; a "BACK" key (`backtovideo`) replaces → in the main menu while video is running.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Motorized screen** (js:327-433): on load the faceplate tilts, the 7" screen motors up with `open.wav`, then the menu boots a second later. The skin remembers an open screen (`isScreenOpen`) and then comes up already open, silently.
2. **The hidden Close button** (wms:2532-2545): the only way to fold the screen is a **31 × 4 px** sliver ("Close Screen") on the very top edge of the screen, at the right, which glows on hover. Folding plays `close.wav` and the reverse animation, and reveals a **working closed head unit**: LCD text, DISP / PGM / OPEN keys, and its own minimise/restore/close keys that fade in over 1.5 s.
3. **Closed-unit LCD** (js:1086-1125): shows the track name; **DISP** cycles track → artist → disc title (tooltips "Track Name: …" / "Artist Name: …" / "Disc Title: …"); **PGM** is play/pause and flashes "PAUSE"; the unit's **EQ** key shows the next preset name ("ROCK") for about 3 s (tooltip "EQ PRESET: ROCK"). With the screen open the LCD is hidden, so the EQ key changes the preset invisibly.
4. **4-way dial** (wms:166-184): left/right = previous/next track, top/bottom = previous/next **playlist** (plays it). **First "Next Playlist" does nothing**: `currentpl_n` goes −1 → 0, and the 0 branch reads `cdromCollection.item(currentpl-2)` (an object minus 2, js:2060) and throws; the second press reaches "All Media Files". "Previous Playlist" from the start jumps to the last saved playlist.
5. **NAVI MENU** (the big blue button on the bezel) opens the Pioneer product pages. The bezel's own copy of the button (wms:244-252) is dead because its subview is `passThrough`; the designer pasted a working duplicate 1 px to the left in `TouchscreenButtons` (wms:256-270).
6. **Dead keys**: the faceplate ↺ key (`fold_b`, `enabled="false"`, wms:134-144) and the six "unused" keys ENT / REAR / WIDE / − / + / TRFC (`unused_buttons.gif`, a picture, wms:82-87) that light up blue for 2.5 s at load and then dim.
7. **Hide the menu to see the wallpaper**: DISP in the main menu toggles the four tiles ("Hide Menu" / "Show Menu", js:1849-1864) and → toggles file info / mute / repeat / shuffle (js:1832-1847); in the playlist DISP hides the list and → hides UP / ⟲ / ⇅ / file info. The tile state survives menu changes.
8. **Wallpapers** (Setup → BKGD Selection → Select another Picture): NONE, ORIGINAL, GRID, HAWK, ORCA, STREAM, remembered (`bgImage`). **"Visualization as Background"** plays the live visualization behind every menu (remembered as `PictureAsBackground`).
9. **Product brochure**: Setup → AVIC-N3 Product Info (or NAVI MENU): the information page ("Drive Happier …"), a **9-picture gallery** of the AVIC-N3's screens (Detailed Maps ×3, DVD Navigation, iPod® Control, Points of Interests, Roadside Assistance, Turn-by-turn Directions, Vehicle Dynamics Display), wrapping 9 ↔ 1, and Web Destinations (www.pioneerelectronics.com, www.drivehappier.com). Pioneer logos on the bezel and on the unit also open pioneerelectronics.com.
10. **AVIC-N1 leftovers**: the "AVIC-N3 Information" tile's tooltip is **"AVIC-N1 Information"** (wms:2172); the code headers say "Pioneer AVIC-N1 WMP Skin" © 2004. The information page also loads `text_info1.gif` (wms:2230-2235), **missing from the archive**; the text is baked into `product_info_text_back.png`, so nothing is lost.
11. **Toggle buttons that only toggle**: on the Balance/Crossfade screen **both OFF and ON call `turnCrossfade()`** (wms:1821-1839), so clicking OFF while crossfade is off turns it on; the same for SRS WOW OFF / ON (`turnSRSeffects`, wms:1893-1911).
12. **Fading vis controls** (`hideVisButtons`, js:1451-1480, on every mouse move): on the visualization screen the ◀ ▶ ESC keys fade out over 1.5 s when the mouse leaves the screen area (62..472 × 57..254) and fade back in when it returns; a fade only starts from fully on/off. Their faded state survives leaving the screen, so they come back fading in.
13. **Copy-paste tooltips**: the EQ level slider says **"Balance"** until first dragged, then the number while dragging and "Level" after release (wms:1461-1464); the vis ◀/▶ ids are swapped (`visnext` is "Previous"); PGM always says "Pause"; picture list BACK says "Back to Main Menu" but returns to the background screen.
14. **The skin's own play state**: ▶/II and PGM toggle the script's `playing` flag, not the player's state. After the X hotkey (or anything else) starts playback, the first ▶/II click "plays" again instead of pausing; after a track ends naturally the button still thinks it is playing.
15. **Shared timer quirks**: holding a playlist scroll arrow auto-scrolls by switching the *screen animation timer* to 150 ms; releasing sets it to 1500 ms. "Close Screen" pressed during the last second of the opening (between frame 12 and the menu) **finishes the opening** instead of closing (the `!opened` branch wins).
16. **Floating logo**: `logo` (the bezel's Pioneer button, wms:274-282) is `visible="true"` from the start, so during the first motor-up it hangs in mid-air above the closed unit until the screen rises behind it.
17. **Hotkeys** (`viewHotKeys`, js:2001-2042, `onKeyPress` char codes): `z`/`Z` previous, `x`/`X` play, `c`/`C` pause, `v`/`V` stop, `b`/`B` next, `l`/`L` open file (`case 108` falls through into `case 76` because the Ctrl+H / Ctrl+T repeat/shuffle cases between them are commented out).
18. **Media info page** (js:1018-1084): Folder Title and File Name are cut from `SourceURL` at backslashes; a URL (no backslash) shows whole in both rows. Audio-CD tracks show "CD" as the file type.
19. **Empty start**: `OnLoad`'s first line reads `player.currentMedia.ImageSourceWidth`; with nothing loaded `currentMedia` is null, the handler throws and the screen **does not open** until ▲ OPEN is pressed (WMP normally restores the last playlist, so this is rare).
20. **Strikeout seconds?** The seconds text has `fontStyle="Strikeout"` *and* `fontStyle="bold"` (wms:585-596); which one WMP keeps is unverified.
21. **Unreferenced images**: `logo2_unit.png` (70×12, a slightly different Pioneer wordmark, an alternative for the unit logo) and `web_dest_map.gif` (a parallelogram map, an earlier shape of the Web Destinations tile, which now uses `product_gallery_map.gif`). Referenced but missing: `open02.png` (initial `animation` background, wms:297; replaced before it is ever shown) and `text_info1.gif` (§8.10). `gallery<N>.jpg` / `gallery<N>_title.png`, `background<N>.png` and `open<N>.png` are built at run time.

---

## 9. Runtime requirements

- One view with ~70 subviews toggled by `visible`; `view.timerInterval` rewritten every tick; subview `backgroundImage` swapped per frame; `alphaBlend` / `alphaBlendTo` read mid-fade.
- Buttongroups with one element and a map; `image` reassigned at run time (sticky pairs, list buttons, disabled art); predefined `prevelement` / `nextelement`; `onmousedown` / `onmouseup` on elements (scroll arrows).
- Sliders: thumb-only (`slide=false`, no foreground), a revealed tiled foreground (seek), a vertical scroller with a background; values outside min..max are rejected (the ± buttons rely on it).
- `customSlider` with `hoverImage` (volume knob).
- `effects` windowless behind menus; `equalizerSettings` (`gainLevels(i) = v`), `videosettings`, `player.playlistCollection` / `mediaCollection` / `cdromCollection`, `theme.openDialog`, `player.launchURL`, `theme.playSound`, preferences.
- Event `clientX/Y` in view coordinates for `onmousemove`.

---

## 10. Web-port notes

1. Gate the opening animation and the key-light GIF on `powered`; until then show the closed unit (with the floating logo, §8.16). A stored open screen shows open at once.
2. Port `AnimateScreen` statement for statement with one view timer (`useViewTimer`), including the scroll auto-repeat sharing it.
3. Treat `currentMedia` as present (§8.19 noted, not reproduced) and getItemInfo of nothing as "".
4. Playlist browser: map `playlistCollection` to the music library. 52 artists and ~1200 albums don't fit "six rows and a 71-px scroller" as one flat list, so insert an artist level (root → artist → album files).
5. `openDialog` (eject, folder, L) → the playlist screen (opening the screen first if needed).
6. Leave out the video screen (11) and its transport; keep Video Settings (state only).
7. Dead links → Internet Archive (`pioneerelectronics.com`, `drivehappier.com`).

---

## Port notes

Ported 2026-12-01 to `components/skins/pioneer-avic-n3/` (`index.tsx`, `main-view.tsx`, `screens.tsx`, `script.ts`, `extras.tsx`).

Album window: a second touchscreen cut from `touchscreen.png` (`album-view.tsx`; the bezel's top with the Pioneer logo, sides, bottom lip and rim, over the chosen wallpaper, with the menus' DISP flipping between info and art and ESC closing), 280×320 left of the unit, level with the screen (under it on phones), opened by clicking the main menu's "Current:" text.

**Ported**
- `pioneer.js` as a class (`script.ts`, `PioneerScript`) whose methods follow the original statement for statement: `OnLoad` / `OnClose`, `AnimateScreen` with the single view timer (the opening, closing, frame-12 pause and the scroll auto-repeat all share it), `showMenu` / `hideMenu` and every `show*/hide*`, `updateMetadata`, `updateTime` (+ the LCD `counter`), `updateDisp` / `nextDispMode`, `PlayPause` / `Stop` with the skin's own `playing` flag, EQ (`band`/`freq`, `updateFreq`, `updateLevel`, `updateGinLevels`, presets), balance/crossfade, SRS, video settings (state only), backgrounds and the gallery. `MainView` copies the script's UI record into React state after every call.
- Every screen (menus 1-10, 12-16), the closed head unit with its LCD, faceplate keys and fading system buttons, the touchscreen bezel, NAVI MENU, both Pioneer logos, the 4-way dial, the volume knob (hover strip), the key-light GIF, all down/hover art and runtime image swaps (sticky ON/OFF pairs, disabled SRS arrows, list buttons, UP).
- Prefs as in the original: `isScreenOpen` (an open screen comes back open at once and silently), `PictureAsBackground`, `bgImage`.
- Sounds: `open.wav` / `close.wav` at frames 2 and 11.
- Hotkeys Z X C V B and L/l (opens the playlist screen).

**Easter eggs implemented (how to trigger)**
1. Motorised screen: power on (first visit, or after folding it last time); it rises with `open.wav` and boots the menu a second later.
2. Fold it: the 31×4 strip at the very top-right edge of the screen ("Close Screen"). The closed unit's LCD shows the track; DISP cycles track / artist / album; PGM toggles play/pause ("PAUSE"); the ▲ key reopens. The faceplate's ‒ ⧉ × fade in during the fold.
3. EQ key on the unit: next preset, shown on the LCD ("ROCK") for ~3 s when folded.
4. Dial: left/right tracks, top/bottom albums; the first "Next Playlist" press does nothing (the cdrom bug), the second plays from the start of the library.
5. NAVI MENU and Setup → AVIC-N3 Product Info: info page, 9-picture gallery (wraps), Web Destinations (archived pioneerelectronics.com and drivehappier.com). Tooltip "AVIC-N1 Information" kept.
6. Main menu DISP hides the tiles to show the wallpaper; → hides mute/repeat/shuffle/info.
7. Setup → BKGD Selection: six wallpapers, or "Visualization as Background" (the visualizer plays behind every menu).
8. VIS screen: ◀ ▶ ESC fade out over 1.5 s when the mouse leaves the screen area (onto the unit), back in when it returns.
9. Balance/crossfade and SRS: both OFF and ON toggle. EQ level slider tooltip "Balance" until first dragged, then the value, then "Level".
10. Hotkey X then ▶/II: the first click plays again instead of pausing (the skin's own `playing` flag).
11. Holding a scroll arrow auto-repeats through the screen timer; "Close Screen" in the last second of opening finishes the opening.
12. The bezel logo floats above the closed unit until the screen rises (visible before power-on too).

**Deviations**
- `playlistCollection` = the music library. The browser gets an extra level: " : Current Playlist", " : All Media Files", then artists → an artist's albums (" : Album (year)") → tracks; UP goes back one level (the original always returned to the top). Next/Previous Playlist step through every album in library order. "All Media Files" played from the dial starts at the library's first album; clicking one of its tracks plays that track's album from that track.
- `theme.openDialog` (eject, folder, L) shows the playlist screen, unfolding the screen first when it is closed.
- The scroller's value is rounded to whole rows while dragging (WMP passed the raw float to `item()`).
- `FileType` is reported as "mp3" (streams have none), so the disc icon reads "MP3". Folder Title and File Name show the source URL (a YouTube watch URL), as the original does for any path without backslashes.
- `currentPosition_onchange` is raised once per whole second of playback. The EQ uses the shared kit presets (21 + Custom); band index = WMP's 1-based `gainLevels(i)`.
- Video screen (menu 11), its transport/seek bar and the "BACK to video" key left out (never reached with audio). Video settings are state only, for the session.
- §8.19 (OnLoad throwing when nothing is loaded) is not reproduced: the screen always opens.
- `PictureAsBackground` is saved when changed as well as on close (a closed tab never runs `OnClose`).

**Kit gaps worked around locally** (`extras.tsx`): `Btn` (one-element buttongroup by image name), `HoldBtn` (buttongroup element with onmousedown/onmouseup and mouse capture), `FadeLayer` (alphaBlend/alphaBlendTo via Web Animations, restartable in the same tick and readable mid-fade through `fadeValue`), `WmpSlider` (slider with tiled background and/or revealed tiled foreground, onmouseup separate from position changes, no dimming when disabled), `Label` (Arial Narrow 9 bold with the 1-px dark copy). Imported `HoverCustomSlider` from `batman-begins/extras.tsx` for the knob's hoverImage.

**Not verified**: sound playback by ear; the compact (phone) layout (single window, scaled by `SkinWindow`); the SRS, balance and video-settings screens were checked in code only; archived link targets.

### Kit migration

(2026-12-01) From `components/wmp/` now: `FadeLayer` (`motion`; `script.ts`'s `Fade` is the kit's plus its `seq` field, and `fadeValue` is the kit's), the local `WmpSlider` → kit `WmpSlider` with `SLIDER` from `extras.tsx` (`snap="none" fillSnap="max" keys="change" disabledPointer="block" thumbTakesMouse={false}`; `back` → `background`, `fill` → `foreground` + `slide={false}`, `onRelease` → `onCommit`, empty tooltips passed as `undefined`), and the volume knob's `HoverCustomSlider` (batman-begins) → `CustomSlider`. `Btn`, `HoldBtn` and `Label` stay local by design (asset naming; HoldBtn's unclipped art and mouse capture; the skin's text style). Verified in the browser: knob hover strip and arrow keys, EQ level drag ("Balance" → value → "Level") and its change-only arrow keys, the playlist scroll slider, the seek bar while playing (revealed fill, seek on release), the VIS buttons' 1.5 s fade out / in, the faceplate buttons fading in on the fold; no console errors.
