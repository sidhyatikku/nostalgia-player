# Toshiba Satellite (WMP 7 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/toshiba-satellite/source/` (`satellite.wms`, 108 lines; `satellite.js`, 30 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Archive: `Satellite.wms`, `satellite.js`, 11 BMPs. Every image is referenced; nothing is unused.

---

## 1. Identity

| Field | Value |
|---|---|
| theme | no `id`; `title="Toshiba Satellite"`, `author="Toshiba Corporation"`, `copyright="(C)2000 Toshiba Corporation. All rights reserved."` (wms:5-7) |
| credit | header comment: "©2000 Toshiba Corporation. All rights reserved. Artwork by Keith Comer" (wms:1-4) |
| view | `title="Media Player"`, background.bmp (451×447), `transparencyColor="#FF00FF"`, `titleBar="false" resizable="false"` |
| scriptFile | `satellite.js;res://wmploc.dll/RT_TEXT/#132;` |
| events | view `onLoad="OnOpenStateChange();"`; player `OpenState_onchange="OnOpenStateChange();"` |

A promotional skin for Toshiba's Satellite notebooks (2000): the player **is** a photo of an open Satellite laptop.

## 2. Look

A front-on product photo of a dark-blue/charcoal Toshiba Satellite notebook, lid open, on a magenta key (the window is laptop-shaped). The black LCD panel is the visualization screen; "TOSHIBA" and "Satellite" logos sit on the bezel below it, with the volume track as a thin dark groove between them, and the seek track is a thin groove along the top bezel. The keyboard is real; the palm rest is embossed with the transport: ◀◀ (previous), ▶ (play) / ❚❚ (pause), the touch-pad buttons, a 2×2 block of icons (– minimize, × close, ♫ playlist, ↙ return to full mode), ■ (stop) and ▶▶ (next). Hover lights an icon **lavender-blue** (buttonshover.bmp); there are no pressed images (a pressed group button shows the plain background).

Assets: background.bmp / buttonshover.bmp (451×447), satellitemap.bmp (451×447 hit map), play / playhover / pause / pausehover (63×44), seektrack (241×6) + seekthumb (10×6), voltrack (200×7) + volthumb (12×7).

## 3. States and modes

- **Playlist** subview `pl` (78,34, zIndex -1, hidden): toggled by the sticky playlist button (`onclick="pl.visible=down;"`). It covers the visualization exactly (both 302×208 at 78,34; PLAYLIST is a windowed control, so it draws over the effects).
- **Play / pause**: `pauseButton` has `visible="wmpenabled:player.controls.pause"`, so it appears over the play triangle while something plays.
- **Metadata** (`UpdateMetadata`, js:9-28): `getiteminfo("#author")` (an invalid attribute name, always ""), then `getiteminfo("author")`; then `" -- " + currentmedia.name` if there was an author. Result "Artist -- Title". Runs on load and whenever OpenState becomes MediaOpen.

## 4. Intro / outro and animations

None. No GIFs, no timers.

## 5. Sounds

None.

## 6. Controls map (view coordinates)

| control | element (wms line) | hit area | action | tooltip |
|---|---|---|---|---|
| Previous | `<PREVELEMENT>` #FF0000 (l.34) | ◀◀ 37–97 × 371–406 (two pieces) | previous; disabled when unavailable | "Previous" (built-in) |
| Play | `<PLAYBUTTON>` l.43, zIndex 1 | 94,366, 63×44 | play; disabled while playing | "Play" (`downToolTip="Pause"` never shows: not sticky) |
| Pause | `<PAUSEBUTTON>` l.54, zIndex 1 | 94,366 | pause; visible only while pause is available | "Pause" (built-in) |
| Minimize | #800000 (l.37) | 246–271 × 369–382 | `view.minimize()` | "Minimize" |
| Close | #000000 (l.36) | × 275–300 × 369–382 **and** the power button 123–147 × 310–315 | `view.close()` | "Close" |
| Playlist | #0000FF `plb` (l.39), sticky | ♫ 247–271 × 388–404 **and** the front latch 187–267 × 413–435 | `pl.visible=down` | "Show Playlist" / "Hide Playlist" |
| Return to Full Mode | #000080 (l.38) | 276–302 × 388–404 | `view.returnToMediaCenter()` | "Return to Full Mode" |
| Stop | `<STOPELEMENT>` #FFFF00 (l.33) | ■ 320–353 × 377–399 | stop; disabled when unavailable | "Stop" |
| Next | `<NEXTELEMENT>` #00FFFF (l.32) | ▶▶ 359–419 × 371–407 | next | "Next" |
| Visit Toshiba online | #008000 (l.40) | 323–331 × 310–314 (a 9×5 status button above the keyboard) | `launchURL('http://www.toshiba.com/worldwide/')` | "Visit Toshiba online" |
| Visualization | `<effects>` l.63 | 78,34, 302×208 | `onClick="visEffects.previous();"` | none |
| Volume | `<slider>` l.72 | 126,267, 200×7, borderSize 6, `slide="false"` | volume (does **not** un-mute) | "Volume" |
| Seek | `<slider id="seek">` l.82 | 108,16, 241×6, borderSize 6 | seek on drag end; foreground = download progress | "Seek" |
| Metadata | `<text id="metadata">` l.21 | 90,241, w280, 10 pt, #cccccc | "Artist -- Title" | none (`tooltip=""`) |
| Playlist | `<playlist>` in `pl` (l.98) | 78,34, 302×208 | columns Name / Artist / Time, no headers | bg #000000, text #cccccc, playing #00aaff on #373A48 |

The group has no `image` or `downImage`, only `hoverimage`, so buttons are the background art; the group's `tranparencyColor` (sic) does nothing.

## 7. Media features

Transport (prev/play/pause/stop/next with built-in availability), seek, volume, "Artist -- Title", visualization (click for the previous preset), playlist in place of the visualization.

## 8. Easter eggs and hidden behaviours

No hotkeys, sounds, timers, click counts or random behaviour.

1. **The laptop's power button closes the player.** The oval button at the top-left of the keyboard is mapped with the Close colour (#000000), as well as the × icon on the palm rest. It lights up on hover.
2. **A hidden link to Toshiba.** The tiny round button at the top-right of the keyboard (9×5 px, #008000) opens `http://www.toshiba.com/worldwide/` (web: https://web.archive.org/web/2000/http://www.toshiba.com/worldwide/). Only its hover glow and tooltip give it away.
3. **The front latch opens the playlist**, like the ♫ icon (same mapping colour).
4. **Click the screen** for the previous visualization (`visEffects.previous()`); there is no "next".
5. **"smokey lines"**: `currentEffectType="smokey lines"` (l.66) names no WMP 7 visualization (probably a plug-in bundled with Toshiba's preinstall); without it WMP fell back to its current effect. `currentPreset="2"` was meant for it.
6. **The playlist never opens at load**: `down="false; jscript:pl.visible='true';"` (l.39) tries to show it from the `down` attribute, but the whole string isn't a Boolean, so WMP rejected it and the button starts up, the playlist hidden.
7. **A marquee that never scrolls**: the metadata has `scrollingDelay="40" scrollingAmount="1"` but no `scrolling="true"`, so long titles are just cut off, and `tooltip=""` suppresses the usual full-text tooltip.
8. **Dead attributes**: `tooltip=""cursor=""` with no space between them (wms:21, needs a lenient parser); `tabStop="wmpprop:player.controls.play"` binds a method (a dead binding); `downToolTip` on non-sticky buttons; `getiteminfo("#author")`.
9. **Disabled buttons vanish into the palm rest**: there is no disabled art, so an unavailable previous/next/stop just shows the embossed background (hover does nothing).

## 9. Runtime requirements

Predefined buttons/elements with `wmpenabled` availability, `visible="wmpenabled:…"`, sticky buttonelement with `down` before `onclick`, windowed playlist, effects `previous()`, `launchURL`, `getiteminfo`.

## 10. Web port notes

- One 451×447 laptop-shaped window (magenta key); no side windows, so `compact` needs nothing.
- Seek foreground progress: treat download progress as 100 % (the foreground is the same image as the track anyway).
- Playlist: the kit's PlaylistControl fits 302×208 (Title / Artist / Length).

## Port notes

Hand-ported to `components/skins/toshiba-satellite/` (2026-12-01): `index.tsx` (window) and `main-view.tsx` (the view and satellite.js). `SteelSlider` and `Label` come from `ocean/extras.tsx`.

Album window: `album-view.tsx`, a second Satellite screen cut from the photo (background.bmp: the bezel's corners with their bumpers, the latch, the TOSHIBA and Satellite logos at their size, the plain bezel between stretched) round a black screen, with two of the palm rest's embossed icons in the bezel (lit from buttonshover.bmp): the "full mode" squares flip between the info page and the art, the × closes; an invisible resize grip; 330×280 (min 240×160), right of the notebook, its latch level with the lid's (under it on phones); opened by clicking the "Artist -- Title" line under the LCD (given a 15 px height so it takes the click while empty; its tooltip, "" in the original, now says Show / Hide Album Info). The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button).

**Ported**
- The laptop-shaped window, the mapped palm-rest transport with lavender hover glows and no pressed art (disabled buttons stay plain embossing), play/pause swapping on the triangle with their own hover art, seek and volume grooves (volume doesn't un-mute), "Artist -- Title" under the screen (no marquee, no tooltip).
- The visualization on the LCD (click = previous preset, app-wide) and the sticky playlist button showing the kit's playlist over it (Title / Artist / Length, black with #cccccc text, #00aaff on #373A48 for the playing track).

**Easter eggs / hidden behaviours implemented** (how to trigger)
1. The power button above the keyboard (top left) closes the player.
2. The tiny status button above the keyboard (top right) opens Toshiba's 2000 site on the Internet Archive.
3. The front latch toggles the playlist, like the ♫ icon.
4. Clicking the screen goes to the previous visualization.
5. The playlist starts hidden despite the `down="…jscript:pl.visible='true'"` attempt.

**Deviations**
- "smokey lines" isn't available: the screen shows the app-wide preset.
- The playlist shows the kit's album drop-down, header and footer rows (WMP had `columnsVisible="false"`).
- Text uses Tahoma (WMP's default face).

**Not verified**: the play/pause swap while playing (no music was started while testing).

### Kit migration

(2026-12-01) No longer imports from `ocean/extras.tsx`. Ocean's `SteelSlider` → kit `WmpSlider` with `snap="start" thumbSize="base" tiled={false} disabledPointer="bubble"` (seek adds `tabStop={duration > 0}`; the redundant `thumbDown`, the same image as the thumb, is dropped). Ocean's `Label` → kit `WmpText` (`sizePt={10}`, `tooltip=""` still means no tooltip). Verified in the browser: volume drag and arrow keys, the disabled seek groove (tooltip, no focus), the metadata line; no console errors.
