# Zen Garden (WMP 7 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/zen-garden/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `skins/Zengarden/zengarden.wms` (404 lines), `zengarden.js` (119 lines), 47 GIFs (all 23 Jun 2000). Line numbers from `text/Zengarden/`.
My preview composite: `previews/zen_open.png` (all trays open), `previews/zen_closed.png`, sheets `previews/zen_btns.png`, `zen_small.png`, `zen_bars.png`, `zen_boxes.png`.

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `Zen Garden` (with a space; wms l.6) |
| author | `Ed Averett` |
| copyright | `Averett Associates ©2000` (comment l.2 "Designed by Ed Averett all rights reserved. Averett&Associates ©2000"; js header "©2000 Averett&Associates") |
| scriptFile | `zengarden.js;res://wmploc.dll/RT_TEXT/#132;` |
| view events | `onload="OnOpenStateChange();Init();"` (OnOpenStateChange runs **before** Init), `onClose="OnClose();"` |
| player events | `PlayState_onchange="OnOpenStateChange();"` (sic — *not* OnPlayStateChange), `OpenState_onchange="OnOpenStateChange();"` |

**One view**, `width=312 height=404`, `backgroundColor="none"`, `titleBar="false" resizable="false"`. Never resized.

Subviews (all view-level siblings; abs = rel):

| id | pos | size | bg | zIndex | initial | purpose |
|---|---|---|---|---|---|---|
| `base` | 0,139 | 313×127 (bs.gif; 1 px cropped by the 312 view) | bs.gif, transp #7f4a0b | 0 | visible | main sand-and-wood control panel |
| `plst` | 160,127 | 148×23 | top-buttoncc.gif | -1 | visible | top-right wooden tab (toggle playlist tray) |
| `eqbt` | 4,127 | 148×23 | top-buttoncc.gif | -1 | visible | top-left wooden tab (toggle EQ tray) |
| `visb` | 40,253 | 226×26 | bottum-buttonc.gif | -1 | visible | bottom wooden tab (toggle visuals tray) |
| `Plbox` | 168,0 | 130×137 | topboxc.gif | -2 | hidden | playlist sand box (above the panel) |
| `EQs` | 12,0 | 130×137 | topboxc.gif | -2 | hidden | EQ sand box (above the panel, left) |
| `V` | 68,266 | 174×136 | bottomboxcc.gif (frame, hollow centre) | -2 | hidden | visuals tray frame (below the panel) |
| `VI` | 77,272 | 156×124 | black.gif | -3 | hidden | visuals tray screen (behind the frame `V`): effects `vis` + video `vid` |

All transparency key = **#7f4a0b** (a brown); no clippingColor anywhere.

## 2. Look

A **Japanese rock garden in a wooden box**: the main panel is fine raked-sand texture (beige, horizontal grain) inside a dark-brown wooden frame, with recessed grooves pressed into the sand. Every control is a **dark slate stone** set into the sand:
* normal state: dark blue-grey slate; **hover: same stone with a blue (#3D4182/#9292E3) glow outline**; pressed: the stone turns pale sand-coloured ("pressed into the sand").
* the long top groove holds the scrolling song info; the left groove is the volume stone; the middle oval groove holds prev/stop/next pebbles; a big triangular stone is play (pause = two slab stones); at right an "X" stone (close) over a dash stone (minimize); bottom right a "two windows" stone (return to full mode); the bottom groove is the seek track with a C-shaped stone at the left end and an I-shaped stone at the right.
* the three tabs are rounded **wooden logs** that glow **blue** when hovered.
* trays: two sand boxes framed in wood above the panel (EQ: ten raked lines = sliders with small stone thumbs; playlist: sand-textured list); a wood-framed black screen below for visuals/video.

Assets:
| asset | size | use |
|---|---|---|
| bs.gif | 313×127 | main panel |
| top-buttoncc / top-buttonh | 148×23 | top tab log / blue-glow hover |
| bottum-buttonc / bottum-buttonh | 226×26 | bottom tab log / hover |
| topboxc.gif | 130×137 | sand box with frame (has a 1-px blue line at the inner bottom edge — artefact) |
| plback.gif | 116×123 | sand texture used as playlist background image |
| bottomboxcc.gif | 174×136 | visuals frame with transparent (#7f4a0b) interior |
| black.gif | 156×124 | solid black screen |
| playbc / playh / playdc | 40×44 | play stone normal/hover/down |
| pausebc / ph / pausedc | 40×44 | pause stones |
| b1 / b2 / b3 | 20×14 | prev normal/hover/down |
| s1 / s2 / s3 | 20×18, 20×17, 20×18 | stop (note s2 is 1 px shorter) |
| f3 / f2 / f1 | 20×14 | next normal/hover/down (numbering reversed) |
| closebc / x / closedc | 16×27 | close "X" stone |
| mini / close / mindc | 12×7 | minimize dash stone (hover file is confusingly named close.gif) |
| 1 / 2 / 3 | 28×27 | return-to-full-mode stone |
| volucc / volubb | 20×44 | volume: pale tapering stone (bg) / dark slate (fg) |
| volbar.gif | 20×5 | 100% #7f4a0b → **invisible thumb** |
| progress.gif | 184×27 | seek groove with end stones |
| p-bar.gif | 12×27 | seek thumb (small dark curved stone) |
| slide.gif | 88×12 | EQ groove (raked line) |
| eq-barc.gif | 12×11 | EQ thumb stone |
| **unused**: bottomboxc.gif, closeh.gif, minbc.gif, sh.gif, sk.gif, sk1.gif, sk2.gif | | see §8 |

## 3. States & modes

Three independent **trays**, each toggled **instantly** (pure visibility, no moveTo/alphaBlend, no animation):

| tray | toggle | function (js) | effect |
|---|---|---|---|
| Playlist (top right) | click `plst` tab (wms l.144-150), tooltip "Playlist tray" | `TogglePl()` l.86-91: `Plbox.visible = plt.visible = !plt.visible;` | shows sand box + playlist |
| EQ (top left) | click `eqbt` tab (l.160-166), tooltip "Equalizer tray" | `ToggleEQs()` l.93-97 | shows sand box with 10 sliders + Last/Reset/Next |
| Visuals (bottom) | click `visb` tab (l.177-183), tooltip "Visuals" | `ToggleVI()` l.98-103: `VI.visible=V.visible=!VI.visible;` then re-copies `mediacenter.effectType/effectPreset` into `vis` | shows frame + black screen with vis/video |

Pane logic: `SetVisibility(newPane)` (l.60-81) with globals `visual=0`, `video=1`; video case also forces `VI.visible = V.visible = true` (**auto-opens the bottom tray**). Nothing ever closes it automatically.

No mini mode, no other views.

## 4. Intro/outro & animations

* None: no moveTo, no alphaBlend, no timers, no animated GIFs, no intro/outro.
* The only motion is the **scrolling metadata** marquee (`scrolling="true"`, `scrollingDelay="10"` ms, `scrollingAmount="1"` px → nominally 100 px/s; on Windows 2000/XP timers tick at ~10–15.6 ms so expect ~64–100 px/s; Win9x ≈18 px/s). It scrolls continuously (not only on overflow).
* Hover glows (blue outlines) are static image swaps.

## 5. Sounds
None.

## 6. Controls map (absolute coordinates)

| control | element (wms line) | abs pos | size | action | images (normal/hover/down) | tooltip |
|---|---|---|---|---|---|---|
| Song info | text `metadata` l.31 | 71,151 | w160 | set by `UpdateMetadata()`; 8pt bold, centred, scrolling | – | "" |
| Close | button l.43 | 271,149 | 16×27 | `view.close()` | closebc / x / closedc, transp #7f4a0b | "Close" |
| Minimize | button l.52 | 258,166 | 12×7 | `view.minimize()` | mini / close / mindc | "Minimize" |
| Return to full | button l.61 | 263,222 | 28×27 | `view.returnToMediaCenter()` | 1 / 2 / 3 | "Return to Full Mode" |
| Volume | slider l.70 | 25,170 | 20×44 | vertical, `player.settings.volume=value`; bg volucc (pale), fg volubb (dark) fills from bottom; thumb invisible; borderSize 0; slide=false; 0..100 | | "Volume" |
| Play | playbutton `Playb` l.82 | 191,175 | 40×44 | play | playbc / playh / playdc | (built-in) |
| Pause | pausebutton l.92, zIndex 2, `visible="wmpenabled:player.controls.pause"` | 191,175 | 40×44 | pause (covers play while playing) | pausebc / ph / pausedc | |
| Next | nextbutton l.101 | 141,184 | 20×14 | next | f3 / f2 / f1 (no transparencyColor; opaque sand bg) | |
| Prev | prevbutton l.108 | 99,184 | 20×14 | previous | b1 / b2 / b3 | |
| Stop | stopbutton l.114 | 120,182 | 20×18 | stop | s1 / s2 / s3 | |
| Seek | slider `time` l.121 | 19,225 | 184×27 | `onDragEnd: player.controls.currentposition=value`; max = duration; **slide="true"** (thumb glides to click point); borderSize 17; `useForegroundProgress="true" foregroundProgress="wmpprop:player.network.downloadProgress"` but **no foregroundImage** (no visible effect) | bg progress.gif, thumb p-bar.gif (thumbHoverImage="" thumbDownImage="") | "seek" |
| Playlist tab | button in `plst` l.144 | 160,127 | 148×23 | `TogglePl()` | top-buttoncc / top-buttonh (no down) | "Playlist tray" |
| EQ tab | button in `eqbt` l.160 | 4,127 | 148×23 | `ToggleEQs()` | same | "Equalizer tray" |
| Visuals tab | button in `visb` l.177 | 40,253 | 226×26 | `ToggleVI()` | bottum-buttonc / bottum-buttonh | "Visuals" |
| Playlist | playlist `plt` l.196 | 175,7 | 116×121 | list; backgroundImage plback.gif; columnsVisible=false; columns "name=Name;"; dropDownVisible=true | | |
| EQ "Last" | text `rst4` l.236 | 106,47 | auto | `eq.previousPreset()`; 7pt bold; hover #10095C | | "" |
| EQ "Reset" | text `rst2` l.218 | 106,61 | auto | `eq.reset()` | | "" |
| EQ "Next" | text `rst3` l.227 | 106,75 | auto | `eq.nextPreset()` | | "" |
| EQ bands | sliders `EQ1..EQ10` l.247-369 | x 19, y 7/18/29/41/52/65/78/91/104/117 | w86 (bg 88 → cropped 2px), h12 | horizontal, −14..14, `eq.gainLevelN=value`, borderSize 8 | bg slide.gif, thumb eq-barc.gif | "31Hz","63Hz","125Hz","250Hz","500Hz","1KHz","2KHz","4KHz","8KHz","16KHz" |
| Visualization | effects `vis` l.386 | 77,272 | 156×124 | click → `vis.previous()` | | |
| Video | video `vid` l.394 | 79,280 | 152×116 | `shrinktofit="true"`, `onVideoStart="vidIsRunning=true;SetVisibility(video);"`, `onVideoEnd="vidIsRunning=false;"`, `enable="true"` (typo) | | |

No buttongroups/mapping images. All images use transparencyColor #7f4a0b where specified (prev/next/stop have none — their sand backgrounds blend with the panel).

## 7. Media features

* **Metadata line** (`UpdateMetadata`, js l.105-119), recomputed on every open/play-state change:
  ```js
  107 metadata.value = player.currentmedia.name;
  109 if(metadata.value != "") { metadata.value += " -- "; }
  113 metadata.value += player.currentmedia.getiteminfo("author");
  114 if(metadata.value != "") { metadata.value += " -- "; }
  118 metadata.value += player.currentmedia.durationString;
  ```
  Result: `"Title -- Artist -- 03:45"`. Quirk to reproduce: with no artist you get `"Title --  -- 03:45"` (double separator), with nothing loaded you get `"" + duration` e.g. `"00:00"` or `""`.
* **Time format**: `durationString` "MM:SS" (WMP style, zero-padded minutes, e.g. `03:45`; `H:MM:SS` above an hour). No elapsed-time display at all — position is only shown by the seek stone.
* **Visualization**: `effects` 156×124 in the bottom tray. `Init` and **every** `OnOpenStateChange` (which also runs on every PlayState change) and every `ToggleVI` copy `mediacenter.effectType/effectPreset` into `vis` → any preset change made by clicking the vis (which calls `previous()`) is **reverted on the next play/pause/track change** (only `OnClose` writes back). `OnPlayStateChange` (l.42-57) hides `vis` on psStopped — but it is only called once from `Init`.
* **Video**: replaces vis and auto-opens the tray.
* **Playlist**: sand-textured list, drop-down playlist chooser visible, single Name column; `Init` → `plt.setColumnResizeMode(0,"Stretches")`.
* **EQ**: full 10-band graphic EQ (direct per-band binding) + preset Last/Next + Reset. `<equalizerSettings id="eq" enable="true">` (typo `enable`).
* Download progress binding on the seek slider (no visual).

## 8. Easter eggs & hidden behaviours (exhaustive)

This skin has **no deliberate easter eggs**: no key handlers, no click-count/sequence triggers, no timers, no random behaviour, no preferences, no hidden elements. Hidden/quirky behaviours worth reproducing:

1. **Video auto-opens the bottom Visuals tray** (js l.72-77: `VI.visible = true; V.visible= true;`). Trigger: start a video item.
2. **Vis preset "snap-back"**: clicking the visualization steps to the *previous* preset, but the next play/pause/stop/track change (and opening the tray) restores `mediacenter`'s preset (js l.30-31, l.101-102).
3. **Double-dash metadata** when artist is empty (see §7).
4. `OnPlayStateChange` is dead in practice (player event wired to `OnOpenStateChange`, wms l.19). Its `Playb.visible = true;` (js l.44) is a no-op.
5. `tabStop="wmpprop:player.controls.play"` (wms l.83) binds tabStop to a method — meaningless; ignore.
6. Seek slider has download-progress plumbing but no `foregroundImage`, so nothing is drawn.
7. **Unused assets** (verified case-insensitively; no string-built names exist in the JS):
   * `bottomboxc.gif` — earlier one-piece visuals tray (frame with black screen baked in; replaced by bottomboxcc + black.gif).
   * `closeh.gif` (23×34) — a bigger, blue-glowing "X" stone (alternate close hover).
   * `minbc.gif` (11×4) — alternate minimize dash.
   * `sh.gif` (12×27) — the seek thumb stone with blue hover glow: clearly meant for `thumbHoverImage`, which is set to `""` (wms l.125). Optional enhancement.
   * `sk.gif`, `sk1.gif`, `sk2.gif` (28×27) — alternate "return to full mode" stone set (normal with white highlight / blue glow / pale) — superseded by 1/2/3.gif.

## 9. Runtime requirements

* `player`: `OpenState`, `PlayState`, `currentMedia.ImageSourceWidth`, `currentmedia.name`, `currentmedia.getiteminfo("author")`, `currentmedia.durationString`, `currentmedia.duration`, `controls.currentposition` (r/w), `network.downloadProgress`, `settings.volume`, availability for play/pause/stop/next/prev.
* `mediacenter.effectType`, `.effectPreset`.
* `view.close()`, `view.minimize()`, `view.returnToMediaCenter()`.
* `eq.gainLevel1..10`, `eq.reset()`, `eq.nextPreset()`, `eq.previousPreset()` (needs a WMP-like preset table; sliders must move to the preset's gains).
* Elements: `visible`, text `value` (r/w), effects `previous()`, `currentEffectType`, `currentPreset`; playlist `setColumnResizeMode`.
* Constants (#132): `osMediaOpen` (13), `psStopped` (1), `psPlaying` (3).
* Text: `scrolling`, `scrollingDelay`, `scrollingAmount`, `justification`, `hoverForegroundColor`, `fontSize`, `fontStyle`.
* Slider: `direction="vertical"` (min at bottom), `slide`, `borderSize`, `foregroundImage` (drawn from min up to the value), `useForegroundProgress`/`foregroundProgress` (0–100 % of track when used), `thumbImage` sized thumb, `onDragEnd`, `value_onchange`.
* Case-insensitive names (`currentmedia`, `getiteminfo`, `OpenState`, `ImageSourceWidth`), element-scope handlers (`value`), element ids as globals.
* **Name collision to watch**: the effects id is `vis`, video id is `vid`, while JS uses globals `visual`/`video` as pane numbers — `SetVisibility(video)` inside the video element's handler must resolve `video` to the global `1` (the element has no `video` property).
* Rendering: trays are lower-zIndex siblings *behind* the tabs and panel (z: panel 0 > tabs -1 > boxes -2 > VI -3), so boxes appear to sit on the logs. `V`'s hollow frame sits over `VI`'s black screen.
* `res://wmploc.dll/RT_TEXT/#132`: presumed to supply the `ps*`/`os*` enum constants (and possibly predefined-element helpers); this skin calls none of its functions. Inject constants as globals.

Built-in elements used: `<playbutton>`, `<pausebutton>`, `<stopbutton>`, `<prevbutton>`, `<nextbutton>` (image buttons calling `player.controls.*`, auto-enabled from availability), `<playlist>` (list of current playlist, optional drop-down playlist chooser, columns spec), `<effects>`, `<video>`, `<equalizerSettings>`.

## 10. Web port notes

* Straightforward skin; the main risks are **semantic**: the vis snap-back and the metadata string must match the original quirks if fidelity matters.
* YouTube: report `ImageSourceWidth=0` unless the user opts into video, otherwise the visuals tray pops open and shows video on every track. If video is on, the YouTube iframe goes in VI at (79,280) 152×116 and must be above the frame layer (WMP video was a child window).
* `downloadProgress` could be mapped to `getVideoLoadedFraction()*100` but has no visual here.
* EQ is cosmetic for YouTube audio (no Web Audio access to the iframe) — keep the state, show preset names nowhere (the skin has no preset label), optionally feed the fake visualizer.
* Scrolling marquee speed: use ~60 px/s (16 ms tick) for an authentic feel; loop continuously with wrap-around.
* Instant trays: no animation needed; optional CSS fade is not original.
* **Library browsing (Artist → Album → Song)**: the top-right playlist sand box (116×121, with the visible drop-down) is the natural spot — drop-down becomes the Artist/Album breadcrumb, list shows albums/songs. If more room is needed, the bottom tray (156×124) could host a library view when no vis is wanted, but keep its original vis/video role as default.

## Port notes

Hand-ported to `components/skins/zen-garden/` (2026-12-01): `index.tsx` (window), `main-view.tsx` (the view and zengarden.js, function for function), `extras.tsx` (local kit gaps).

Album window: `album-view.tsx`, a sand-box tray (the visuals tray's hollow wooden frame bottomboxcc.gif nine-sliced around the playlist tray's raked sand plback.gif, repeated) with the panel's close stone; 290x300, resizable, right of the garden (under it on phones), opened by clicking the metadata on the long stone.

**Ported**
- The panel, the three wooden tabs (blue glow on hover) and their trays, toggled instantly as in the original: EQ sand box (ten band sliders, Last / Reset / Next with the #10095C hover), playlist sand box (the kit playlist on plback.gif, black text, album drop-down), visuals tray (frame over the black screen, visualization inside). z-order panel > tabs > boxes > screen, so the boxes sit behind the logs.
- Stones: close, minimize (hover image is close.gif), return to full mode, play/pause (pause covers play while playing), prev/stop/next, all three states each.
- Volume: the pale stone turns dark slate from the bottom (foreground revealed in place, invisible thumb). Seek: the curved stone between the groove's end stones, borderSize 17, seeks on release.
- Metadata marquee: `UpdateMetadata()`'s `"Title -- Artist -- 03:45"`, rebuilt only on open/play-state changes, scrolling continuously (even when it fits) with wrap-around, 1 px per step. `scrollingDelay="10"` is under WMP's 30 ms minimum, so the port steps every 30 ms (the kit's clamp).
- `onload="OnOpenStateChange();Init();"` and the PlayState_onchange → OnOpenStateChange wiring, so `OnPlayStateChange` only runs once (the vis starts hidden if the player is stopped, and comes back at the first state change).

**Quirks / hidden behaviours implemented**
1. Vis click goes to the *previous* preset (`vis.previous()`), and that choice snaps back to the global (mediacenter) preset at the next play / pause / stop / track change or tray toggle. Only closing the skin (`OnClose`) writes the vis's own preset back.
2. Double separator `"Title --  -- 03:45"` when a track has no artist (never happens with this library, but the string logic is literal).
3. The seek thumb's hover/pressed images stay blank as in the .wms (the unused sh.gif glow thumb is not shown).

**Deviations**
- No video pane, so the "video auto-opens the visuals tray" branch is left out.
- The playlist shows the kit's header and footer rows (WMP had `columnsVisible="false"`).
- `preview.png` is composed from the skin's parts with all trays open (312×404). Re-running the importer wipes `public/skins/zen-garden/`.

**Not verified**: marquee speed against real WMP; unused alternates (bottomboxc, closeh, minbc, sh, sk/sk1/sk2) are not exposed.

### Kit migration

Phase 2 (2026-12-01): `extras.tsx` is gone.
- `FillSlider` (the stone volume) → kit `WmpSlider thumbSize="base" tiled={false} slide={false}`: the foreground is revealed from the bottom and drawn once, anchored at the bottom, as before.
- `Marquee` → kit `Marquee` (identical); `setVisPreset` → kit `setVisPreset` (`components/wmp/visualizer`).
- Verified in the browser: volume at 70 / 65 % (reveal edge 13 / 15 px, thumb 10 / 12 px, matching the old rounding), arrow keys, the always-scrolling metadata marquee, no console errors.
