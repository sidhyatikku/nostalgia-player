# Secura — "DBS MediaPlayer" WMP skin (Henrik Löwenadler, TheSkinsFactory, for E-monee.com, 2001)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/secura/source/` (`e-monee.wms`, 613 lines; `e-monee.js`, 509 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising. `docs/skin-history.md` has no entry for this skin.

Assets: 106 images (21 animated GIFs), 7 hit maps, 1 slider map, no sounds (`public/skins/secura/`, manifest `components/skins/secura/assets.gen.ts`). No `preview.png` in the archive.

A WMP 7-era promotional skin made by TheSkinsFactory (credits: Henrik Löwenadler & Jeff Schader) for **E-monee.com**, a 1999-2001 online payments start-up ("the safe simple solution for sending and receiving money over the Internet"). The theme id is **"DBS MediaPlayer"**; the archive is called Secura. File dates 2001-06-20 … 09-19. One round 420×420 window built like a safe-deposit dial: an outer ring of four pale-blue pads, a silver tick-marked bezel, an inner ring of transport keys around a tiny square LCD. No sound, no preferences, no hotkeys.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme id>` | `DBS MediaPlayer` (wms:1), no title |
| author | `Henrik Löwenadler of www.TheSkinsFactory.com` |
| copyright | `Copyright © 1999-2001 E-monee.com Inc All Rights Reserved.` |
| `authorVersion` | `1.0` |
| scripts | `e-monee.js` + `res://wmploc.dll/RT_TEXT/#132` (WMP's state constants, for `osMediaOpen`) |

**Main window: 420 × 420** (`MainPlayer`, the only view). Everything is in one subview (`bodymask.gif` background, z8) except the hidden-timer squares.

---

## 2. Look

- **Body** (`body.jpg`, clipped to the `bodymask.gif` disc): a silver dial with four pale-blue (#A1CBFF-ish) quarter pads, a tick-marked bezel with two side knobs (left 47,196 / right 339,196), a top tab with ‒ ⧉ × (`fullminclose.gif`, 180,20), a bottom handle with the E-monee "€" logo (`e-button.gif`, 176,363).
- **Inner ring**: ▶/⏸ (188,92), ⏭ (284,186), ■ (188,283), ⏮ (94,186), and two arcs of three keys: top-left (`cont1`, 92,94) ✲ visualization / shuffle / loop; bottom-right (`cont2`, 235,231) EQ / open / playlist. Hover art is a short glow-up animation (3-5 frames, 0 cs: ~0.15-0.25 s in WMP), down art is darker.
- **Centre LCD** (`Displaybg.gif` 105×105 at 157,154): "VOLUME" bar, time, a "READY" / "STOPPED" line or the scrolling title, an "E-monee" plate (link), "PROGRESS" bar. Ink `#235A72` on `#A1CBFF`.
- **Over the centre**: a 185×185 **"key"**: the E-monee € logo inside a segmented ring that spins (`keyanim.gif`, 8 × 100 ms loop), or a still (`keyanimfreeze.gif`), both clipped to `keymask.gif`; the visualization uses the same disc (`vismask.gif`).
- **Panels** in the LCD square: EQUALIZER (`eqbg.gif`), PLAYLIST (`Playlistbg.gif`); a "BACK TO MAIN" strip under the LCD (`backtomain.gif`, 173,262).
- **Info / credits** discs (250×250 at 84,81, `infobg.gif` / `creditsbg.gif`).

---

## 3. States & modes

Script globals (js:1-7): `keyopen = true`, `visopen`, `mainopen`, `playlistopen`, `eqopen`, `vidIsPlaying`.

Bindings that keep re-asserting themselves on player state changes:

| Element | Binding | Effect |
|---|---|---|
| `visual` subview (wms:409-450, z22: effects + key) | `visible = wmpenabled:pause` | shown while playing |
| `keysub` (wms:426) | `visible = wmpenabled:pause` | the key, while playing |
| `keyfreeze` (wms:431) | `visible = wmpenabled:play` | the still key, when play is available |
| `pausebutton` | `visible = wmpenabled:pause` | over ▶ |
| `stopped` (LCD) | `visible = wmpenabled:play` | "STOPPED" over "READY" |
| `metadata` (LCD) | `visible = wmpenabled:stop` | scrolling title over both |

So while playing the spinning key **covers the LCD**; when stopped or paused the LCD shows. The script fights the bindings:

- `onPlayStateChange()` (js:50-71, the only player handler): `endVideo()` (restores the controls, re-enables the LCD, clears `eqopen`/`playlistopen`, `detplay()`), `visual.visible = true`, hides the playlist, EQ and "back to main" strip, then calls **`updateMetadata()`, which doesn't exist** (only `UpdateMetadata` with a capital U, js:416, which would throw on its own missing `artist` text): the handler dies there, so the "disable the LCD" lines below never run.
- **The visualization button cycles three states** (`showvis`, js:173-267; tooltip via `detplay`, js:345-360):

| State | Shows | Tooltip next |
|---|---|---|
| `keyopen` (start) | the key (while playing) or the LCD | "Show Visualization" |
| `visopen` | the visualization (`effects`, Ambience, clipped to the centre disc); key hidden; LCD disabled | "Show Main Display" |
| `mainopen` | the LCD, enabled; visual and key hidden | "Show Key Animation" |
| back to `keyopen` | `visual` + `key` + `keysub` shown, LCD disabled | "Show Visualization" |

- **EQ / Playlist** (`showeq` js:271-303, `playlist` js:138-170): toggles; opening shows the panel over the LCD, the "BACK TO MAIN" strip, hides `visual` / `key` / `keysub`, disables the LCD, and hides the E-monee intro animation (`eanim`); closing (same key, or BACK TO MAIN) runs `wipem()`.
- `wipem()` (js:362-401): controls back, LCD enabled, flags cleared, panels, `visual`, **`key`**, `keysub`, info and credits hidden.
- **Info** (`showinfo`, js:305-343, the bottom € handle): the info disc over the centre; hides the inner keys; About (4 pages) / Links / Contact (2 pages) tabs; BACK TO MAIN → `wipem()`.
- **Credits** (`showcredits`, js:496-510): the two hidden knob buttons; shows the credits disc (but leaves the inner key arcs alone).
- **Video** (`startVideo` / `endVideo`): video media swaps the face for a video panel (`video` subview, its own seek/volume/transport, "BACK TO MAIN VIDEO"); audio always runs `endVideo()`.

---

## 4. Intro / animations

`Init()` (js:9-19, view `onLoad`) starts two **hidden timers**: two 20×20 black subviews `drawer` / `drawerb` (wms:65-75, no zIndex, so they sit behind their parent's picture and are never seen):

| Time | Event |
|---|---|
| 0 | `drawer.moveTo(325,325,6000)`; the outer pads start dark blue (`antiglow.gif`, clipped to `glowmask.gif`: frame 0 160 cs, 8 × 20 cs, plays once ≈3.2 s, last frame matches the body); the centre is the closed **E-monee ball** (`shutteranim.gif`, 250×250 at 84,81, z100); the LCD shows the **E-monee coin flip** (`eanim`: `Displaybg2.gif` + `e-anim.gif`, 13 frames, 1.2 s, played 6 times) |
| 4.0 s | the ball's three segments rotate apart (`shutteranim.gif`: 400 cs hold, 4 × 0 cs, 20 cs ≈ 4.4 s total) revealing a washed-out face |
| 6.0 s | `onendmove` → `sudda()` (js:128-132): `shutter.visible = false` (the real face), `drawerb.moveTo(305,305,3000)` |
| 9.0 s | `sudda2()` (js:133-136): `eanim.visible = false` (the LCD) |

Other animations: the key spins (800 ms loop); "READY" blinks (`ready.gif`, 6 frames, one held 500 ms, loop); the reset key's hover pulses (`resetho.gif`, loop); every other hover/down GIF plays once. `shuttermask.gif` (the shutter subview's background and its button's clipping image) is itself a 2-frame GIF: a black disc for 3 s, then empty.

---

## 5. Sounds

None.

---

## 6. Controls map

| Control | Pos / size | Art | Action |
|---|---|---|---|
| ‒ ⧉ × | 180,20 · 57×15 | `fullminclose*.gif` (map 57×45, top 15 rows used) | #00FFFF Minimize, #00FF00 Return to Full Mode, #FF0000 Close |
| ▶ (`playbutton`) | 188,92 · 43×39 | `play*.gif` | predefined play |
| ⏸ (`pausebutton`) | 188,92, z20 | `pause*.gif` | predefined pause; visible while playing |
| ⏭ / ⏮ / ■ | 284,186 / 94,186 / 188,283 | `next*`, `prev*`, `stop*` | predefined |
| `cont1` arc | 92,94 · 90×90 | `cont1*.gif`, `cont1map.gif` | #00FF00 visualization cycle (`showvis`); #0000FF shuffle (sticky, "Shuffle" / "Turn off Shuffle"); #FF0000 loop (sticky, "Loop" / "Turn off loop") |
| `cont2` arc | 235,231 · 90×90 | `cont2*.gif`, `cont2map.gif` (90×270, top 90 used) | #FF0000 "Equalizer" (`showeq`); #0000FF "Open" (`player.URL = theme.openDialog(...)`); #00FF00 "Playlist" (`playlist()`) |
| credits knobs | 47,196 and 339,196 · 32×20 | `trans.gif`, hover `creditbutton.gif` / `creditbutton2.gif` | "Credits" → `showcredits()` |
| € handle | 176,363 · 65×36, z450 | `e-button*.gif` | "E-monee Information" → `showinfo()` |
| BACK TO MAIN | 173,262 · 73×7 | `backtomain.gif` | `wipem()`; shown with the EQ / playlist |

**LCD** (`display`, 157,154; children relative): time 35,24 (35 wide, Verdana 8 bold #235A72, centred, `currentPositionString`); "READY" (`ready.gif`) and "STOPPED" (`stopped.gif`) at 28,48; title 4,47 (97×11, 7 pt bold #235A72 on #A1CBFF, scrolls when wider); E-monee plate 24,68 (`E-monee.gif` / hover, "Visit Homepage" → www.e-monee.com); **volume** bar 8,11 and **seek** bar 8,89 (89×5, `bar.gif` 23 frames / `barhover.gif`, `barpos.gif`; tooltips "Volume" / "Seek"; seek on drag end).

**EQ panel** (`eqsub`, 157,154, `eqbg.gif`): ten sliders at 3+10n,12 (9×67, thumb `eqknob.gif` / down `eqknobdn.gif`, borderSize 4, −14..14, all tooltips "Equaliser Adjustment"); ◀ preset 3,81 and ▶ 82,81 (20×13, fire on **mouse down**); preset name 23,81 (60, 7 pt bold #4C6F7F); reset 46,95 (13×10, "Reset graphic equalizer controls").

**Playlist panel** (`playlistsub`, 157,154, `Playlistbg.gif`): `PlaylistFrame` 4,12 · 97×90, bg #A1CBFF, fg #789BAB, playing #456878 on #95B9E5, disabled #91B2C2, no column headers, columns Name / Time, drop-down shown.

**Info disc** (84,81): tabs ABOUT US (50,51), LINKS (102,51), CONTACT US (139,51); BACK TO MAIN (81,204, `infoback*.gif`). Pages (z423): About 1-4 (`info1..4.gif` at 45,69 with ▲ 188,62 / ▼ 188,183 arrows); Links (`infolinks*.gif` + map: #000000 Homepage → www.e-monee.com, #FFFFFF "Help and FAQ's" → /pagehelp.htm, #FF0000 New Account → https://secure.e-monee.com/e-monee/forms/signup.htm, #00FF00 Access Account → http://secure2.e-monee.com/e-monee/members.php3, #0000FF News → /pagenews.htm, #FFFF00 **College By College** → www.collegebycollege.com/indexIE.html); Contact 1 (`mailto:info@e-monee.net`, `mailto:support@e-monee.net`, ▼), Contact 2 (`mailto:customerservice@e-monee.net`, ▲). Each page repeats its own tab as a dead picture over the real one.

**Credits disc** (84,81, `creditsbg.gif`): "THE SKINS FACTORY — Created by Henrik Löwenadler & Jeff Schader — For more info: info@theskinsfactory.com"; hidden hotspots: the logo strip (49,58 · 150×16, hover `theskinsho.gif`) → www.theskinsfactory.com, the e-mail (58,162 · 132×13, hover `infomailho.gif`) → `mailto:info@theskinsfactory.com`; BACK TO MAIN (81,204).

**Visualization** (`visEffects`, 0,0 · 420×420, windowless, clipped to `vismask.gif` = the 178-px centre disc): starts on **Ambience**; **click it for the next preset**, double-click for WMP's visualization settings.

---

## 7. Media features

Play/pause/stop/prev/next, seek, volume, shuffle, loop, a 10-band EQ with presets and reset, a tiny playlist with drop-down, visualization, file open, video panel. Title = `currentMedia.name` only. No balance, SRS, crossfade.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Safe-deposit power-up** (§4): dark pads light up (~3 s), the E-monee ball splits open (~4.4 s), the real face appears at 6 s, and the LCD's spinning € coin gives way at 9 s. The timing comes from two invisible 20-px squares sliding behind the body (`drawer` / `drawerb.moveTo`), the skin's only clock.
2. **Hidden credits**: the two side knobs of the bezel (47,196 and 339,196) are invisible buttons that light up on hover ("Credits") and open the TheSkinsFactory credits disc, whose logo and e-mail are themselves hidden hover links. The credits leave the two key arcs (vis/shuffle/loop, EQ/open/playlist) peeking out and working around the disc.
3. **The € handle** opens a whole E-monee brochure: four "About us" pages of marketing copy, six links (including **College By College**, an E-monee partner site) and three support e-mail addresses.
4. **The spinning key covers the LCD while playing**; stop or pause to see the display, or press ✲ twice ("Show Main Display").
5. **Three-way ✲ cycle**: key → visualization → display → key. The visualization starts on Ambience and changes preset when **clicked**.
6. **Panels slam shut on play**: any play-state change (double-clicking a track in the playlist, pressing pause, a track ending) runs `onPlayStateChange`, which hides the playlist / EQ panel and the BACK strip and brings the key / LCD back. Picking a song from the skin's own playlist therefore closes the playlist.
7. **The key goes missing**: opening the EQ or playlist (or BACK TO MAIN) sets `key.visible = false`, and only the ✲ cycle sets it back; until then playback shows the LCD instead of the key. Conversely, after one full ✲ cycle the **spinning key stays up even when stopped**, because the cycle's first step hid the frozen key (`keyfreeze.visible = false`) and only its binding brings it back. The frozen key (`keyanimfreeze.gif`) appears only in a narrow case: be on "Show Key Animation" (the display), stop playback, then press ✲.
8. **Opening the EQ or playlist during the first 9 s** kills the coin-flip intro early (`eanim.visible = false`); BACK TO MAIN doesn't bring it back.
9. **Dead 16 kHz slider**: band 10 is bound to `eq.gainLeve110` (typo, digit "1" for the letter "l"): it neither shows nor sets the 16 kHz gain (wms:363).
10. **EQ preset arrows fire on mouse-down**, not click.
11. **Open cancelled = media cleared**: "Open" assigns the dialog's result straight to `player.URL`; cancelling assigns "" (unverified).
12. **The missing `updateMetadata`** (§3): the handler's last eight lines never run; `getMetaData()` (a debugging dump of every media attribute) and `UpdateMetadata()` are never called.
13. **Leftovers**: `shutter2` / `shutterbut` with `shutteranim2.gif` (missing from the archive) are only ever hidden; `onOpenState()` (js:21-48) isn't wired to anything; the "Volume for Extended Version" block (a 390-px ring-shaped volume knob, `bodyvol.gif` / `volumeanim.jpg` / `volumepos.bmp`, not in the archive) and a `dialanim` subview are commented out; the drawer's `onClick="Init()"` and the shutter button's `onClick="sudda()"` are unreachable (behind the body / disabled).
14. **Unreferenced images**: `eqbar.gif` (9×67, a slider track for the EQ that was dropped: the sliders have only knobs) and `paused.gif` (a "PAUSED" LCD label; the LCD only knows READY / STOPPED / the title).
15. No hotkeys, no preferences: nothing survives a restart.

---

## 9. Runtime requirements

- `moveTo` + `onendmove` as timers (subviews behind their parent's picture).
- Buttons with `clippingImage` (disc-shaped body, ring-shaped glow, key and vis discs), animated GIFs as clipping images / subview backgrounds.
- `wmpenabled:` visibility bindings that re-assert on state changes, competing with script assignments.
- `customSlider` with hover strips; vertical `slider`s with knob-only thumbs and down thumbs.
- Windowless `effects` with `clippingImage`, `onClick` → `next()`.
- `playlist` with `columnsVisible=false`, `dropDownVisible`.
- Predefined play/pause/stop/next/prev buttons.

---

## 10. Web-port notes

1. No sound: run the intro at mount (no `powered` gate).
2. Clip `body.jpg` with the `bodymask.gif` region; the key and the visualization with `keymask.gif` / `vismask.gif` as CSS masks.
3. Model the `wmpenabled:` bindings as values re-applied when their availability changes, then run `onPlayStateChange` (order unverified; with the handler last, `visual` is always on after a state change and only `keysub` decides whether the key covers the LCD).
4. Hover GIFs and the shutter were authored with 0 cs frames (`wmpFrameMs`).
5. `theme.openDialog` → the playlist panel; dead 2001 links → Internet Archive; keep the `mailto:`s.
6. The visualization's "Ambience" isn't in the kit: start on the kit's first preset, local to the skin (not `mediacenter`).
7. Leave out the video panel.

---

## Port notes

Ported 2026-12-01 to `components/skins/secura/` (`index.tsx`, `main-view.tsx`, `extras.tsx`); preview composed from the parts at `public/previews/secura.png` (the archive has none).

Album window: `album-view.tsx`, one of the LCD's pixel panels grown to window size (eqbg.gif's title bar with its two boxes, playlistbg.gif's inner frame and eqbg.gif's bottom bar, stretched where the art repeats, "ALBUM" in the title bar) keeping the bar's buttons: ◀◀ / ▶▶ flip between the info page and the art, the ✕ (the EQ's reset art) closes; an invisible resize grip; 320×300 (min 200×160), right of the disc (under it on phones); opened by clicking the LCD's scrolling title (shown while a track is open, as in the original). The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button).

**Ported**
- `e-monee.js` as functions over one state record (the globals `keyopen` / `visopen` / `mainopen` / `playlistopen` / `eqopen` plus every visible / enabled flag the script writes): `Init` + `endVideo`, `onPlayStateChange` (stopping where it throws), `showvis`, `showeq`, `playlist`, `wipem`, `showinfo`, the info / links / contact / credits pages, `detplay`.
- The `wmpenabled:` bindings (`visual`, `keysub`, `keyfreeze` from pause/play availability) re-applied when their availability changes, before the handler; `pausebutton`, "STOPPED" and the title line follow availability directly.
- The intro clock (6 s: the ball goes; 9 s: the coin flip goes), `antiglow.gif` on the outer ring, the E-monee ball with WMP's GIF timing (≈4.4 s), `shuttermask.gif`'s 3-s black disc, the coin flip on the LCD, the spinning key clipped to `keymask.gif`, the visualization clipped to `vismask.gif`, the blinking READY.
- Every button with its hover / down art (hover glows at WMP's 0-cs timing), the arcs' sticky shuffle / loop, ‒ ⧉ ×, the LCD (time, title, READY / STOPPED, E-monee link, volume and seek bars with hover strips), the EQ panel (knob sliders with down art, preset arrows on mouse-down, reset), the playlist panel (album drop-down + Name / Time rows), the info disc (About 1-4, Links, Contact 1-2, dead tab pictures), the credits disc with its hidden hover links, BACK TO MAIN.

**Easter eggs implemented (how to trigger)**
1. Power-up: open the skin and wait 9 s (no click needed: no sound).
2. Credits: hover the two side knobs of the silver bezel (left and right, halfway down); click either. In the credits, hover the "THE SKINS FACTORY" strip and the e-mail line for hidden links.
3. The € handle at the bottom: the E-monee brochure (About 1-4 with ▲▼, Links incl. College By College, Contact 1-2).
4. ✲ (top-left arc): key → visualization (click the visualization for the next preset) → display → key.
5. While playing the spinning key covers the LCD; stop/pause to see it.
6. Open the playlist and double-click a song: the play-state change slams the panel shut.
7. Open the EQ, go BACK TO MAIN, play: no key any more (the LCD shows) until the ✲ cycle restores it.
8. Open the EQ or playlist within the first 9 s: the coin flip is cut short.
9. The 16 kHz slider (rightmost) moves but does nothing; its knob starts at the bottom.

**Deviations**
- `theme.openDialog` ("Open") shows the playlist panel (the library); cancelling can't clear the media.
- The visualization starts on the kit's first preset (no Ambience) and keeps its own preset (not shared through `mediacenter`, like the original); double-click (WMP's vis settings dialog) does nothing.
- Order of the bindings vs `onPlayStateChange` is assumed (bindings first). After its first 3 s the closing ball lets clicks through to the controls under it (inferred from the keyed-out mask frame).
- The playlist panel is a local mini list (album drop-down + Name / Time), not the kit's `PlaylistControl`, which can't drop its header and status bar in 97×90.
- The video panel is left out.

**Kit gaps worked around locally** (`extras.tsx`): `img()` (authored GIF delays → WMP timing via `wmpFrameMs` from `xbox-live/extras.tsx`), `Masked` (button `clippingImage` without a manifest region, as a CSS alpha mask), `MiniPlaylist`. Reused `HoverCustomSlider` (`batman-begins/extras.tsx`) and `ThumbSlider` (`nvidia-reactor/extras.tsx`, for `thumbDownImage`).

**Not verified**: visually in this session the visualization and key masks (checked in the DOM, not on screen; the browser pane was showing another tab); actual playback-driven transitions (no music was started); the compact layout (single 420-px window, scaled to fit).

### Kit migration

(2026-12-01) No more imports from other skins. From `components/wmp/` now:
- `img()` keeps its cache and `AUTHORED_CS`, but times frames with `gif-timing` `wmpGifCs` (was `wmpFrameMs` from `xbox-live/extras.tsx`).
- `Masked` → `Clipped mode="alpha" keepMounted` (the visualization and the two key layers); the body's hand-written clip `<div>` → `Clipped` with `body.jpg` over `bodymask.gif`'s region.
- `MiniPlaylist` (local) → kit `MiniPlaylist duration="always" years={false} placeholder="Playlist" selectable={false}` with the select / row overrides from `docs/kit-migration.md`, so the rows keep their line-height-only sizing.
- `HoverCustomSlider` (batman-begins) → `CustomSlider` (`hoverImg`); `ThumbSlider` (nvidia-reactor) → `WmpSlider snap="none" keys="none" disabledPointer="block" thumbTakesMouse={false}`.
- The `trans.gif` hotspots (credit knobs, credits links) → image-less `ImageButton`s with `w` / `h`; the archive URL → `links` `archiveUrl` (`launch` stays local: it opens mailto: links in a new window, unlike the kit's `openLink`).

Differences: the volume / seek bars no longer show their hover strip while disabled; the playlist's listbox is labelled with the album instead of "Playlist". Verified in the browser: volume hover strip and drag, EQ knob drag (unrounded positions; the dead 16 kHz knob at the bottom), the playlist panel (rows, no selection on click, no years), the visualization drawn through `vismask.gif`; no console errors.
