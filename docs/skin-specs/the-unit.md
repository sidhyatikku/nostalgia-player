# The Unit — "The Unit" WMP skin (TheSkinsFactory for E-monee.com, 2001)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/the-unit/source/` (`unit.wms`, 401 lines; `unit.js`, 227 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising. `docs/skin-history.md` has no entry for this skin.

Assets: 149 files: 133 images (58 animated GIFs), 1 position map (`volmap.gif`), 1 cursor (`sizetopright.cur`), no sounds, plus a stray `_tmp.html` (§8.1). Archive file dates run from 2001-08-09 to 2001-09-06 (`unit.wms` 2001-09-06 16:45); the cursor is dated 1996-07-03.

A very early TheSkinsFactory skin (WMP 7.1 / XP era), written by **Alfonso Roman** as a promo for **E-moneeNtertainment**, the music-download arm of E-monee.com. No controller view, no preferences, no sounds and no hotkeys: one main view whose oval "screen" cycles through four display modes (the script calls it the **starfish**), plus a resizable playlist, a video window and an "InfoMode" brochure window with a hidden credits page.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `The Unit` (wms:5), id `TheUnit` |
| author | `Alfonso Roman of TheSkinsFactory.com` |
| copyright | `E-monee.com, Inc` |
| version | `v3 revision 1` |
| Header comments (wms:1-4) | `http://www.theskinsfactory.com`, `a_roman@mindspring.com`, "nicely packed and labeled...", "painfully survived the MS certification process" |
| Script header (js:1-4) | "now filled with 11% more functionality =)", "threw in the.. uhmm.. bug fixes that MS found" |
| Credits page (`aboutmode.gif`) | "THE SKINS FACTORY / created by: Alfonso Roman & Jeff Schader / special thanks to Gootchtek / info@theskinsfactory.com" |

**Main window: 530 × 347** (`unit1`, `mainbody.png` 530×347, magenta-keyed). No preview image in the archive.

### Views

| id | Size | Purpose | Opened by | Closed by |
|---|---|---|---|---|
| `unit1` (wms:7-120) | 530×347 | main player | always (`currentViewID`) | Close |
| `videoUnit` (wms:124-235) | 364×350, min 364×350, resizable | video + settings drawer | **auto** when video starts (`onvideostart` of a hidden `<video>`, wms:12; `openVidWindow`, js:21-24) | its × (**also stops playback**) |
| `playlist` (wms:239-321) | 364×323, min 364×323, resizable | playlist | ☰ button (wms:28) | its × |
| `contentunit` (wms:323-401) | 379×287 | "InfoMode": E-moneeNtertainment brochure + credits | the E logo button (wms:31) | its × ("Close InfoMode") |

Views open with `theme.openview`; nothing is remembered between sessions.

---

## 2. Look

- **Main window**: a chrome-and-steel "unit" with blue accents: a round **transport pad** on the left (blue glass disc with ⏏ / ⏮ / ▶ / ⏭ / ■ wedges, `buttonback.png` 113×112 seen through a hole in the body), three tiny round window buttons (– ⧉ ×) on the top-left arm, a long **oval screen** on the right (`screenbodymain.png` 246×136: blue LCD with a ⟲ repeat and a "0000" shuffle icon on its left rim and ▶ / ◀ arrows on its right rim), a ribbed **volume arc** of blue LEDs between the pad and the screen (`volstrip.png`, 13 frames), three round buttons under the screen (✲ effects, III EQ, ☰ playlist) and a gold **E-monee "E" logo** badge on the bottom knob.
- **Screen art**: "E-ntertainment! *Support Your Artist...*" logo (gold E, white type) on blue; the gears mode adds spinning gears and circuit lines behind it.
- Text colour **#95c8fb** (pale blue), bold 7-8 pt (Verdana for the title, the default Tahoma elsewhere).
- **Playlist / video windows**: a frame of chrome slices with a big swooping chrome wing at the bottom-left carrying a slowly **rotating E logo** (`e_link_rotate.gif`), tiled stretch pieces, a round × on the left wing; playlist colours bg #323f4f, text #95c8fb, playing row #1d4692 on #8bb9f1, Verdana 7.
- **InfoMode** (`contentbody.png` 379×287): a smaller sibling of the main body: oval screen (pages 261×153) with two gold E badges on the left knobs and a small ▸▸ "Credits" switch under the screen.

---

## 3. States & modes

### 3.1 The screen ("starfish") — main view

Elements involved (positions absolute in the view; `screenMain` is at 266,95):

| id | Pos / size | z | Content |
|---|---|---|---|
| `screenMain` (wms:46) | 266,95 · 246×136 | −7 | `screenbodymain.png`, parent of everything below except anim/gears |
| `anim` (wms:41) | 274,101 · 231×125 | −6, **passThrough** | `eanim2.gif`, always visible, plays once |
| `gears` (wms:44) | 274,101 · 231×125 | −6 | `eanim4.gif` (looping), `visible=false` |
| `timeback` (wms:47) | 308,99 · 164×19 | 10 | the time readout's bezel strip, over the body |
| `metadata` text (wms:52) | 322,211 · 135×17 | 5 (control) | media name |
| `progressbarBack` (wms:55) | 313,120 · 152×7 | 7 | seek bar |
| `visnext` / `visprev` (wms:60-63) | 478,133 / 478,169 · 23×23 | | next / previous visualization |
| `randomb` / `repeatb` (wms:64-69) | 287,180 · 19×15 / 285,133 · 20×17 | | shuffle / repeat (sticky) |
| `eqnext` / `eqprev` (wms:71-74) | same places as visnext / visprev, `visible=false` | | next / previous EQ preset |
| `visback` + `vis` (wms:75-80) | 317,129 · 144×77; effects 318,130 · 142×75 | 1 | small visualization |
| `visBig` (wms:81) | 274,101 · 231×124 | 20 (control) | big visualization |
| `emoneebanner` (wms:85) | 305,144 · 171×39 | 1 | `emonee.png`, the logo |
| `eqlayer` (wms:86-101) | 331,121 · 115×81 | 2 | EQ panel |

Script state (js:6-10): `showeqisOpen`, `starStatus`, plus video-only `theviddrawerisOpen`, `g_fExpectingSizeChange`, `g_fUserHasSized`.

Display modes (who is visible):

| Mode | Set by | gears | visback | visBig | metadata / timeback | progress | emonee | eqlayer | little buttons¹ | ✲ tooltip |
|---|---|---|---|---|---|---|---|---|---|---|
| **Info** (`starStatus` 0) | `gearStatusOff()` (js:201-214) | – | – | – | ✓ | ✓ | ✓ | – | vis ◀▶ + ⇄ ⟲ | "Select Visual Effects" |
| **Small vis** (1) | `toggleStarfish` case 1 (js:166-179) | – | ✓ | – | ✓ | ✓ | – | – | vis ◀▶ + ⇄ ⟲ | "Show Big Vis Effects" |
| **Big vis** (2) | case 2 (js:180-192) | – | – | ✓ | – | – | – | – | none | "Show Gears Vis Effect" |
| **Gears** (3) | `gearStatusOn()` (js:216-227) | ✓ | – | – | – | – | – | – | none | "Shut off Gears Vis Effect" |
| **EQ** (3!) | `showeq()` open (js:126-142) | – | – | – | ✓ | – | – | ✓ | EQ ◀▶ (+ ⇄ ⟲ if they were showing) | unchanged |

¹ `returnLittleButtons()` (js:154-161) shows vis ◀▶, shuffle, repeat and hides EQ ◀▶; `shutOffLittleButtons()` (js:147-152) hides vis ◀▶, shuffle, repeat (not the EQ ones).

Transitions:
- **✲ button** (`infobutton`, wms:24) → `toggleStarfish()` (js:163-199): `starStatus++`, then case 1 → small vis, 2 → big vis, 3 → `gearStatusOn()`, 4 → `gearStatusOff()` (which resets `starStatus = 0`). So it cycles Info → Small vis → Big vis → Gears → Info.
- **III button** (`eqbutton`, wms:26) → `showeq()` (js:117-145): toggles the EQ panel. Opening sets `starStatus = 3`, so the next ✲ click goes to case 4 = Info. Closing calls `returnLittleButtons()`, shows emonee + progress, sets `starStatus = 0`, and leaves whatever else was hidden hidden (gears / vis stay off).
- **Play state** → `onPlayStateChange()` (js:12-19), on load (wms:8) and on every `PlayState` / `OpenState` change (wms:9): for audio, `noshowVideo()` → `gearStatusOn()` + `starStatus = 3`; then, if Stop isn't available (stopped / nothing loaded), `noshowGears()` → `gearStatusOff()`. Net effect: **any play-state change while media is playing or paused throws the screen back to Gears**, closing the EQ or a visualization; stopping returns it to Info. For video, `openVidWindow()` opens `videoUnit` and calls `gearStatusOff()`.
- The EQ button's tooltip is only ever set by `showeq()` ("Hide Equalizer Settings" / "Show Equalizer Settings"), so it has **no tooltip until first clicked**, and keeps saying "Hide…" when a play-state change or the ✲ button closed the panel behind its back. The ✲ button has no tooltip in the .wms either; the load-time `onPlayStateChange()` gives it one.

### 3.2 InfoMode pages (`contentunit`)

All pages are 261×153 subviews of `textholder` (94,27, **under** `contentbody.png`, seen through its oval):

| Page | z | Shown by | Buttons |
|---|---|---|---|
| `maintext` (wms:345, initial) | 1 | ▲ on links / text1 / credits, ▼ on text4 | Information (62,62) → text1; Links (75,80) → mainlinks; Contact (98,99) → mailto |
| `mainlinks` (wms:356) | 1 | Links | ▲ (98,1) → maintext; Home Page, E-monee, E-monee Plaza, College by College |
| `text1` (wms:369) | 1 | Information, ▲ on text2 | ▲ → maintext; ▼ (98,137) → text2 |
| `text2` (wms:377) | 2 | ▼ on text1, ▲ on text3 | ▲ → text1; ▼ → text3 |
| `text3` (wms:385) | 3 | ▼ on text2, ▲ on text4 | ▲ → text2; ▼ → text4 |
| `text4` (wms:392) | 4 | ▼ on text3 | ▲ → text3; ▼ → **maintext** (wraps) |
| `mode3` credits (wms:335) | 1 | the "Credits" switch (`aboutmode`, 176,198 of the body) | ▲ → maintext; The Skins Factory (63,21); info@theskinsfactory.com (40,111) |

Every handler just flips `visible` flags; nothing else tracks the page. Text pages: text1-3 "E-moneeNtertainment is the first totally licensed online musical downloading website…", text4 "E-moneeNtertainment, your #1 online music solution!".

### 3.3 Video window (not ported; audio only)
`videoUnit`: 9-slice frame around a `wmpVideo`; click the video to cycle zoom 50 → 100 → 200 % (`ZoomVideo`, js:51-72); `SnapToVideo` (js:74-94) sizes the window to the video; a settings drawer (`viddrawer.png`, brightness / contrast / hue / saturation, Reset) slides 500 ms with `moveTo` (`showsettings`, js:104-114); the × closes the window and **stops playback**.

---

## 4. Intro / animations

GIF delays are authored in centiseconds; the importer stores 0/1 cs frames as 100 ms. WMP shows a frame for its delay rounded up to its 1/64 s tick, at least 3 ticks (1 cs ≈ 47 ms, 7 cs ≈ 78 ms, 10 cs ≈ 109 ms, 20 cs ≈ 203 ms).

| Animation | Frames | Authored | WMP | Notes |
|---|---|---|---|---|
| `eanim2.gif` (screen intro) | 13, once | 20 + 12 × 7 cs | ≈1.14 s | "E-ntertainment!" zooms in from the left and settles; last frame = the logo on blue |
| `eanim4.gif` (gears) | 21, loop | 21 × 7 cs | 1.64 s cycle | gears and circuit lines fade in and out behind the logo |
| `e_link_rotate.gif` | 17, loop | 17 × 10 cs | 1.86 s cycle | the E logo spins (playlist / video wings, InfoMode badge) |
| Button `*_i` / `*_h` / `*_d` (✲ III ☰ E, transport, vis ◀▶, ⇄ ⟲) | 5-11, once | mostly 1 cs | ≈47 ms/frame | see below |
| Window buttons, text arrows, Credits switch | 2-8, once | 7 cs (min_h 10 cs) | ≈78 ms/frame | |

**Load intro**: every button's normal image is a one-shot GIF that *fades out* (✲ III ☰: blue ring → dark; E badge: gold → grey; transport arrows: light → dark; vis ◀▶: arrow appears). So on load the whole unit "powers down" its lights in about a third of a second while the screen plays `eanim2.gif`. With nothing loaded the screen is in Info mode, so the emonee banner sits over the settling logo; the intro is fully visible only around it.

**Hover / press**: hover images run the fade backwards (lights come up), and leaving re-plays the normal image (lights fade). Press images (`*_d`, 5 frames) darken the button. The transport pad uses the same GIF (`*_d`) as its normal and pressed image, so pressing a transport wedge replays the fade-out.

No outro, no sounds.

---

## 5. Sounds

None. The archive has no WAVs and the script never calls `theme.playSound`.

---

## 6. Controls map

### unit1 (main view)
| Control | Pos / size | Images | Action |
|---|---|---|---|
| `min` | 101,15 · 17×17 | `min_n` / `min_h.gif` / `min_d.gif` | Minimize |
| `fullmode` | 128,25 · 18×18 | `fullmode_n` / `_h` / `_d` | "Return to Full Mode" |
| `close` | 153,45 · 15×15 | `close_n` / `_h` / `_d` | Close |
| `infobutton` ✲ | 244,203 · 33×33 | `info_i/h/d.gif` | `toggleStarfish()` (§3.1) |
| `eqbutton` III | 284,222 · 29×29 | `eq_i/h/d.gif` | `showeq()` |
| `plbutton` ☰ | 323,233 · 22×22 | `pl_i/h/d.gif` | open playlist, "Show Playlist" |
| `elink` E badge | 175,274 · 38×38 | `e_link_i/h/d.gif`, cursor hand | open InfoMode, "E-moneeNtertainment Info" |
| volume customSlider | 209,123 · 53×85 (subview z −3 behind the body) | `volstrip.png` 13 frames, `volmap.gif` | 0-100, `player.settings.volume = value` (no unmute), "Volume", cursor hand |
| `open` | 51,58 · 65×29 | `open_d/h.gif` | `player.URL = theme.openDialog('FILE_OPEN','FILES_ALL')`, "Open Files" |
| `prevbutton` | 34,100 · 24×15 | `prev_d/h.gif` | previous |
| `playbutton` / `pausebutton` | 69,93 · 32×30 | `play_d/h.gif` / `pause_d/h.gif` | play / pause; pause `visible=wmpenabled:player.controls.pause` covers play |
| `nextbutton` | 105,76 · 30×64 | `next_d/h.gif` | next (drawn over the stop wedge's corner) |
| `stopbutton` | 51,129 · 65×29 | `stop_d/h.gif` | stop |
| `time` text | 365,105 · 50 | 7 pt bold #95c8fb, centred | `currentPositionString` |
| `metadata` text | 322,211 · 135×17 | Verdana 7 bold #95c8fb, centred | `currentMedia.name`; scrolls (85 ms / 1 px) only when wider than the box (`textwidth_onchange`, wms:53) |
| `progress` progressbar | 323,121 · 130×8, borderSize 10 | thumb `progress1.png`, hover `progress2.png`, no fill | max = duration; **mouse-up** seeks; "Seek" |
| vis ◀ ▶ | §3.1 | `vis_next/prev_i/h/d.gif` | `vis.next(); visBig.next()` / `visBig.previous(); vis.previous()` |
| ⇄ shuffle | 287,180 | `random_off.gif`, hover/down `random_on.gif`, sticky | "Enable Shuffle" / "Disable Shuffle" |
| ⟲ repeat | 285,133 | `repeat_off.gif`, hover/down `repeat_on.gif`, sticky | "Enable Repeat" / "Disable Repeat" |
| EQ ◀ ▶ | 478,169 / 478,133 | vis arrow art | previous / next preset ("Previous EQ Preset" / "Next EQ Preset") |
| EQ bands `eq1..eq10` | 336+11n,142 · 8×59 | thumb `thumb.png`, down `thumb2.png`, foreground `eqslider_hover.png` revealed from the bottom (`slide=false`), borderSize 4 | −14..14, "Equaliser Adjustment" |
| `eqpreset` text | 361,123 · 50 | 8 pt bold #95c8fb, centred | `eq.currentPresetTitle` |
| `vis` / `visBig` effects | §3.1 | windowless | **`onClick="gotobig()"` / `"gotogears()"`: functions that don't exist** (§8.3) |

### playlist (9-slice, W×H; default 364×323)
`top_left_pl` (0,0), `top_pl` (37,0), `top_stretch_pl` (312,0, tiled to W−49), `top2_pl` (W−49,0), `top_right_pl` (W−7,0), `left2_pl` (0,11), `left_stretch_pl` (0,41, tiled to H−280), `left_pl` (0,H−280) with the × "Close Playlist" at (16,113), `bottom_left` (0,H−101), `right2_pl` (W−7,11), `right_stretch` (W−7,31), `right_pl` (W−7,H−280), `bottom_right` (W−7,H−101), `bottom_pl` (37,H−101) with `e_link_rotate.gif` at (10,29), `bottom_stretch` (312,H−101, tiled to W−35), `bottom2_pl` (W−35,H−101). The playlist control fills 37,11 · W−44×H−112 (bg #333333). **Resizing is from the top-right corner**: `top2_pl`, `top_right_pl` and `right2_pl` are also buttons whose `onmousedown` is `view.size('topright')`, each with the custom cursor **`sizetopright.cur`** and the tooltip "Resize Screen - Top Right".

### contentunit
`contentbody.png` (z4) with: `e_link_rotate.gif` (47,24); E badge (46,214) → www.e-moneentertainment.com "E-moneeNtertainment Website"; × (113,16) "Close InfoMode" (`infomode_close_d/h/dd`); **Credits** switch (176,198, `aboutmode_d/h.gif`, 32×19). Pages §3.2. Links: e-moneentertainment.com, e-monee.com, e-moneeplaza.com, collegebycollege.com, theskinsfactory.com, `mailto:Entertainment@multicredit.com?subject=E-moneeNtertainment Skin`, `mailto:info@theskinsfactory.com?subject=SkinsFactory Info`.

---

## 7. Media features

- Transport (with stock `wmpenabled` bindings), open file, volume arc, seek bar (thumb only), shuffle / repeat, scrolling title, elapsed time.
- 10-band EQ with presets (no reset, balance or SRS).
- Two visualizations (small and big) that share the vis ◀ ▶ buttons; both bind `currentEffectType="jscript:mediacenter.effectType();"`, which calls a string property as a function (an error, so WMP's defaults apply).
- Playlist with drop-down, columns Artist / Album / Name / Time, item editing and column sorting.
- Video window (§3.3).

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **A whole other skin rides along**: `_tmp.html` (30 KB, 1280 lines, dated 2001-08-31) is not HTML but the complete `.wms` of **"Portals"**, a TSF skin by **Ilmari Heikkinen** for *The Pedestal Magazine* ("©2001 WEBPRO International & The Pedestal Magazine.com"): a 550×400 player mode (`mode1`, `Portals.js`, playlist / EQ / video extension screen, a `toggleRipple()` effect) and a 359×465 "Info Mode" (`mode2`, `Portals2.js`) with a menu of About / Content / Contact / Links / Submissions, poetry, an excerpt from an "Interview with Stan Rice" and a featured artist, plus 16 link hotspots. None of its images or scripts are in the archive, so WMP never loads it: it is a leftover from the author's workspace (TSF used it as a template file).
2. **The starfish cycle**: the ✲ button (left of the three round buttons under the screen) cycles Info → small visualization → big visualization → gears → Info, with a tooltip that always names the next step (§3.1).
3. **Dead click handlers**: the small visualization's `onClick="gotobig()"` and the big one's `onClick="gotogears()"` (wms:78, 83) call functions that are not in `unit.js`. The intent is plain (click the small vis to enlarge it, click the big vis to go to the gears), but in WMP the click raises a script error and nothing happens. It also explains the tooltip "Show Gears Vis Effect" for the big-vis step.
4. **Play-state reset**: any play-state change while media is playing or paused (play, pause, next track, buffering) throws the screen back to the gears animation and closes the EQ or visualization the user had open; stopping drops back to Info (§3.1).
5. **EQ steals the starfish**: opening the EQ sets `starStatus = 3`, so the next ✲ click lands on case 4 (Info) and closes the EQ instead of advancing the cycle. Opening the EQ from big vis or gears leaves shuffle / repeat hidden until the EQ closes.
6. **Tooltip-less buttons**: the III (EQ) button has no tooltip until its first click, then says "Hide Equalizer Settings" / "Show Equalizer Settings" but isn't updated when something else closes the EQ. The text-page arrows and the unnamed buttons in InfoMode have `upToolTip=""` (no tooltip).
7. **Hidden credits page**: in InfoMode, the small ▸▸ switch under the screen (176,198, tooltip "Credits") swaps the page for "THE SKINS FACTORY / created by: Alfonso Roman & Jeff Schader / special thanks to Gootchtek / info@theskinsfactory.com", with links to theskinsfactory.com and a mailto.
8. **Stacking pages**: the Credits switch only hides `maintext` and shows `mode3` (wms:332); it does not hide the link or text pages. Pressed from Links or a text page, the credits open *underneath* the current page (text2-4 have higher z, `mainlinks` / `text1` come later in the file), so nothing seems to happen; the credits stay visible behind every page until ▲ is pressed on them. Use it from the main menu to see it.
9. **Text pages wrap**: ▼ on the fourth Information page returns to the menu (wms:396-397).
10. **Contact mailto** goes to `Entertainment@multicredit.com` (not an e-monee address), subject "E-moneeNtertainment Skin".
11. **Power-down on load**: every button's normal image is a one-shot fade that dims its light, and hovering re-lights it (§4).
12. **Top-right resizing** with a custom 1996 `sizetopright.cur` cursor on three grips of the playlist and video frames (§6).
13. **Video quirks** (not reachable with audio): clicking the video cycles 50 / 100 / 200 % zoom; `SnapToVideo` writes `vidinfo.value`, an element that doesn't exist; `OnCloseVideo` calls `video.close()` on an id that doesn't exist; the video window's × also stops playback.
14. **Unreferenced images** (none are built at run time; the script never assigns an image):
    - `eanim4_back.gif`: a single 231×125 still of the gears screen (logo, gears, circuit lines). Probably the background meant to sit under the gears loop, or a gears still for paused playback.
    - `next_da.gif`, `next_dd.gif`, `open_dd.gif`, `stop_dd.gif`: 5-frame "pressed" animations that sink the wedge into a darker blue. The other transport wedges never got one and the .wms uses each wedge's normal fade (`*_d.gif`) as its down image, so they were cut. (`infomode_close_dd.gif`, the same idea for InfoMode's ×, *is* used.)
    - `pl1.png` … `pl4.png`: four 140×22 glassy blue panels whose highlight shifts from one to the next, the size of a single text line in the screen; likely a cut in-screen playlist strip or an animated title backdrop.
15. **Typos that change nothing**: `scrolingDelay` / `scrollingAmmount` on the time and EQ-preset texts (wms:49, 88; neither scrolls), `verticalAlignment="top="` on the top stretch pieces (wms:139, 249), a duplicate `min` / `max` on the saturation slider (wms:195-196). The title's `scrollingDelay="2"` is below WMP's 30 ms minimum, so it falls back to 85 ms.

---

## 9. Runtime requirements

- Nested subview z-order: the transport pad, volume arc and screen sit at negative z *behind* `mainbody.png` and show through its magenta holes; `timeback` (z 10) draws *over* the body. The screen's children are clipped to the `screenbodymain.png` shape (windowless effects masked by the art behind them).
- Animated GIF buttons that restart on every state change; one-shot GIFs that hold their last frame.
- Sticky buttons bound to `getMode('shuffle' | 'loop')`; predefined transport buttons with `wmpenabled` bindings and `visible="wmpenabled:…"`.
- `slider` / `progressbar` with `thumbHoverImage`, `thumbDownImage`, `foregroundImage` + `slide="false"`.
- `customSlider` with a position map.
- `view.size('topright')` resizing, a `.cur` cursor, `backgroundTiled` stretch slices with `horizontalAlignment` / `verticalAlignment`.
- `player.launchURL`, `theme.openDialog`, `theme.openview`, `eq.*`, `mediacenter.*`, `vidset.*`.
- Fonts: Verdana 7 bold, default (Tahoma) 7-8 bold.

---

## 10. Web-port notes

1. No sounds, so nothing needs to wait for the first click; the screen intro and the buttons' fade-outs can run on load.
2. Re-time the GIFs to WMP's tick (the importer's 100 ms frames are 1 cs here, except `e_link_rotate.gif` and `min_h.gif`, which are 10 cs).
3. Render the screen group under the body and clip it to `screenbodymain.png`'s region, so the rectangular big visualization doesn't spill past the window outline at the screen's right end.
4. Port `toggleStarfish` / `showeq` / `gearStatusOn/Off` / `onPlayStateChange` literally (a `starStatus` ref plus a visibility record), and run `onPlayStateChange` whenever the play state or "Stop available" changes.
5. `gotobig()` / `gotogears()`: restore the evident intent (the next starfish step) rather than reproduce the script error, and say so.
6. Model the InfoMode pages as independent visibility flags with their original z and document order, which reproduces the stacking quirk for free; closing the view resets them (WMP rebuilt a view on every open).
7. Playlist resizing from the top-right: the kit's windows resize from the bottom-right, so grow the window and lift its content by the same amount.
8. Leave out the video window. "Open Files" opens the library (playlist window).
9. Dead links (e-moneentertainment.com, e-monee.com, e-moneeplaza.com, collegebycollege.com, theskinsfactory.com) → `https://web.archive.org/web/2001/<url>`.

---

## Port notes

Ported 2026-12-01 to `components/skins/the-unit/` (`index.tsx`, `main-view.tsx`, `playlist-view.tsx`, `info-view.tsx`, `art.ts`, `extras.tsx`). Preview composed from the Info-mode screen: `public/previews/the-unit.png`.

Album window: the playlist's chrome frame (`playlist-view.tsx` `PlFrame`, pulled out of `PlaylistView`: slices, × on the wing with the spinning E, top-right resize grips) in `AlbumView`, 364×323 (the frame's minimum) left of the main window (where the InfoMode window, closed by default, also opens; on desks too narrow for it, the window clamps onto the main window), opened by default and by clicking the scrolling title (whenever the screen state shows it); the cover click flips between info and art (the frame has no spare buttons).

**Ported**
- Main window (530×347) with every control and image state: the transport pad (play / pause swap, stop / prev / next enabled like the stock `wmpenabled` bindings), the 13-frame volume arc, the seek bar (thumb only, seeks on release, ±10 s with the arrow keys), shuffle / repeat stickies, scrolling title, elapsed time, window buttons (minimize, Return to Full Mode = skin chooser, close).
- The screen state machine: `onPlayStateChange`, `toggleStarfish`, `showeq`, `gearStatusOn/Off` and the little-button helpers statement for statement (a `starStatus` / `showeqisOpen` ref plus a visibility record), including both rewritten tooltips. `onPlayStateChange` runs on mount and on every play-state change.
- Layering as in WMP: pad, volume and screen under `mainbody.png`, `timeback` over it; the screen group is clipped to `screenbodymain.png`'s shape. The intro (`eanim2.gif`) plays once on load; the gears loop restarts from the logo frame each time it is shown.
- All GIFs re-timed to WMP's 1/64 s tick (`wmpTimed`): the 1 cs button fades run at ≈47 ms a frame, so the load-time "power down" of the button lights and the hover re-light take about a third of a second, as in WMP.
- Small (142×75) and big (231×124) visualizations, vis ◀ ▶ (one shared preset, as both effects advanced together), EQ panel with ten bands (foreground revealed from the bottom, pressed thumb), preset ◀ ▶ and preset title.
- Playlist window (library) on its 17-slice frame with the spinning E, close button, and **top-right resizing** with the skin's `sizetopright.cur` cursor on the three grips.
- InfoMode window with all seven pages, every link, the wrap-around on the last text page, the hidden Credits page and the page-stacking quirk. Closing the window resets it to the menu (WMP rebuilt views on open).

**Easter eggs implemented (how to trigger)**
1. Starfish cycle: the left of the three round buttons under the screen (✲). Tooltips name the next step.
2. Play-state reset: start playback with a visualization or the EQ showing: the screen jumps to the gears; Stop returns to the Info screen.
3. EQ steals the starfish: open the EQ (middle round button), then press ✲: the EQ closes to the Info screen. The EQ button has no tooltip until its first click.
4. Click the small visualization to enlarge it, and the big one to go to the gears (restored, see Deviations).
5. Credits: E badge (bottom knob) → InfoMode → the tiny ▸▸ switch under its screen. Press it from Links or a text page and it opens *behind* that page.
6. ▼ on the fourth Information page wraps to the menu.
7. Spinning E logo and custom resize cursor on the playlist.
8. The `_tmp.html` "Portals" leftover and the unused art are documented in §8 (nothing to run).

**Deviations**
- `gotobig()` / `gotogears()` don't exist in `unit.js`; clicking the visualizations raised a script error in WMP. The port gives the clicks their evident intent (the next starfish step).
- Video window (and its zoom / settings drawer) left out; "Open Files" opens the playlist (library).
- The playlist starts closed, as in the original (unlike the 2003+ TSF ports, where it starts open); its and InfoMode's open state are remembered (`plViewer`, `infoViewer`), which the original didn't do. Window placement is mine.
- Top-right resizing keeps the window's box anchored at its top-left and lifts the content by the height gained (SkinWindow can't move itself), so the frame looks right but the window's hit box and its "fit to desk" scaling use the un-lifted position.
- The visualizations draw on black (WMP's default); playlist column "Name" shows as "Title", and the album drop-down / Length column come from the kit's `PlaylistControl`.
- The time readout uses the kit's Tahoma fallback for the .wms's default font; the metadata shows the song title (`currentMedia.name`).

**Kit gaps worked around locally** (`extras.tsx`): `wmpTimed` (GIF frame re-timing for a whole manifest), `WmpSlider` (slider / progressbar with a revealed foreground, thumbHover and thumbDown), `useTopRightResize` (view.size('topright')), `openLink` (archive / mailto).

**Not verified**: the exact appearance of `eanim2.gif` under the banner at load (it plays before most users look); the custom `.cur` cursor in browsers other than Chromium; sound-free, so nothing by ear; the archived sites' content.

### Kit migration

`extras.tsx` is gone; everything it held now comes from the kit with the same behaviour:
- `wmpTimed(images, tenCs)` → `components/wmp/gif-timing` `wmpTimedImages` (same 1/64 s tick rule; `e_link_rotate.gif` and `min_h.gif` still count as 10 cs).
- `WmpSlider` → `components/wmp/sliders` `WmpSlider` with `thumbSize="base" slide={false}` (EQ bands: foreground revealed from the bottom, `thumb2.png` while dragging; seek: `progress2.png` on hover, ±10 s keys). Only difference: a slider disabled mid-drag now shows the plain thumb instead of the down thumb until release.
- `useTopRightResize` → `components/wmp/window`; `openLink` → `components/wmp/links`.
- The volume arc was already the kit `CustomSlider`. Frostbite and TDK MixMaster, which imported `StripSlider` / `wmpTimed` / `openLink` from here, import the kit versions directly, so no re-exports were needed.
- Kept local: the playlist's top-right grips (a `view.size('topright')` grip, not the kit's bottom-right `ResizeGrip`).
