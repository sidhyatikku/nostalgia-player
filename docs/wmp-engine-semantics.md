# WMP 7–11 skin engine: prior art and runtime semantics

Research date: 2026-12-01. Scope: (A) existing projects that render or emulate Windows Media Player `.wmz`/`.wms` skins outside WMP; (B) the semantics a browser reimplementation (TypeScript/React, original JScript run against an emulated WMP object model) has to match.

**How to read this.** Each rule is tagged by the strength of its source:

- **[DOC]**: stated in Microsoft's *Windows Media Player Skin Programming Reference* or the skin guide on Microsoft Learn.
- **[MS-CODE]**: seen in Microsoft's own skin scripts or string resources inside `wmploc.dll` (WMP 7.1, 9, 10 and 11 builds, read through discmaster.textfiles.com's resource extraction).
- **[MEASURED]**: measured against real WMP by another project. Mostly bugshotss/WMP-Web-Player, which drives WMP Legacy on GitHub's `windows-2025` runners through UI Automation.
- **[IMPL]**: a choice made by one or more reimplementations. Plausible but not verified against WMP.
- **[INFER]**: my inference. Verify it before relying on it.

All Microsoft Learn pages cited are under `https://learn.microsoft.com/en-us/previous-versions/windows/desktop/wmp/<slug>`, written below as `wmp/<slug>`. The table of contents is `wmp/toc.json`. **Beware: the archived Learn HTML drops minus signs, leaving a double space.** For example, balance reads "from  100 to 100" for −100..100, gainLevel "from  20 to +20" for −20..+20, and fastReverse sets rate "to  5.0" for −5.0. Reimplementations that scraped the pages have inherited these errors. Old MSDN copies (msdn.microsoft.com/library/aa3xxxxx, `dd5xxxxx`) carry the same text. Warning: every page now says skins stop working in WMP Legacy on Windows 11 24H2+ from 10 Nov 2026 (`wmp/skin-programming-reference`).

---

## Part A — Prior art

### A.1 Verdict

There is no Webamp-equivalent library to depend on. However, the space is no longer empty. In Sept–Nov 2026, prompted by Microsoft ending skin support, about ten independent reimplementations appeared. Three matter for this project:

1. **MitPitt/wmp-skins-museum** (TypeScript, browser, live at https://wmp-skin-museum.mitpit.com/) is architecturally almost exactly what you are building. A `.wmz` is converted to JSON plus assets, and a TS runtime runs the original JScript in a `with(scope)` shim of the WMP object model. **It has no license file, so all rights are reserved. Read it for ideas and behaviour; do not copy code.**
2. **bugshotss/WMP-Web-Player** (C#/WPF + Jint on Windows, Rust on macOS) is the most rigorous engine. Its authors **measured real WMP** on GitHub Actions runners, and its README lists dozens of verified quirks. **It has no license, so all rights are reserved. Use it as a behavioural reference only.** Its measurement harness (`tools/wmp/`) is the template for building your own ground-truth tests.
3. **ryancircelli/wmp-legacy-visualizers** (TypeScript + small WASM kernels) is **MIT-licensed and directly reusable**. It is a byte-exact port of every built-in WMP visualizer (Alchemy, Bars and Waves, Battery, Ambience, Plenoptic, Spikes, Particle, Musical Colors), verified frame-for-frame against Microsoft's DLLs. It also ports WMP's spectrum analyzer (`TimedLevel` producer). The canvas engine has no dependencies. Exception: `src/goom/` is LGPL-2.1.

Everything else is either a native desktop app (macOS/Windows), GPL, single-skin, or a WMP-*looking* web app that does not load `.wmz`.

### A.2 Project table

| Project | URL | License | Platform / tech | Completeness | Reuse? |
|---|---|---|---|---|---|
| WMP Freeform Skins Museum | https://github.com/MitPitt/wmp-skins-museum · live https://wmp-skin-museum.mitpit.com/ · HN https://news.ycombinator.com/item?id=50059200 | **None** (all rights reserved) | Browser. Python converter (`skinbuild/`: wms → `theme.json`, BMP → PNG with colour-key alpha, mapping/position maps baked) plus a TS runtime (`src/skin/*.ts`, about 10k lines). Original JScript runs under `with(scope)`. Butterchurn stands in for visualizations. | Around 270 skins; the author says most work "in some capacity". `AGENTS.md` has 50 numbered "WMP semantics worth knowing" and a known-gaps list: rectangle hit-testing for buttongroups, `wmpenabled:` hardcoded, PLAYLIST rendering basic, `res://` skipped, effects are placeholders. | **Reference only.** Its `AGENTS.md` is the best written list of practical WMP behaviours (summarised in Part B with [IMPL] tags). |
| WebSkin Player (WMP-Web-Player) | https://github.com/bugshotss/WMP-Web-Player (fork rchasman/WMP-Web-Player) | **None** | Windows app (C#/WPF, Jint JS engine, `src/WebSkinPlayer/Skins/*`, about 6k lines) plus a Rust macOS port (`mac/webskin`). Loads `res://` from the real `wmploc.dll`. | All 336 skins tested load (the archive.org 175 plus WMP Goodies); 257 run scripts error-free. Probes measured real WMP, see `tools/wmp/README.md` and [MEASURED] items below. | **Reference only.** Port its probe method: GitHub's `windows-2025` runners ship WMP Legacy, and `wmplayer.exe /layout:skin.wmz` plus UI Automation reads element boxes. |
| wmp-legacy-visualizers | https://github.com/ryancircelli/wmp-legacy-visualizers (site https://wmp.ryancircelli.com) | **MIT** (except `visualizers/src/goom/`, LGPL-2.1) | TypeScript engine: `createEngine(kind, canvas, {preset})`, `render(TimedLevel)`, `present()`. WebGL2 with 2D fallback. `PRESETS` holds WMP's flat order. Audio front-ends: PCM / Web Audio analyser → WMP's own analyzer. | Byte-identical to Microsoft objects for 30,000 frames per preset. Covers every built-in viz, every version, plus many third-party plug-ins. | **Yes, use it directly** for the EFFECTS element. No Microsoft data is included; tables are regenerated. |
| emp (Electron Media Player) | https://github.com/mepsii/emp | GPL-3.0-or-later | Electron, vanilla JS (`wmp-elements.js`, `wmp-sandbox.js`, about 3k lines) | The author calls it "essentially complete" for Goo and about 90% for Headspace; most other skins untested. Compared against WMP 9 in an XP VM. | GPL: incompatible unless your project is GPL. Low value. |
| Retro Media Player | https://github.com/HelderLagos/retro-media-player | MIT | Electron (Windows). `src/wmz/wmz-engine.js` is about 1k lines. | Subviews with colour clipping, buttongroups, sliders, customSlider, marquee text, moveTo drawers, alignment. No real video/EQ/playlist. Tested on Headspace, Goo, Roundlet, Gold, Classic, Toothy, Circle, Miniplayer. | MIT: could borrow small pieces, but it is shallow. |
| WMZ Player | https://github.com/AlbertSmit/wmz-player | MIT | macOS, Swift + JavaScriptCore | 171 of 175 archive.org skins load and render. Media remote for Music/Spotify, not a player. | MIT Swift: reference for algorithms only. |
| Skinner | https://github.com/Hellasaurus/skinner | MIT | macOS, Swift/AppKit + JavaScriptCore + projectM | Plus! collection plus 80+ skins; `docs/known-issues.md`. It stubs the `res://wmploc.dll` helpers with **invented** functions (`toggleEQ` etc.), which is not what #132 contains. | MIT Swift: low value. |
| nullPlayer (WMP mode) | https://github.com/ad-repo/nullplayer (PR #443, merged 2026-09-27) | GPL-3.0-only plus trademark terms | macOS Swift, clean-room `WMPSkin/` engine | Multi-window views, drawers, effects hosting ProjectM/Geiss/Tripex, SRS approximations | GPL: no. |
| WMP with Spotify Connect | https://github.com/attepajula/WMP-with-Spotify-Connect | None | macOS Swift | One skin only (Alienware Darkstar) | No |
| skinamp | https://github.com/idrewlong/skinamp | MIT | Rust terminal player with WMP-*styled* looks | Does not load `.wmz` | No |
| WMP 7/8/9 web clones | https://github.com/rmellis/Windows-Media-Player-8-WebApp-Clone-Public (also -7-, -9-) | GPL-2.0 | Vanilla JS look-alikes | Do not load `.wmz` | No |
| QuickSilver recreation | https://github.com/AishShafa/QuickSilver-WMP-skin-recreation | None | Hand-built HTML/CSS of one skin | One skin | No |
| SkinSpace / WMP12-VLC-Skin | https://github.com/bitm4ncer/SkinSpace, https://github.com/4rft5/WMP12-VLC-Skin | — | Hand ports to VLC skins2 | — | No |
| `tdebaets/wmp-wsz-format` | https://github.com/tdebaets/wmp-wsz-format | — | Documents WMP's internal *binary* `.wsz` resources (built-in skins compiled into `wmploc.dll`), not the XML format | — | Only if you want WMP's built-in skins |
| npm | registry search for "wmz", "wmp skin", "wms-skin" | — | — | No relevant package exists | — |

### A.3 Archives and "museums" (previews)

- **Internet Archive, "Windows Media Player Skins Collection"** (https://archive.org/details/windowsmediaplayerskinscollection). Uploaded by satania2000 on 2019-11-13. It describes itself as over 160 skins from the early 2000s, including most Microsoft and Skins Factory skins: 175 `.wmz` plus 175 PNG screenshots, about 316 MB. **Previews are static PNG screenshots.** There is no emulator.
- **WMP Skins Archive** (https://wmpskinsarchive.neocities.org/) is a table of the same 175 skins with static PNG previews and `.wmz` links to archive.org. No in-browser rendering.
- **WMP Goodies** (https://sites.google.com/view/wmpgoodies/skins) has 266 skins (about 150 not in archive.org), each with a screenshot.
- **The only "Webamp-like live museum" is MitPitt's** (above). Visualizations there use Butterchurn (MilkDrop), not WMP's.
- **SDK samples**: the WMP 9 Series SDK (https://archive.org/details/WMPlayer9SeriesSDK) and the WMP 10 SDK (https://archive.org/details/windows-media-player-10-sdk) contain the sample skins referenced in the docs (Tiny, logging, etc.). I did not download them; that needs your OK.

### A.4 Ground-truth tactics others used (worth copying)

- **Real WMP in CI.** GitHub `windows-2025` runners ship WMP Legacy. WMP-Web-Player's `tools/wmp/` disables the first-run wizard by policy, launches `wmplayer.exe /layout:skin.wmz`, presses "View Now" through UI Automation, reads every element's box (skin windows are class `WMP Skin Host`, named by view id, with descendants named by element id), clicks with `SetCursorPos`/`mouse_event`, and screenshots over black/white backdrops to separate keyed pixels. Audio requires a virtual audio driver (VB-Cable). **Use this to settle every [IMPL]/[INFER] item below, and to dump EQ preset gain tables and other unknowns via `theme.logString`.**
- **`wmploc.dll` resources without downloading DLLs.** discmaster.textfiles.com has extracted the resources of WMP installers found on magazine CDs: string tables (`string.txt`), RT_TEXT (type 256), RT_IMAGE (257), and more. That is how #132 and the built-in scripts below were read.

---

## Part B — Engine semantics (runtime spec)

### B.1 Package, file discovery, parsing

- A `.wmz` is a renamed ZIP of the `.wms` file, art, `.js` and other media ([DOC] `wmp/complete-code-for-simple-skin`). A `.wsz` is the same container for borders and built-ins. Exactly one skin definition file per skin ([DOC] `wmp/skin-definition-file`). [IMPL] Real archives sometimes carry several `.wms` files. Pick the one whose referenced images exist, breaking ties by size (museum). Tolerate corrupt local ZIP headers by reading the central directory (both museum and WebSkin do).
- **Encoding**: `.wms`/`.js` may be UTF-16LE with BOM, UTF-8, or ANSI/latin-1 ([IMPL], all reimplementations). Microsoft's own WMP 10 RT_TEXT scripts are UTF-16LE.
- **Tag and attribute names are case-insensitive**. The SDK convention is uppercase tags and lowercase attributes ([DOC] `wmp/skin-definition-file`). Attribute values are quoted strings, and elements must be closed or self-closed.
- **WMP's own XML parser**, not MSXML, in WMP 7.x. The WMP 7.1 string table has the parser's own error messages (IDs 500–514), including one saying the `<?XML ?>` processing instruction is unsupported ([MS-CODE] WMP 7.1 strings). WMP 9–11 keep only the skin-loader errors (550–568). Be lenient. [IMPL] Real skins contain bare `&`, mismatched-case closing tags, and duplicate attributes. WebSkin applies attributes in order, so the last one wins and an element with two `id`s answers to both. The museum keeps the first. **Last-wins is the measured WMP behaviour.**
- Root must be `<THEME>` (error 563), and its children must be `<VIEW>` (error 564) ([MS-CODE] strings 563–564, WMP 11). Only one THEME is allowed ([DOC] `wmp/skin-definition-file-structure`).
- **Script files**:
  - `VIEW.scriptFile="a.js;b.js"` is a semicolon list. It may include `res://wmploc.dll/RT_TEXT/#132` ([DOC] `wmp/view-scriptfile`, `wmp/calling-functions`).
  - A `.js` with the same base name as the `.wms` loads automatically for all views, even without `scriptFile` ([DOC] `wmp/jscript-files`, `wmp/view-scriptfile`).
  - Functions loaded into one view are **not visible in another view** ([DOC] `wmp/calling-functions`).
  - VBScript is not supported ([DOC] `wmp/jscript-files`).
  - Code should assume JScript 4.0-era features ([DOC] `wmp/using-jscript`).
  - Error 560/561 means "failed to read scriptfile". A missing file is logged, and the skin carries on ([MS-CODE]).
- **Images**: BMP (recommended), GIF (animated GIFs allowed for BUTTON `image`), JPEG and PNG ([DOC] `wmp/art-file-formats`). **Ignore image-native transparency** (GIF transparent index). Transparency is always colour-keyed via attributes ([DOC] `wmp/art-file-formats`). WMP 9+ warns when JPG is used for `transparencyColor`, `positionImage` or `mappingImage` (strings 610/622/627, [MS-CODE]). [IMPL] PNG alpha is honoured by WMP 9+ (alpha-channel PNGs exist in real skins). Never auto-key an image that already has alpha.
- **Cursors**: `.cur`/`.ani` from the package root. Paths are ignored ([DOC] `wmp/button-cursor`).
- **`res://` URLs** (`res://wmploc.dll/RT_STRING/#1998`, `res://wmploc/RT_IMAGE/#5630`, `res://wmploc/#1691`). Format: `res://module[.dll]/[type/]#id`. A string attribute whose value is a `res://…RT_STRING` URL displays that localized string, and Microsoft's own scripts assign them to `TEXT.value`/`toolTip` at run time ([MS-CODE] SRSWOW.JS, EQUALIZER.JS). RT_TEXT = resource type 256; RT_IMAGE = 257. You cannot ship `wmploc.dll`. Provide a hand-written replacement table for the few IDs skins use (B.15).
- `?WMPSkin=name` on a media URL asks WMP to use an installed skin ([DOC] `wmp/referencing-skins-in-urls`). Optional.

### B.2 Script model and scope

**Globals visible to every handler and script** ([DOC] `wmp/global-attributes`, `wmp/working-with-the-player`):

| Global | What it is |
|---|---|
| `player` | Player object (full scripting object model) |
| `theme` | THEME element (it has no `id`) |
| `view` | The *current* VIEW |
| `event` | Ambient event attributes, valid inside handlers |
| `playerApplication` | Remoted-control skins only; stub it |
| `mediacenter` | Undocumented global settings object. Microsoft's own scripts use it (B.13). |
| every element `id` | The element object. Bare name, plus VIEW ids. A VIEW id is how other views or THEME reach it. |

Equalizer, video settings and others are reached by the id the skin gives `<EQUALIZERSETTINGS id="eq"/>` ([DOC] `wmp/equalizersettings-nextpreset` example).

- **Each VIEW has its own variable scope**: views "cannot share attribute values with other views" ([DOC] `wmp/view-element`). Implement one JS realm or scope per open VIEW window, sharing only the player/media session, `mediacenter`, the equalizer and preferences. [IMPL] Switching `theme.currentViewID` rebuilds the scope (fresh globals).
- **Handler syntax.** An attribute such as `onclick`, `ondblclick`, `onmouse*`, `onkey*`, `onfocus/onblur`, `onresize`, `onendmove`, `onendalphablend`, `<attr>_onchange`, `onload/onclose/ontimer/onerror` (VIEW), `onDragBegin/onDragEnd/onPositionChange` (sliders), or `onvideostart/onvideoend` holds JScript.
  - The `JScript:` prefix is **optional and case-insensitive**. The docs' own samples omit it (`onmouseup="player.controls.currentPosition = myslider.value;"`, `value_onchange="player.settings.volume = value"`) ([DOC] `wmp/adding-a-slider`, `wmp/creating-custom-sliders`, `wmp/text-value`).
  - [IMPL] Accept a `javascript:` prefix and typos like `JSript:` (seen in Corona).
  - Multiple statements are separated by `;` ([DOC] `wmp/event-handlers`).
- **Handlers run with the element's own members in scope** (like `with(element)`):
  - `value_onchange="player.settings.volume = value"` reads the slider's own `value` ([DOC] `wmp/creating-custom-sliders`).
  - CUSTOMSLIDER's sample `value_onchange="player.settings.volume = value"` and SLIDER's `ondragend="player.controls.currentposition=value"` do the same ([DOC] `wmp/slider-foregroundprogress`).
  - MUTEBUTTON's built-in handler `player.settings.mute=down;` reads its own `down` ([DOC] `wmp/mutebutton`).
  - WMPEFFECTS's built-in `onclick="next();"` calls its own method ([DOC] `wmp/wmpeffects`).
  - `value_onchange="JScript: if (value == 100) backgroundColor = 'green';"` *writes* an own property ([DOC] `wmp/attribute-onchange`).
  - Resolution order: element members, then the view scope (ids, script globals), then globals. Assigning a bare name that the element owns writes through to the element.
- **Player-object handlers** live on the PLAYER element as attributes named after events, without an `on` prefix: `<PLAYER playStateChange="…" openStateChange="…" />` ([DOC] `wmp/player-element`, `wmp/skin-definition-file-structure`). Event arguments are exposed under their exact documented parameter names. The docs stress that capitalisation matters ([DOC] e.g. `wmp/player-player-playstatechange`). Full list in B.14.
- **Nested pseudo-elements** under PLAYER (`<CONTROLS>`, `<SETTINGS>`) accept initial property values and `<prop>_onchange` handlers, e.g. `<CONTROLS currentPosition_onchange="myslider.value = player.controls.currentPosition;"/>` ([DOC] `wmp/adding-a-slider`, `wmp/controls-element`, `wmp/settings-element`).
  - [IMPL] WebSkin also accepts `NETWORK`, `CURRENTMEDIA`, `MEDIACENTER`, `CURRENTPLAYLIST`, `DVD`, `ERROR`, `CDROMCOLLECTION`. Handlers inside nested pseudo-elements see the nested object in scope.
  - Note: a debugging sample writes `currentPosition_onchange="value=…"` on CONTROLS ([DOC] `wmp/debugging-code`).
- **Errors are swallowed.** WMP keeps running when a handler throws. Logging only happens if `HKCU\Software\Microsoft\MediaPlayer\Preferences\ScriptDebugging = 1`, which writes `<skin>_0_log.txt` beside the skin; `theme.logString` writes to that file ([DOC] `wmp/debugging-code`). [MEASURED/IMPL] WebSkin found 79 of 336 skins throw in their own scripts, and WMP silently ignored those errors. **Catch per handler, log, and continue.**

**JScript vs modern JS compatibility layer** (needed to run 2000-era scripts in a browser):

1. **COM member names are case-insensitive.** `player.Controls.Stop()`, `player.controls.stop()` and `player.controls.currentposition` are all valid ([DOC] samples use both). Element attributes are case-insensitive too (`View1.Close()`, `alphablendto`). Implement the object model behind a case-insensitive Proxy.
   - [INFER] Plain JScript variables and functions *are* case-sensitive in JScript. Museum and WebSkin both add case-insensitive aliases for script globals as a forgiving fallback, because some skins call `UpdateMetaData()` but declare `UpdateMetadata()`.
2. **A property may be read with call syntax**, e.g. `mediacenter.effectType()`, because JScript invokes IDispatch with METHOD|PROPERTYGET ([IMPL] WebSkin `JScriptCompat.cs`). Make getters callable, or rewrite `.prop()` for known property names.
3. **Parameterized property assignment**: `eq.gainLevels(i) = v` is legal in JScript and used by Microsoft ([MS-CODE] EQUALIZER.JS; [DOC] `wmp/equalizersettings-gainlevels`). V8 throws "Invalid left-hand side in assignment". Rewrite it to `eq.gainLevels(i, v)` before compiling.
4. **`function obj::event(args)`** is JScript's event-sink declaration ([IMPL] WebSkin rewrites it). Rare in skins.
5. **`for…in` over an array visits elements appended during the loop** ([IMPL] museum, Corona's timer dispatcher).
6. JScript 5.x quirks [INFER, general JScript knowledge]:
   - Function declarations inside `if` blocks are hoisted unconditionally, and the last one wins.
   - Named function expressions also bind in the enclosing scope.
   - `[1,2,].length === 3`.
   - `Date.getYear()` returns the 4-digit year for years ≥ 2000.
   - `/*@cc_on … @*/` conditional compilation is just a comment in V8, so code that only runs under `@cc_on` will not run.
   - Sloppy mode everywhere. Assigning an undeclared name creates a global.
7. **Typed attribute coercion.** Element attributes are typed (Boolean, long, float, String). Scripts routinely assign strings:
   - `myeffect.windowed = "false"`, `btnCoverArt.visible = "true"`, `btnCoverArt.alphaBlend = "0"` ([MS-CODE] WMP 9 VIZ.JS).
   - The setter must parse `"false"`/`"true"` (case-insensitive) to Booleans. A naive JS truthiness check turns `"false"` into `true`.
   - Numbers come from numeric strings.
   - Reads return typed values (Boolean/Number). [IMPL] WebSkin and Skinner both learned this the hard way.
8. **Invalid values are rejected, keeping the previous value** (no clamping, no throw), across many attributes:
   - cursor, transparencyColor, `down` ([DOC] `wmp/button-cursor`, `wmp/button-transparencycolor`, `wmp/button-down`)
   - slider `value` outside `min..max` ([DOC] `wmp/slider-value`, `wmp/customslider-value`)
   - `timerInterval` < 50 ([DOC] `wmp/view-timerinterval`)
   - mappingColor ([DOC] `wmp/buttonelement-mappingcolor`)

### B.3 Attribute value kinds and bindings

- **Literal**: string/number/bool/colour.
- **Colours**: `#RRGGBB` or one of the 140 IE/CSS named colours ([DOC] `wmp/color-reference`). Some attributes accept `none`: transparency off, or "transparent" for background colours.
- **`jscript:<expr>`** in a non-handler attribute: the expression's value becomes the attribute value. Example: `value="JScript:'line1\rline2'"` ([DOC] `wmp/text-wordwrap`). Skins use it for layout (`left="jscript:view.width-20"`).
  - [IMPL] WebSkin evaluates all `jscript:` attributes **once**, in document order, **after** the view's script files run and **before** `wmpprop` bindings are wired.
  - The museum instead re-evaluates them every 33 ms tick and writes only on change, which is more forgiving but probably not WMP.
  - **Recommend: evaluate once at load, then measure.**
- **`wmpprop:<object>.<property>`** is a **one-way live listener**. When the source property changes, the attribute is set to the new value ([DOC] `wmp/internal-events`, `wmp/listening-attributes`).
  - Sources can be Player sub-objects (`player.controls.currentPosition`, `player.settings.volume`, `player.currentMedia.duration`, `player.network.downloadProgress`, `player.status`), other elements' attributes (`mySlider.value`), or the EQ (`eq.currentPresetTitle`).
  - **It never writes back.** Built-in controls write back explicitly with `value_onchange`/`onDragEnd`; see VOLUMESLIDER and SEEKSLIDER in B.10.
  - The docs say not to use it on methods ([DOC] `wmp/internal-events`). **Yet Microsoft's own REPEATBUTTON/SHUFFLEBUTTON use `down="wmpprop:player.settings.getMode('loop')"`** ([DOC] `wmp/repeatbutton`, `wmp/shufflebutton`). Support that form and refresh it on the ModeChange event.
  - `gainLevels(n)` cannot be bound. Use `gainLevel1..10` ([DOC] `wmp/equalizersettings-gainlevels`).
  - [IMPL] Skip applying a bound `value` to a slider the user is dragging (WebSkin).
  - Bad property or object gives errors 552/553, and the binding is simply dead ([MS-CODE]).
- **`wmpenabled:player.controls.<method>` / `wmpdisabled:…`** bind a Boolean, usually `enabled`, to `player.controls.isAvailable('<method>')` (or its negation). Only methods `isAvailable` supports are valid: play, pause, stop, next, previous, fastForward, fastReverse, step, currentPosition, currentMarker, currentItem ([DOC] `wmp/internal-events`, `wmp/listening-attributes`, `wmp/controls-isavailable`). The form `wmpenabled:player.Controls.Play();` with parens and semicolon appears in docs, so strip them. Re-evaluate on every play/open state change.
- **`<attr>_onchange`** fires whenever that attribute changes, from script, binding or user ([DOC] `wmp/attribute-onchange`). Available on all elements plus EQUALIZERSETTINGS/VIDEOSETTINGS. Contrast `onPositionChange`, which fires only on user changes ([DOC] `wmp/slider-onpositionchange`).
  - [IMPL] Guard re-entrancy (WebSkin caps the depth at 8).
  - [INFER] Do not fire `_onchange` during initial attribute application.

### B.4 Element hierarchy

```
THEME (1, root; no id; theme global)
 └─ VIEW (1..n; each is its own top-level window)
     ├─ SUBVIEW (nestable in practice, see note)
     │   └─ any control (not VIEW/THEME)
     ├─ BUTTON | PLAYBUTTON STOPBUTTON PAUSEBUTTON PREVBUTTON NEXTBUTTON FFWDBUTTON REWBUTTON
     │          MUTEBUTTON REPEATBUTTON SHUFFLEBUTTON CLOSEBUTTON MINIMIZEBUTTON RETURNBUTTON IMAGEBUTTON
     ├─ BUTTONGROUP └─ BUTTONELEMENT | PLAYELEMENT STOPELEMENT PAUSEELEMENT PREVELEMENT NEXTELEMENT FFWDELEMENT REWELEMENT
     ├─ SLIDER | SEEKSLIDER VOLUMESLIDER BALANCESLIDER ; PROGRESSBAR (= SLIDER)
     ├─ CUSTOMSLIDER
     ├─ TEXT | STATUSTEXT TRACKNAMETEXT CURRENTPOSITIONTEXT DURATIONTEXT
     ├─ EDITBOX (WMP XP+)   LISTBOX/POPUP └─ ITEM (WMP XP+)   AUTOMENU (WMP 9+)
     ├─ EFFECTS | WMPEFFECTS
     ├─ VIDEO | WMPVIDEO      VIDEOSETTINGS (non-visual, XP+)
     ├─ EQUALIZERSETTINGS (non-visual)
     ├─ PLAYLIST | DROPDOWNPLAYLIST ITEMSPLAYLIST └─ COLUMN (WMP 9+)
     ├─ PLAYER (non-visual; no id) └─ CONTROLS, SETTINGS (non-visual)
     └─ PLAYERAPPLICATION (remoting only)
```

Sources: `wmp/skin-programming-reference` and the per-element pages.

- The SUBVIEW page says SUBVIEW cannot contain SUBVIEW ([DOC] `wmp/subview-element`). **That is false in practice.** Nested subviews are common and measured ([MEASURED] WebSkin `passthrough-children`, `child-zindex`). Support nesting.
- Version gates ([DOC] `wmp/new-for-windows-media-player-skins`):

| Version | Added |
|---|---|
| WMP 7.0 | Most elements |
| XP / WMP 8 | `effectCount`, `effectCanGoFullScreen` |
| WMP 9 | alphaBlend/alphaBlendTo, acc*, AUTOMENU, BALANCE/SEEK/VOLUMESLIDER, CLOSE/MINIMIZE/MUTE/REPEAT/RETURN/SHUFFLEBUTTON, COLUMN, EDITBOX, ITEM, LISTBOX, buttongroup `click`/`getButton`/`buttonCount`/hue/saturation, many EQ attributes, `THEME.playSound`, TEXT predefs, view hue/saturation, `resizeBackgroundImage`, WMPEFFECTS, WMPVIDEO |
| WMP 10 | PLAYLIST `toolbarVisible`, `itemSelected*` colours |
| WMP 11 | `bottom`, `right`, `moveSizeTo`, `slideTo`, `nineGridMargins`, `resizeImages` |

  Note: the docs list WMPEFFECTS and WMPVIDEO as WMP 9 additions on that page, but their element pages say 7.0. Implement everything regardless of version.

### B.5 Ambient attributes (all elements unless noted)

Source: `wmp/ambient-attributes` and the `wmp/ambientattributes-*` pages.

| Attribute | Type / default | Semantics |
|---|---|---|
| `id` | String, design-time only. Default `Unnamed_<type>_<n>` with a theme-wide counter. | Script name. |
| `elementType` | read-only String | Tag name. Useful in generic handlers. |
| `left`, `top` | long, 0 | Relative to the parent VIEW/SUBVIEW. Negative allowed; the parent border clips the control. |
| `width`, `height` | default 0 **or the natural size of `image`** | Smaller than the image crops it. Larger extends the **click region** beyond the image. A control **can never draw outside its parent** VIEW/SUBVIEW. |
| `right`, `bottom` (WMP 11) | long, 0 | Distance from the parent's right/bottom edge. Undefined if width/height are missing or the value is negative. |
| `visible` | Bool, true (AUTOMENU false) | `false` hides the control and **passes clicks to what is behind**. |
| `enabled` | Bool, true | Disabled controls get no mouse/keyboard ambient events and no tab stop, but still get non-input events. Not supported on SUBVIEW. |
| `zIndex` | long, 0 | See B.7. |
| `alphaBlend` (WMP 9) | 0..255, 255 | Per element. On VIEW it fades the whole window. Not for windowed controls (PLAYLIST, windowed EFFECTS, LISTBOX, POPUP, EDITBOX, windowed VIDEO). **transparencyColor is not supported together with alphaBlend.** A TEXT without `backgroundColor` that is alpha-blended **gets a black background**. |
| `passThrough` | Bool, false | Passes all mouse events to the control underneath. Not supported on VIEW, SUBVIEW, PLAYLIST (but see [MEASURED] in B.8). |
| `horizontalAlignment` | left \| right \| center \| stretch, default left | Resize behaviour, B.6. |
| `verticalAlignment` | top \| bottom \| center \| stretch, default top | Resize behaviour, B.6. |
| `clippingColor` | default **"Auto" = pixel (0,0)** | Region of `clippingImage`, or of `backgroundImage` for VIEW/SUBVIEW, that is transparent **and non-clickable**. Not on PLAYLIST. |
| `clippingImage` | image | Shape mask for a control. Not on PLAYLIST, VIEW, SUBVIEW. Ignored by windowed VIDEO/EFFECTS. Should match the control's image size. |
| `tabStop` | Bool, true (AUTOMENU and TEXT: false) | Tab order = document order. Not applicable to EFFECTS. |
| `accName` (default = id), `accDescription`, `accKeyboardShortcut` | String | Accessibility only. Buttons default to "Spacebar or Enter", sliders to the arrow keys. |
| `nineGridMargins` (WMP 11) | "l,t,r,b" | Needs `resizeImages=true`. 3×3 scaling with fixed corners. |
| `resizeImages` (WMP 11) | Bool | Images scale with the control's size. |

Ambient methods:
- `moveTo(left, top, ms)`: **linear** motion.
- `slideTo(x, y, ms)` (WMP 11): accelerates from 0, decelerates to 0.
- `moveSizeTo(x, y, w, h, ms, fSlide)` (WMP 11).
- `alphaBlendTo(alpha, ms)` (WMP 9).

Events: `onendmove` after a move, `onendalphablend` after a fade (B.9).

### B.6 Layout and resizing

- **Coordinates** are integer pixels relative to the parent VIEW/SUBVIEW. The VIEW size is `width`/`height` if given, otherwise the background image size.
  - [IMPL] A VIEW without size or background is sized by its content (museum).
  - [IMPL] `-1` means "background-sized".
- **Clipping**: every control is clipped to its parent's box ([DOC] `wmp/ambientattributes-height`/`width`). [MEASURED] WMP shapes the window from the backgrounds, so anything a control draws over a background hole is cut. [IMPL] A SUBVIEW with an explicit width and height clips its children. A SUBVIEW sized only by its art may not (museum: "open container" skins hang children outside). Measure before relying on either.
- **Alignment is applied when the VIEW or parent SUBVIEW is resized**, as a delta from the authored size ([DOC] `wmp/ambientattributes-horizontalalignment`/`verticalalignment`):

| Value | Behaviour |
|---|---|
| left/top (default) | Keep the distance to the left/top edge. |
| right/bottom | Keep the distance to the right/bottom edge (`left += Δwidth`). |
| center | Keep position relative to the parent's centre. |
| stretch | Keep both margins (`width += Δwidth`). Images do **not** scale unless the control is resizable (`resizeImages`, a resizable background, sliders and TEXT naturally). For a non-resizable control only the **clickable region** stretches, unless bounded by `clippingImage`. |

  [IMPL] Track the delta, never a captured margin, so script moves are not fought. Centre snaps once, then follows the delta.
- **Resizable views**:
  - `VIEW.resizable` is read-only and defaults to `titleBar`.
  - Frameless views resize only via `view.size(edge)` called from `onmousedown`. `edge` is one of top, right, bottom, left, topright, bottomright, bottomleft, topleft. The engine then tracks the mouse until release, honouring `minWidth`/`minHeight`/`maxWidth`/`maxHeight` (0 = unlimited) ([DOC] `wmp/view-size`, `wmp/view-resizable`, `wmp/view-minwidth`…).
  - Scripts may also set `view.width`/`view.height` directly. [IMPL] The top-left stays fixed.
  - `backgroundTiled` repeats the background in both axes ([DOC] `wmp/view-backgroundtiled`).
  - `resizeBackgroundImage=true` scales the background to width/height (WMP 9) ([DOC] `wmp/view-resizebackgroundimage`).
  - [IMPL] A tiled SUBVIEW's default size is one tile.
- **Window placement and dragging**:
  - `theme.openViewRelative(id, left, top)` places a new view relative to the skin's top-left on first open; afterwards the last user position is remembered ([DOC] `wmp/theme-openviewrelative`).
  - [MEASURED/IMPL, every reimplementation] A frameless VIEW is **dragged by pressing anywhere that is not an interactive control** (background or plain subview art).
  - [IMPL] Keep at least part of the window on-screen.

### B.7 Z-order

([DOC] `wmp/ambientattributes-zindex`, `wmp/primary-images`)

- A VIEW or SUBVIEW **background bitmap has a fixed z of 0**. Controls default to z 0 and draw **above** the background. Ties are broken by **document order**: later draws on top. To put a control behind its container's background, use a negative `zIndex`.
- **VIEW/SUBVIEW `zIndex` is absolute; a control's `zIndex` is relative to its containing VIEW/SUBVIEW.** BUTTONELEMENTs use their BUTTONGROUP's z.
- [MEASURED] A child SUBVIEW whose zIndex is below its parent's draws **behind the parent's picture**. A child without a zIndex, or a button, stays above.
- [IMPL] The museum re-expresses a nested subview's z as `ownZ − parentZ` (Xbox `screenCover`, Gorillaz `head` depend on it). It also offsets root-level controls by the VIEW's own z (Trinity's shadow subviews at z 1/−3 under `MAIN.png` at z 2).
- **Windowed** VIDEO (the default, `windowless=false`) and **windowed** EFFECTS (`windowed=true`) are always topmost and ignore anything covering them; zIndex, clippingImage and passThrough do not apply to them ([DOC] `wmp/video-windowless`, `wmp/effects-windowed`). [MEASURED] Visualizations and video were never colour-keyed with the skin.
- PLAYLIST and BROWSER do not support zIndex ([DOC]).

### B.8 Transparency, clipping, window shape, hit testing

**Colour keys**

- `transparencyColor` on BUTTON, BUTTONGROUP, SLIDER, CUSTOMSLIDER, VIEW and SUBVIEW makes matching pixels of *that element's images* see-through ([DOC] `wmp/button-transparencycolor`, `wmp/buttongroup-transparencycolor`, `wmp/view-transparencycolor`).
  - Values: `Auto` (pixel 0,0), any colour, or `None`. The BUTTONGROUP default is None.
  - **The transparent area is still clickable** ("The BUTTON will still receive clicks on the transparent region"). Only `clippingImage` removes clickability.
- `clippingColor` defaults to `Auto`, the pixel at (0,0). It marks regions of `clippingImage`, or of the VIEW/SUBVIEW `backgroundImage`, that are **transparent and not clickable**. Multiple disjoint regions are allowed ([DOC] `wmp/ambientattributes-clippingcolor`).
  - The standard non-rectangular window recipe: `<VIEW clippingColor="#CCCC00" backgroundImage="bg.bmp" titleBar="false">` ([DOC] `wmp/start-with-theme-and-view`).
  - The desktop shows through *anywhere that colour appears* in the art ([DOC] `wmp/creating-the-primary-art-file`).
- [MEASURED, WebSkin, WMP 9+ layered window] **Window-level colour key.**
  - A VIEW's `clippingColor` and `transparencyColor` cut **every pixel of that colour in the composed window, whichever element drew it**.
  - A SUBVIEW's `transparencyColor` opens holes only where it has no backing, so a button painted in that colour over such a hole is cut too.
  - A frameless window's empty background is filled with magenta (#FF00FF) and keyed out, so **pure magenta drawn anywhere becomes a hole**.
  - [INFER] On WMP 7/8 the shape came from `SetWindowRgn` regions computed from backgrounds, with similar results for backgrounds but not for child art. Target WMP 9+ behaviour.
- [MEASURED, WebSkin] A SUBVIEW's `clippingColor` (without `clippingImage`) cuts its background into the subview's shape, **which also clips its children**.
- [IMPL, museum] A windowless EFFECTS is masked by the art painted beneath it (screen-shaped visualizer areas), and by an ancestor's clipping region.
- **Backgrounds**:
  - `VIEW.backgroundColor` defaults to `white`; `SUBVIEW.backgroundColor` to `none` ([DOC] `wmp/view-backgroundcolor`, `wmp/subview-element`).
  - [IMPL, museum] The colour paints only when there is no `backgroundImage`.
  - Hue/saturation shifting (`backgroundImageHueShift` 0..360, `backgroundImageSaturation` 0..2, default 1; BUTTONGROUP `hueShift`/`saturation`) applies **only to 8-bit (palettized) BMPs** ([DOC]). Implement it as a palette transform when the source BMP is 8-bit.

**Hit testing**, topmost first:

1. Skip `visible=false` (and descendants).
2. Skip `passThrough=true`.
3. Disabled BUTTONs let clicks through. [MEASURED] QuickSilver layers disabled buttons over real ones.
4. `alphaBlend` 0 or 1 still **blocks** clicks ([MEASURED] `faded-parts`).
5. EFFECTS **blocks** clicks whether windowed or not, faded or not ([MEASURED] `visualizers`, `faded-visualizers`). An EFFECTS inside a passThrough SUBVIEW lets them through ([MEASURED] `passthrough-visualizers`).
6. A passThrough SUBVIEW with a fill still passes clicks. passThrough does **not** propagate into nested subviews. A button inside a passThrough subview takes **no** click. A child's own `passThrough="false"` does **not** override the parent ([MEASURED] `passthrough-children`, `passthrough-inherited`).
7. A BUTTON with no picture, or a missing one, is **192×192** and clickable across that area ([MEASURED] `pictureless-buttons`). Per the docs, a missing image shows the "red-x" default image ([DOC] `wmp/button-image`). If `image` is unset but width/height are set, the control shows the art directly behind it ([DOC] `wmp/button-image`).
8. BUTTONGROUP: the pixel of `mappingImage` under the cursor must **exactly** equal a child's `mappingColor` (B.10).
9. Areas of a VIEW/SUBVIEW background keyed by `clippingColor` are not clickable. Clicks there fall through to the desktop.

**Mouse events**

- `onmouseover` fires on first entry; `onmouseout` on leaving ([DOC]).
- [MEASURED/IMPL, WebSkin] `onmouseout` does **not** fire on a container when the pointer moves onto one of its children (Revert fades its window on the view's `onmouseout`).
- Order: `onmousedown` → `onmouseup` → `onclick` (→ `ondblclick` on double click).
- `event.button` uses 0/1/2/3 (left = 1).
- The pressed element captures the mouse until release. Its hover state tracks whether the pointer is still inside.
- `onclick` is not raised for PLAYLIST, POPUP, LISTBOX, windowed VIDEO, or windowed EFFECTS ([DOC] `wmp/onclick`). EDITBOX supports all ambient handlers except `onclick` ([DOC] `wmp/editbox-element`).

**Keyboard and focus**

- `onkeydown`/`onkeyup`/`onkeypress` (not PLAYLIST or EFFECTS). `event.keyCode` holds the ASCII code ([DOC] `wmp/event-keycode`).
- `onfocus`/`onblur` (not EFFECTS or POPUP). `event.toElement` is set only for onblur ([DOC] `wmp/event-toelement`).
- `view.focusObjectID` gets or sets focus at run time ([DOC] `wmp/view-focusobjectid`).

**The `event` object** ([DOC] `wmp/ambient-event-attributes`)

| Member | Meaning |
|---|---|
| `x`, `y`, `clientX`, `clientY` | Relative to the application window (the VIEW) |
| `offsetX`, `offsetY` | Relative to the element firing the event |
| `screenX`, `screenY` | Absolute |
| `screenWidth`, `screenHeight` (WMP 9) | Available screen size; spans all monitors |
| `altKey`, `ctrlKey`, `shiftKey` | Modifier state |
| `button` | 0/1/2/3 |
| `keyCode` | ASCII code |
| `srcElement` | Element that fired the event |
| `fromElement` | Element the event came from |
| `toElement` | Set only on blur |

[IMPL, WebSkin] Undocumented extras seen in skins: `wheelDelta`, `cancelBubble`, `returnValue`, `screenLeft/Top`, `fullScreenWidth/Height`. Microsoft's WMP 11 skin passes `event` into its own functions, e.g. `ffTimerInitialTick(e)` testing `e.button == 1` ([MS-CODE] RT_TEXT #143).

**Tooltips**: `upToolTip`/`downToolTip` (buttons) or `toolTip`, at most 1024 chars; `""` means none ([DOC]). TEXT shows its full value as a tooltip when truncated or word-wrapped and no `toolTip` is set ([DOC] `wmp/text-tooltip`).

**Cursors**: `system` (default), `hand`, `help`, `sizeall`, `sizenesw`, `sizens`, `sizenwse`, `sizewe`, `uparrow`, or a `.ani`/`.cur` file. **CUSTOMSLIDER defaults to `hand`**, IMAGEBUTTON to `Hand` ([DOC]).

### B.9 Animation, timers, events

- **`moveTo(left, top, ms)`** animates linearly to the target. When it finishes, the element fires `onendmove` ([DOC] `wmp/ambientattributes-moveto`, `wmp/onendmove`).
  - **Microsoft uses zero-distance `moveTo` as a one-shot timer.** For example, `x.moveTo(x.left, x.top, 25)` with an `onendmove` handler that advances a CUSTOMSLIDER frame and re-arms itself (WMP 11 play-state icon), and `moveTo(left, top, 10)` to defer work out of `onload` ([MS-CODE] RT_TEXT #143, #4003).
  - **`onendmove` must fire after `ms` even when the position does not change.**
  - [INFER] A new move cancels the old one and starts from the current position.
- **`slideTo` / `moveSizeTo(fSlide=true)`** (WMP 11) ease in and out. [INFER] Use `(1-cos πt)/2`.
- **`alphaBlendTo(alpha, ms)`** (WMP 9) fades, then fires `onendalphablend` ([DOC]). Microsoft also uses `alphaBlendTo(0, 50/1000)` on an invisible element as a timer for press-and-hold fast-forward ([MS-CODE] #143). Fire it even when already at the target alpha.
- **View timer**: `VIEW.timerInterval` defaults to 1000 ms. 0 means off. Values ≥ 50 are accepted. Values from 1 to 49 (and negatives) raise an error and **keep the previous value**. **The timer only runs if the VIEW has an `ontimer` handler** ([DOC] `wmp/view-timerinterval`, `wmp/view-ontimer`).
  - [IMPL] Inside the view's own handlers, bare `timerInterval` refers to the view's property. Morpheleon changes it from inside `ontimer`.
- **VIEW events** ([DOC] `wmp/view-element`):
  - `onload`: first display.
  - `onclose`: about to close. Skins save preferences here.
  - `ontimer`.
  - `onerror`: player errors when `settings.enableErrorDialogs=false`. Use `theme.showErrorDialog()` only inside the error handler; WMP 9+ clears the skin's error queue after the error event ([DOC] `wmp/theme-showerrordialog`).
  - `onresize` (ambient) when a control or view resizes.
- **Animated GIFs** play their own frames.
  - [MEASURED] A frame shows for its delay rounded **up** to WMP's 1/64 s tick, with at least 3 ticks: 0–40 ms delays all show for about 47 ms (`gif-timing`).
  - [MEASURED/IMPL] One-shot GIFs (loop count 1) end on their last frame, which is often transparent and uncovers what is underneath (Kenwood, Blinx, STALKER intros).
- **Script frame sequences**: skins animate by assigning numbered images (`sv.backgroundImage = "f" + n + ".png"`) on timer ticks, at up to 50 ms intervals. Preload or keep the old frame until the new one decodes (museum).

### B.10 Elements

#### THEME
([DOC] `wmp/theme-element` and `wmp/theme-*`)

Attributes: `author`, `authorVersion` (read-only), `copyright`, `title`, `version` (always reads 1.0), `currentViewID` (read/write; the initial view can be set on `<THEME currentViewID="…">`; setting it closes the current view and opens the named one). [IMPL] Real skins also put `id` on THEME. Ignore it, or use it as the skin id.

Methods:
- `openView(id)`: opens a VIEW in a **new window**. [IMPL] If already open, focus it.
- `openViewRelative(id, left, top)`: the doc's syntax line mistakenly says `openView`.
- `closeView(id)`.
- `loadPreference(key)` → String. **Returns `"--"` when the key is unset** ([MS-CODE] WMP 9 EQUALIZER.JS tests `st=='--'`; museum agrees).
- `savePreference(key, value)`: stored as strings in the registry. The total size of all preferences is limited to **4048 characters**, and names/values **may not contain `;`**; a violation is an error and nothing is saved ([MS-CODE] strings 567/568). [INFER] Scope is per skin, persisted across runs. Use localStorage keyed by skin id. [IMPL] The museum stores booleans as `"True"`/`"False"`. [INFER] The real result depends on how WMP coerces the VARIANT: JScript `String(true)` gives "true", while VARIANT_BOOL → BSTR gives "True" with VARIANT_ALPHABOOL and "-1"/"0" without it. Measure it, and compare case-insensitively in the meantime.
- `openDialog('FILE_OPEN', 'FILES_ALLMEDIA')`: a **synchronous** modal file picker returning a URL, or `""` if cancelled ([DOC] `wmp/theme-opendialog`; the guide also uses `'FILES_ALL'`). A browser picker is async. The museum returns a placeholder token that claims the result when assigned to `player.URL`; copy that idea.
- `playSound(file)`: WAV only, played by the OS independent of the player's volume and mute (WMP 9) ([DOC] `wmp/theme-playsound`). [IMPL] Some skins ship Microsoft ADPCM WAVs that browsers cannot decode; transcode them.
- `logString(msg)`.
- `showErrorDialog()`.
- `theme.loadString("res://…")` is used heavily by Microsoft's own scripts ([MS-CODE]). Implement it with a res-string table.

No event handlers on THEME.

#### VIEW
([DOC] `wmp/view-element`, `wmp/view-*`)

- Every VIEW is a **separate top-level window** with its own script scope.
- **Its own `visible` attribute is ignored**; show and hide windows by opening and closing views ([MEASURED/IMPL] Gnome ships `<VIEW visible="false">`).
- Closing the last or primary view exits skin mode (CLOSEBUTTON → `view.close()`, which "closes the view and shuts down" WMP; [DOC] `wmp/adding-the-close-buttonelement`).

| Attribute | Notes |
|---|---|
| `backgroundImage` | |
| `backgroundColor` | white |
| `backgroundTiled` | |
| `backgroundImageHueShift` / `backgroundImageSaturation` | |
| `resizeBackgroundImage` | |
| `transparencyColor` | |
| `clippingColor` | ambient |
| `titleBar` | **Default true.** Read-only from script. Skins set `titleBar="false"` for freeform windows. With a title bar, WMP shows a normal captioned, resizable frame titled by `VIEW.title`, plus the menu bar. |
| `title` | Max 255 chars, design-time |
| `category` | All \| Radio \| CD \| DVD \| Music \| Video |
| `resizable` | Read-only, defaults to `titleBar` |
| `min/maxWidth/Height` | |
| `scriptFile` | |
| `timerInterval` | |
| `focusObjectID` | |

Methods: `close()`, `minimize()`, `maximize()`, `restore()`, `returnToMediaCenter()` (back to full mode; RETURNBUTTON), `size(edge)`.

[DOC] If content contains video and the skin has **no VIDEO element**, WMP returns to full mode and the skin is not displayed (`wmp/skin-definition-file-structure`). A web runtime should instead show video in an EFFECTS area or ignore it.

#### SUBVIEW
([DOC] `wmp/subview-element`)

- Attributes: `backgroundImage`, `backgroundColor` (default none), `backgroundTiled`, `backgroundImageHueShift`/`Saturation`, `resizeBackgroundImage`, `transparencyColor`, plus ambient attributes (not `enabled`).
- The docs list only `onendmove` and `onresize` handlers. [IMPL] Skins attach `onmousedown` etc. to subviews; support all ambient handlers.
- Typical use is drawers: `moveTo` plus `visible`.
- [IMPL] Subviews named `X` and `X_closed_unit` signal an author convention, not WMP semantics.

#### BUTTON and predefined buttons
([DOC] `wmp/button-element`, `wmp/button-*`)

Attributes:
- `image` (animated GIF allowed), `hoverImage`, `downImage`, `hoverDownImage`, `disabledImage`.
- `down` (read/write; ignored unless `sticky`), `sticky` (toggle button).
- `tiled` (repeat the image across the box), `transparencyColor` (no default), `upToolTip`, `downToolTip`, `cursor`.

**Image state machine** (fallbacks per the docs):

| State | Image used |
|---|---|
| up | `image` |
| hover (up) | `hoverImage` → `image` |
| down (sticky down, or pressed) | `downImage` → `image` |
| hover + down | `hoverDownImage` → `downImage` → `image` |
| disabled | `disabledImage` (fallback unspecified; use `image`) |

Oversize images are cropped to the box. An image that fails to load shows a red X.

**Sticky ordering.** On click of a sticky button, `down` toggles **before** `onclick` runs. Built-ins rely on this: MUTEBUTTON's `onclick` is `player.settings.mute=down;`, REPEATBUTTON's is `player.settings.setMode('loop',down);` ([DOC] `wmp/mutebutton`, `wmp/repeatbutton`). Setting `down=true` on a non-sticky button is ignored ([DOC] `wmp/button-down`).

**Predefined BUTTONs.** These are normal BUTTONs with default attributes. **Any attribute you specify overrides the default, including `onclick`.** [IMPL] The built-in action is just a default `onclick` and must not run in addition to the skin's own; this was a measured bug fix in the museum. Tooltips are localized.

| Tag | Defaults |
|---|---|
| PLAYBUTTON | onclick `player.controls.play()`, tip Play, cursor system, `enabled="wmpenabled:player.controls.play"` |
| PAUSEBUTTON | same pattern with `pause` |
| STOPBUTTON | same pattern with `stop` |
| PREVBUTTON | same pattern with `previous` |
| NEXTBUTTON | same pattern with `next` |
| FFWDBUTTON | `fastForward`; tip "Fast Forward" |
| REWBUTTON | `fastReverse`; tip "Fast Reverse" |
| MUTEBUTTON | onclick `player.settings.mute=down;`, tips Mute/Sound, `down="wmpprop:player.settings.mute"`, sticky |
| REPEATBUTTON | onclick `setMode('loop',down)`, tips "Turn Repeat On"/"Turn Repeat Off", `down="wmpprop:player.settings.getMode('loop')"`, sticky |
| SHUFFLEBUTTON | same as REPEATBUTTON with `'shuffle'` |
| CLOSEBUTTON | onclick `view.close();`, tip Close |
| MINIMIZEBUTTON | onclick `view.minimize();`, tip Minimize |
| RETURNBUTTON | onclick `view.returnToMediaCenter();`, tip "Return to Full Mode" |
| IMAGEBUTTON | cursor Hand only |

#### BUTTONGROUP and BUTTONELEMENT
([DOC] `wmp/buttongroup-*`, `wmp/buttonelement-*`, `wmp/mapping-images`, `wmp/simple-art-example`)

**Group attributes**
- `mappingImage` (**required**, same size as the art; avoid JPG).
- `image`, `hoverImage`, `downImage`, `hoverDownImage`, `disabledImage`. All are full-size sheets aligned with the map. Fallbacks: down → image; hover → image; hoverDown → down → image.
- `transparencyColor` (default None), `hueShift`, `saturation` (8-bit BMP only).
- `cursor`: applies to all buttons.
- `radio`: all children become sticky, and at most one is down.
- `showBackground` (default false).
- `buttonCount` (read-only).
- Methods `getButton(i)`, `click(i)` (WMP 9).
- The group supports ambient attributes and handlers. Its box defaults to the image size. [INFER] The group's `left`/`top` offset the map and art.

**Element attributes**
- `mappingColor` (required). An invalid colour means the element is never activated.
- `upToolTip`, `downToolTip`, `down`, `sticky`, `cursor`, `index` (read-only), `click()`.
- Ambient attributes **only `enabled` and `tabStop`**, plus ambient handlers. No geometry; geometry comes from the map. BUTTONELEMENTs use the group's zIndex; per-button alphaBlend is not supported.

**Painting**
- Each button paints **its own mapped region**: the pixels of the group map equal to its `mappingColor`, cut from the group sheet for its current state (image, hover, down, hoverDown, disabled). The docs describe this as showing "the appropriate portion of the button group downImage".
- With `showBackground=false` (default), only regions belonging to *assigned* mapping colours are drawn from `image`; the rest of the group draws nothing. With `true`, the whole `image` is drawn behind the buttons.
- [IMPL, museum] Swapping the whole sheet to `hoverImage` lights every button at once, which is wrong.

**Hit test**
- Exact colour match on the map pixel. A pixel whose colour no child claims is not a button.
- [INFER] Such a click falls through to whatever is underneath.
- The first child with a given colour wins.

**Predefined BUTTONELEMENTs**: PLAYELEMENT (the docs' slug is `playerelement`), PAUSEELEMENT, STOPELEMENT, PREVELEMENT, NEXTELEMENT, FFWDELEMENT, REWELEMENT. Same defaults as the matching BUTTONs, including `enabled="wmpenabled:…"`.
- Note: the BUTTONELEMENT overview says REWELEMENT calls `player.controls.rewind`, but its own page says `fastReverse`. Use `fastReverse`.

#### TEXT
([DOC] `wmp/text-element`, `wmp/text-*`)

| Attribute | Default / notes |
|---|---|
| `value` | String. `&#13;` or `\r` forces line breaks; `\r` requires a `jscript:'…'` literal |
| `fontFace` | Missing fonts fall back to the system font. Tahoma is WMP's default UI font ([MS-CODE] string 2100) |
| `fontSize` | **Points**, default **10**. [MEASURED] Rounded to whole pixels; pt→px at 96 DPI |
| `fontStyle` | Bold Italic Underline Strikeout Normal, space-separated; **Normal overrides all others**. `hover*` and `disabled*` variants fall back to the base value |
| `foregroundColor` | **black** |
| `backgroundColor` | **none** (transparent). Paints the control's box, or the text box if no size |
| `hoverForegroundColor`, `hoverBackgroundColor`, `disabledForegroundColor`, `disabledBackgroundColor` | Fall back to the base values |
| `justification` | Left \| Right \| Center. Horizontal only |
| `wordWrap` | false. Ignored without `width`. Wraps between words; a word longer than the width is clipped on its own line |
| `scrolling` | false |
| `scrollingAmount` | 6 px per step |
| `scrollingDelay` | 85 ms; min 30, values below fall back to the default |
| `scrollingDirection` | Left \| Right. Two-space gap before the repeat; `justification` sets the start position |
| `fontSmoothing` | false (ClearType when on) |
| `textWidth` | Read-only measured pixel width |
| `toolTip` | |
| `cursor` | |

- **Auto size**: no `width` means width = text width; no `height` means one line.
- **Overflow**: when the text does not fit, it is cropped **with an ellipsis**, and the full text becomes the tooltip.
- [IMPL] Vertical alignment is top.
- `tabStop` defaults to false.
- An alpha-blended TEXT with no `backgroundColor` draws on black.

Predefined:
- STATUSTEXT: `value="wmpprop:player.status"`
- TRACKNAMETEXT: `wmpprop:player.currentMedia.name`
- CURRENTPOSITIONTEXT: `wmpprop:player.controls.currentPositionString`, `justification=right`
- DURATIONTEXT: `wmpprop:player.currentMedia.DurationString`, right-justified
- All have `tabstop=true`.
- [IMPL] WebSkin also accepts METADATATEXT.

#### SLIDER, PROGRESSBAR and predefined sliders
([DOC] `wmp/slider-*`; PROGRESSBAR "is identical to the SLIDER element", `wmp/progressbar-element`)

| Attribute | Default / notes |
|---|---|
| `min` | 0 (float) |
| `max` | 100 (float); must be > min (errors 630/631) |
| `value` | Float, default min. **A value outside min..max is ignored**, with no clamping and no change |
| `direction` | horizontal (min on the left) \| vertical (**min at the bottom**) |
| `backgroundImage`, `foregroundImage` | Optional. Hover variants: `backgroundHoverImage` → background, `foregroundHoverImage` (the doc says it falls back to *backgroundImage*, which looks like a doc slip; use foregroundImage). `disabledImage`: when disabled no foreground is drawn; fallback is backgroundImage |
| `thumbImage`, `thumbHoverImage`, `thumbDownImage`, `thumbDisabledImage` | **No thumbImage means the slider is non-interactive** |
| `backgroundColor`/`backgroundEndColor`, `foregroundColor`/`foregroundEndColor` | Gradient fills. `foregroundColor` default **white**. `disabledColor` |
| `slide` | Default true: the foreground image is pulled along by the thumb. false: the foreground is revealed in place |
| `tiled` | **Default true**: background/foreground images repeat along the direction |
| `borderSize` | Default 0. Px reserved at both ends: the thumb travel limits and the non-tiled caps of a tiled background |
| `useForegroundProgress` / `foregroundProgress` | 0–100 %; the thumb is constrained to the progress area (download progress) |
| `transparencyColor` | |
| `toolTip` | |
| `cursor` | |

Geometry:
- **The thumb is centred on the value position** and centred across the narrow dimension. A thumb larger than the control has its ends cut off.
- With `borderSize=0`, only half the thumb is visible at the extremes. Set `borderSize` ≥ thumb width / 2 to avoid that.
- The foreground (colour or image) covers the background from the min end up to the thumb centre.

Events:
- `onDragBegin` and `onDragEnd` (left button).
- `onPositionChange` (user changes only).
- `value_onchange` (all changes).

Seeking idiom: SEEKSLIDER writes `currentPosition` in `onDragEnd`.

Predefined:

| Tag | Defaults |
|---|---|
| SEEKSLIDER | tip Seek, `min=0`, `max="wmpprop:player.currentMedia.duration"`, `value="wmpprop:player.controls.currentPosition"`, `onDragEnd="jscript:player.controls.currentPosition=value;"`, `useForegroundProgress=true`, `foregroundProgress="wmpprop:player.network.downloadProgress"` |
| VOLUMESLIDER | tip Volume, 0–100, `value="wmpprop:player.settings.volume"`, `value_onchange="player.settings.volume=value; player.settings.mute=false;"` |
| BALANCESLIDER | tip Balance, −100..100, `value="wmpprop:player.settings.balance"`, `value_onchange="player.settings.balance=value;"` |

**Ordering gotcha.** SEEKSLIDER's `max` arrives by binding. A `value` binding that fires before `max` updates (new, longer track) is *rejected* by the range rule. [INFER] Re-apply value bindings after a min/max change.

[IMPL] Keyboard: arrows change the value (accKeyboardShortcut default text). The wheel is not documented.

#### CUSTOMSLIDER
([DOC] `wmp/customslider-*`, `wmp/creating-custom-sliders`)

- `image` (**required**) is a strip of N sub-images laid out horizontally *or* vertically. **Each sub-image is exactly the size of `positionImage`**, so the strip length must be an exact multiple of it (error 621).
- `hoverImage`, `downImage` and `disabledImage` are optional strips with the same layout, falling back to `image`.
- `positionImage` (**required**, never drawn) is a **greyscale region map**:
  - There are N regions, one per sub-image. Their grey levels step evenly from black (#000000) for the first to white (#FFFFFF) for the last; the step is 255/(N−1), rounded. Example: 6 regions = 0, 51, 102, 153, 204, 255.
  - **Any non-grey pixel (R≠G≠B) is not clickable.**
  - Clicking (or dragging over) a region **shows that sub-image and sets the value accordingly**.
- **Value mapping** [INFER, consistent with WebSkin]: `value = min + (gray/255)·(max−min)`. Displayed frame index = `round((value−min)/(max−min)·(N−1))`. Knobs often use smooth gradients rather than N discrete steps; this formula handles both.
- `min` 0, `max` 100, `value` default min (out of range is rejected), `transparencyColor`, `toolTip`.
- `cursor` defaults to **hand**.
- Events: `onDragBegin`, `onDragEnd`, `onPositionChange` (user only), `value_onchange`.
- [IMPL] Some skins (Windows XP MCE seek bar) lay the strip out vertically. Detect the orientation from the dimensions.
- Microsoft also drives CUSTOMSLIDER purely as a **frame animator**: setting `max`, `value` and even `image`/`positionImage` from script ([MS-CODE] #143). So `positionImage` and `image` must be reassignable at run time.

#### EFFECTS and WMPEFFECTS
([DOC] `wmp/effects-*`, `wmp/adding-visualizations`)

| Member | Semantics |
|---|---|
| `allowAll` | Default true: cycle every registered visualization. false: only those "appearing within EFFECTS tags" (undocumented child syntax; [INFER] rare) |
| `currentEffect` | The viz object itself. Scripts set custom properties on it, e.g. `currentEffect.foregroundColor`, and Bars' `levelColor`/`peakColor` ([MS-CODE] VIZ.JS) |
| `currentEffectType` | Read/write. The registry key name: "Bars", "Battery", "Alchemy", "Spikes", "Dotplane" (Particle), "Plenoptic", "Ambience", "WMPVis" (Musical Colors) |
| `currentEffectTitle` | Display name, e.g. "Bars and Waves" |
| `currentPreset` | 0-based, default 0 |
| `currentPresetTitle` | |
| `currentEffectPresetCount` | |
| `effectCount` (XP) | |
| `effectType(i)`, `effectTitle(i)` (WMP 9) | By registry index |
| `effectCanGoFullScreen` (XP) | |
| `effectHasPropertyPage` | |
| `fullScreen` | Runtime only; needs media playing or paused |
| `windowed` | Design-time, default false. Windowed = always on top, rectangular, not covered |

Methods:
- `next()`: next preset, rolling into the next visualization. Wraps from the last preset of the last viz to the first of the first.
- `previous()`: mirror image of `next()`.
- `nextEffect()` / `previousEffect()`: first preset of the next/previous viz in authoring order.
- `nextPreset()` / `previousPreset()`: wrap within the current viz.
- `settings()`: property page.

[MS-CODE/IMPL] Order of visualizations: WMP enumerates registry keys in case-insensitive order: Alchemy, Ambience, Bars, Battery, Dotplane, Plenoptic, Spikes, WMPVis. So **Particle comes after Battery**.

WMPEFFECTS defaults: `horizontalAlignment=stretch`, `verticalAlignment=stretch`, `width=250`, `height=200`, `tabStop=false`, `onclick="next();"`. Its initial preset follows the user's View → Visualizations choice, which is global. [IMPL] WebSkin: default viz is Bars.

[DOC/IMPL] Clicks: EFFECTS blocks clicks (B.8). Windowless EFFECTS can be shaped by a `clippingImage` (e.g. a circle).

#### EQUALIZERSETTINGS
Covered in B.12.

#### VIDEO, WMPVIDEO, VIDEOSETTINGS
([DOC] `wmp/video-*`, `wmp/videosettings-*`)

VIDEO:

| Attribute | Default / notes |
|---|---|
| `backgroundColor` | none: transparent when no video |
| `maintainAspectRatio` | true |
| `shrinkToFit` | true |
| `stretchToFit` | false |
| `zoom` | 100 %; ≤100 without width/height; not with fullScreen |
| `fullScreen` | Runtime only, after a file loads. Esc exits |
| `windowless` | Design-time, **default false**: windowed, always on top, uncoverable. true = clippable, shaped and coverable |
| `toolTip`, `cursor` | |

Events: `onvideostart`, `onvideoend`. [IMPL] Fire `onvideostart` only when the surface has width > 0.

WMPVIDEO: `backgroundColor=black`, stretch/stretch alignment, follows View → Video Size.

VIDEOSETTINGS: `brightness`, `contrast`, `hue`, `saturation` are longs −127..127, default 0. `reset()`, plus `_onchange` handlers. [IMPL] Maps to CSS filters (`1+v/127`, `hue-rotate(v/127·180deg)`).

#### PLAYLIST, COLUMN, DROPDOWNPLAYLIST, ITEMSPLAYLIST
([DOC] `wmp/playlist-element` and children)

A windowed Win32-style list view. It does not support alphaBlend, zIndex, clippingColor or passThrough, and mouse ambient handlers do not apply.

Attributes:
- `playlist` (Playlist object), `columns`, `columnOrder`, `columnsVisible`, `columnCount`.
- `allowColumnSorting`, `allowItemEditing`, `checkboxesVisible`.
- `dropDownVisible`, `dropDownList`, `dropDownImage`, `dropDownBackgroundImage`, `dropDownToolTip`, `editButtonVisible`, `toolbarVisible` (WMP 10), `playlistItemsVisible`.
- Colours: `backgroundColor`, `foregroundColor`, `itemPlayingColor`, `itemPlayingBackgroundColor`, `itemSelected*` (WMP 10), `itemErrorColor`, `disabledItemColor`, `statusColor`, `statusTextColor`.
- `backgroundImage`, `hueShift`, `saturation`, `leftStatus`, `rightStatus`, `itemCount`, `itemMedia(i)`, `itemPlaylist(i)`, `copying`.

Methods: selection/checked get and set (incl. `…2` variants), `moveSelectedUp/Down`, `deleteSelected`, `deleteSelectedFromLibrary`, `addSelectedToPlaylist`, `sortColumn`, `setColumnWidth`, `setColumnResizeMode`, `copy`/`abortCopy`.

COLUMN:
- `columnID` is a `getItemInfo` attribute name, or name, duration, sourceURL, status, size, extension.
- `columnName` is the header text.
- `columnResizeMode`: AutosizeHeader (default), AutosizeData, Fixed, Stretches.
- `columnWidth` only applies with Fixed.

DROPDOWNPLAYLIST shows a drop-down with no items. ITEMSPLAYLIST shows a drop-down with no items or headers.

[MEASURED, WebSkin `playlists*` probes] Rendering metrics:
- Vertical stack: 24 px playlist combo, 29 px toolbar, 24 px header, 19 px rows.
- Unset colours: white text, black background, green playing item, on a #222222 band starting 4 px in.
- Font: Segoe UI 9 pt. `fontFace`/`fontSize` have no effect.
- Default columns with no `columns`: Title, Length, Artist, Genre.
- Header widths: GDI text width + 16 (first column, min 34), +12 (middle columns), +15 (last column, min 25). Row text width + 12. A single column: header + 15 or row text + 8, min 30.
- A 17 px scrollbar appears when columns overflow.
- `itemPlayingBackgroundColor` replaces the band.

#### LISTBOX, POPUP, ITEM, EDITBOX, AUTOMENU
(WMP XP+ and 9+; [DOC] `wmp/listbox-*`, `wmp/popup-element`, `wmp/item-*`, `wmp/editbox-*`, `wmp/automenu-*`)

LISTBOX / POPUP:
- Attributes: `backgroundColor`, `foregroundColor`, `fontFace` (Tahoma), `fontSize` (pt), `fontStyle`, `border` (design-time, default true), `multiSelect`, `sorted`, `readOnly` (design-time), `popUp`, `selectedItem`, `focusItem`, `firstVisibleItem`, `itemCount`.
- Methods: `appendItem`, `insertItem(i, text)`, `replaceItem`, `deleteItem`, `deleteAll`, `getItem`, `findItem(start, str)` (case-insensitive substring; "1" as start for the first line), `getNextSelectedItem(start)`, `setSelectedState(i, b)`, `show()`, `dismiss()`.
- POPUP equals LISTBOX with `popUp=true`: shown only by `show()`, width = content width (ambient width ignored), auto-hides on selection or `dismiss()`.
- `<ITEM value="…"/>` children populate the list, and come first.
- [MEASURED] A Windows list: rows 1.3× the font pixel size, 1 px #7A7A7A border, selection #0078D4 with white text.
- Note: index conventions in the docs are inconsistent (0 vs 1). Measure.

EDITBOX:
- `value`, `editStyle` (normal \| password (design-time) \| uppercase \| lowercase \| number \| multiline (design-time)).
- `readOnly`, `textLimit` (0 = unlimited), `wordWrap` (true), `justification` (2 px margin), `border` (2 px sunken, design-time).
- Fonts and colours default to the Windows defaults (Tahoma 10 pt).
- Methods: `getLine`, `lineCount`, `getLineFromChar`, `getLineIndex`, `getSelectionStart/End`, `setSelection`, `replaceSelection`. These work only once the control is visible.

AUTOMENU: `show("Play")` pops the Quick Access Panel at `left`/`top`. Default `visible=false`. Stub it, or show a playlist menu.

**Undocumented MENU objects** in Microsoft's own skins ([MS-CODE] WMP 9 EQUALIZER.JS, VSETTINGS.JS): `deleteAllItems()`, `appendItem(id, text)`, `appendSeparator()`, `checkItem(id, b)`, `checkRadioItem(id, b)`, and `show()` returning the chosen id. These are rare in third-party skins; stub them as a context menu.

#### PLAYER, CONTROLS, SETTINGS, PLAYERAPPLICATION
([DOC] `wmp/player-element`, `wmp/controls-element`, `wmp/settings-element`, `wmp/playerapplication-element`)

- PLAYER: `URL` attribute plus event-handler attributes (B.14). No id.
- CONTROLS: initial values for `currentPosition`, `currentMarker`, `currentItem`, `currentAudioLanguage[Index]`, `currentPositionTimecode`, plus `_onchange` handlers.
- SETTINGS (nested in PLAYER): `autoStart`, `balance`, `baseURL`, `defaultFrame`, `enableErrorDialogs`, `invokeURLs`, `mute`, `playCount`, `rate`, `volume`.
- PLAYERAPPLICATION: `hasDisplay`, `playerDocked`. Remoting only.

### B.11 Resource strings Microsoft's skins and predefined elements use

From WMP 9/10/11 `wmploc.dll` string tables ([MS-CODE]). This is a hand-written replacement table, not copied resources.

| IDs | Meaning |
|---|---|
| 1774–1795 | EQ preset names (B.12) |
| 1796–1798 | Speaker sizes: Headphones, Normal Speakers, Large Speakers |
| 1800–1817 | Transport tooltips: Play, Pause, Stop, Rewind, Fast Forward, Previous, Next, Mute, Sound, Seek, Volume, Minimize, Close, "Switch to full mode", shuffle/repeat on/off |
| 1818–1867 | Other control text: "Resume Play (normal speed)", "No media loaded", SRS/EQ/video settings labels, Balance, "Graphic Equalizer", "Video Settings", Captions, slider grouping hints |
| 2012–2031 | `player.status` open-state texts ("Locating media...", "Connecting to media...", "Opening media...", "Media open", …) |
| 2041–2051 | `player.status` play-state texts: Stopped, Paused, Playing (WMP 11: "Playing '%s'"), Fast Forwarding, Rewinding, Buffering, Waiting, Finished, Transitioning, Ready, "Attempting to reconnect" |
| 2059/2063 | Buffering progress |
| 2091 | `%1 / %2` (position / duration format) |
| 1888–1892 | Small/medium font face and size: WMP 9 Tahoma 8/9; WMP 11 Arial 8/9 |
| 2007–2009 | WMP 11 default font: Segoe UI 9 normal |
| 1998, 1999 | Author ("Microsoft Corporation") and copyright for the built-in skins |
| 5500–5539, 5700–5724 | Visualization and preset names (B.16) |

### B.12 EQUALIZERSETTINGS (global audio settings)
([DOC] `wmp/equalizersettings-*`; [MS-CODE] EQUALIZER.JS, SRSWOW.JS)

**One global object.** Every `<EQUALIZERSETTINGS id=…>` refers to the same player-wide state. It supports `<attr>_onchange` handlers.

| Member | Type / range / default |
|---|---|
| `gainLevel1..10` | float dB, **−20..+20** (the docs' minus sign is lost in the HTML), default 0. Bands centred at **31, 62, 125, 250, 500 Hz, 1, 2, 4, 8, 16 kHz**. Bindable with wmpprop |
| `gainLevels(band)` | Parameterized property, band **1..10**. Read `eq.gainLevels(3)`; write `eq.gainLevels(3) = v` (JScript syntax, see B.2). Not bindable |
| `bands` | Read-only (10) |
| `bypass` | Bool. **Default true** (EQ off). Microsoft's toggle is `eq.bypass = !eq.bypass` |
| `currentPreset` | long. Setting it applies that preset's gains |
| `currentPresetTitle` | Read-only |
| `presetCount` | Read-only |
| `presetTitle(i)` | WMP 9 |
| `nextPreset()` / `previousPreset()` | Wrap around |
| `reset()` | All gains to 0 dB. Microsoft's own "reset" sets `eq.currentPreset = 0` (Default) **and** `player.settings.balance = 0` |
| `enableSplineTension` | Default true |
| `splineTension` | 0.0..10.0, default 3.0. When enabled, moving one band drags its neighbours smoothly. Microsoft's UI uses 3 for "move together in a loose group" and 9 for "tight group"; disabled means independent. Holding Shift temporarily moves one band independently. The exact neighbour-coupling curve is unknown; measure it |
| `enhancedAudio` | SRS WOW on/off, default false |
| `speakerSize` | 0 headphones, 1 normal, 2 large. Ignored unless enhancedAudio |
| `currentSpeakerName` | "Headphones" \| "Normal Speakers" \| "Large Speakers" |
| `truBassLevel`, `wowLevel` | 0..100, default 50. Ignored unless enhancedAudio |
| `crossFade` | Default false |
| `crossFadeWindow` | 0..10000 ms, default 250 |
| `normalization`, `normalizationAverage`, `normalizationPeak` | WMP 9+ |

**Preset list** ([MS-CODE] string IDs, in ID order. [INFER] This is also the menu and index order; Microsoft's menu lists `presetTitle(0..presetCount-1)`):

- **WMP 7.0/7.1** (8 entries): Default, Rock, Rap, Jazz, Acoustic, Country, Folk, Custom.
- **WMP 9, 10, 11** (22 entries, IDs 1774–1795): Default, Rock, Rap, Grunge, Metal, Dance, Techno, Country, Jazz, Acoustic, Folk, New Age, Classical, Blues, Oldies, Reggae, Opera, Swing, Speech, Music 56K, Music 28K, Custom. WMP 10 is the same list (seen localized in Spanish).

**Gain values are not public.** The museum's table and WebSkin's table (−14..+14) are both guesses and disagree; WebSkin also misnames the speaker sizes. **Measure them on a real WMP** (GitHub `windows-2025` runner): a skin `onload` that loops `eq.currentPreset = i` and `theme.logString(eq.presetTitle(i) + ':' + eq.gainLevel1 + …)`, with ScriptDebugging=1. Also check whether "Custom" is the last index and what selecting it does.

Audio mapping [IMPL, museum]: 10 peaking BiquadFilterNodes at the band centres, Q around 1.4 (choose and measure). `bypass` flattens them; balance maps to a StereoPanner. SRS WOW and TruBass have no public algorithm; approximate or store only.

### B.13 `mediacenter` (undocumented global UI-settings object)

Collected from Microsoft's own WMP 9–11 scripts ([MS-CODE] VIZ.JS, VSETTINGS.JS, #142/#143/#4003/#4013) and reimplementations ([IMPL]). It is player-wide and persists across sessions. Treat unknown property writes as expandos.

| Member | Meaning |
|---|---|
| `effectType` | Current viz registry key, e.g. "Bars". Written by Microsoft's viz panel after every change; third-party skins read and write it to switch the viz |
| `effectPreset` | Index |
| `effectPresetTitle`, `effectTitle` | [IMPL] |
| `showEffects` | Bool: show the viz when audio-only |
| `showTitles` | Bool: show the media title over the viz |
| `fullScreenAvailable` | |
| `vizRequest` | Write 1 for previous preset, 2 next preset, 3 previous viz, 4 next viz, 999 exit player; see RT_TEXT #136. Routed to the Now Playing viz |
| `videoZoom` | 50/100/200 |
| `videoStretchToFit` | Bool |
| `snapToVideo` | "fit player to video" |
| `itemPlayingColor`, `appColorLight`, `appColorDark`, `appColorAux12` | Theme colours. WMP 9 colour scheme: item playing #89E116; WMP 10/11: #A4EB0C (from wmp-legacy-visualizers' notes) |
| `contrastMode` | String, "WB"/"BW" for high contrast |
| `showCaptions`, `captionsHeight` | |
| `getNamedString(name)` | |
| `SetLockFullScreen(b, pin)` | |
| `backHueShift`, `backSaturation` | [IMPL] Skin colourizer seeds, e.g. Morpheleon |

### B.14 Player object essentials for skins
([DOC] `wmp/player-*`, `wmp/controls-*`, `wmp/settings-*`, `wmp/media-*`)

**openState** (`wmpos*`):

| Value | State | Value | State |
|---|---|---|---|
| 0 | Undefined | 11 | MediaLoading |
| 1 | PlaylistChanging | 12 | MediaOpening |
| 2 | PlaylistLocating | **13** | **MediaOpen** |
| 3 | PlaylistConnecting | 14 | BeginCodecAcq |
| 4 | PlaylistLoading | 15 | EndCodecAcq |
| 5 | PlaylistOpening | 16 | BeginLicenseAcq |
| 6 | PlaylistOpenNoMedia | 17 | EndLicenseAcq |
| 7 | PlaylistChanged | 18 | BeginIndiv |
| 8 | MediaChanging | 19 | EndIndiv |
| 9 | MediaLocating | 20 | MediaWaiting |
| 10 | MediaConnecting | 21 | OpeningUnknownURL |

**playState** (`wmpps*`):

| Value | State | Value | State |
|---|---|---|---|
| 0 | Undefined | 6 | Buffering |
| 1 | Stopped | 7 | Waiting |
| 2 | Paused | 8 | MediaEnded |
| **3** | **Playing** | 9 | Transitioning |
| 4 | ScanForward | 10 | Ready |
| 5 | ScanReverse | 11 | Reconnecting |

Order is not guaranteed and not every state occurs. Skins nevertheless compare literals, e.g. `== 13`.
- [IMPL] On a track change, emit at least 8 MediaChanging → 13 MediaOpen and 9 Transitioning → 3 Playing. Per-track logic runs on these transitions.
- [IMPL] Fire `*_onchange`/state events only on actual transitions. Re-dispatching them restarts playback in skins like Elvis.

**Before anything is open**: `player.currentMedia` is **null**, `playState` is 0, and `controls.play()` with no media is a no-op ([IMPL, museum]; skins guard with `if (player.currentMedia)`, as Microsoft's own VIZ.JS does).

**Events and exact parameter names** (handler attributes on `<PLAYER>`):

| Event | Parameters |
|---|---|
| `playStateChange` | `NewState` |
| `openStateChange` | `NewState` |
| `statusChange` | — |
| `buffering` | `Start` (Bool) |
| `mediaChange` | `Item` |
| `currentItemChange` | `pdispMedia` |
| `currentPlaylistChange` | `change` |
| `playlistChange` | `Playlist`, `change` |
| `currentMediaItemAvailable` | `bstrItemName` |
| `modeChange` | `ModeName` ('shuffle' \| 'loop'), `NewValue` |
| `positionChange` | `oldPosition`, `newPosition` (only on seeks, not during playback) |
| `markerHit` | `MarkerNum` |
| `scriptCommand` | `scType`, `Param` (not raised while scanning) |
| `error` | — (use `player.error.item(0).errorDescription`) |
| `mediaError` | `pMediaObject` |
| `domainChange` | `strDomain` |
| `openPlaylistSwitch` | `pItem` |
| `cdromMediaChange`, `audioLanguageChange` | |
| media/playlist collection events | |

Sources: `wmp/player-player-*`; names cross-checked with WebSkin's table.

**Controls**
- `play`, `pause`, `stop`, `next`, `previous`, `fastForward`, `fastReverse`, `step(n)`, `playItem`.
- `currentPosition` (seconds, double, read/write), `currentPositionString` ("MM:SS"), `currentItem`, `currentMarker`.
- `isAvailable(name)` for currentItem, currentMarker, currentPosition, fastForward, fastReverse, next, pause, play, previous, step, stop. Names are case-insensitive. Microsoft also queries undocumented `'timeCompression'`.
- `fastForward()` sets `settings.rate` = 5.0 and playState 4. `fastReverse()` sets rate **−5.0**, playState 5, and stops at the start of the current item without moving to the previous one. Any rate change, `play()` or `stop()` ends scanning. The current Learn HTML literally reads "to  5.0" with a double space: the minus was lost in Microsoft's archive conversion, as in "from  100 to 100" for balance and "from  20 to +20" for EQ gain. The museum copies the lost sign.

**Settings**
- `volume` 0..100 (defaults to the last value).
- `mute`.
- `balance` −100..100, default 0. −100 = left channel only, +100 = right only (the minus signs are lost in the Learn HTML).
- `rate` (default 1).
- `autoStart`, `playCount`, `baseURL`, `invokeURLs`, `enableErrorDialogs`, `defaultFrame`.
- `getMode(name)` / `setMode(name, bool)` for `autoRewind` (default true), `loop` (false), `shuffle` (false), `showFrame` (false). The docs mark these "WMP 9 or later" on the method pages, but the WMP 7 predefined buttons use them.
- `setMode` raises `ModeChange(ModeName, NewValue)`.
- [IMPL] `loop` repeats the whole playlist.

**Media**
- `name`, `duration`, `durationString`, `sourceURL`, `imageSourceWidth/Height` (> 0 means video), `getItemInfo(attr)` (String; Booleans as "true"/"false"), `attributeCount`, `getAttributeName(i)`, `isIdentical(m)`.
- Pseudo-image names `WMPImage_AlbumArtSmall`/`WMPImage_AlbumArtLarge` may be assigned to `BUTTON.image` to show the current album art ([MS-CODE] WMP 9 VIZ.JS).
- Network: `bufferingProgress`, `downloadProgress`, `bandWidth`, …

`player.status` is a localized display string (B.11). The docs say to use it only for display.

### B.15 `res://wmploc.dll/RT_TEXT/#132` and other built-in scripts

**#132 is a constants file, not a helper library.** It is byte-identical in WMP 9 (2002-12-11 build) and WMP 11 ([MS-CODE] discmaster extractions: WMP 9 `…/MediaPlayer9/MPSetup.exe/wmploc.DLL/256/132`, WMP 11 `…/wmp11.exe/wmploc.dll/256/132`). It is about 56 lines and 1.5 KB, and defines **no functions**, only global `var`s:

- **Open-state constants** `osUndefined`=0, `osPlaylistChanging`=1, `osPlaylistLocating`=2, `osPlaylistConnecting`=3, `osPlaylistLoading`=4, `osPlaylistOpening`=5, `osPlaylistOpenNoMedia`=6, `osPlaylistChanged`=7, `osMediaChanging`=8, `osMediaLocating`=9, `osMediaConnecting`=10, `osMediaLoading`=11, `osMediaOpening`=12, `osMediaOpen`=13, `osBeginCodecAcquisition`=14, `osEndCodecAcquisition`=15, `osBeginLicenseAcquisition`=16, `osEndLicenseAcquisition`=17, `osBeginIndividualization`=18, `osEndIndividualization`=19, `osMediaWaiting`=20.
- **Play-state constants** `psUndefined`=0, `psStopped`=1, `psPaused`=2, `psPlaying`=3, `psScanForward`=4, `psScanReverse`=5, `psBuffering`=6, `psWaiting`=7, `psMediaEnded`=8, `psTransitioning`=9, `psReady`=10, `psReconnecting`=11.
- **`WMPPlaylistChangeEventTypes`**: an array of the names "Unknown", "Clear", "InfoChange", "Move", "Delete", "Insert", "Append", "Private", "NameChange", "Morph" (indices 0–9).

Implementation: when a `scriptFile` entry is `res://wmploc.dll/RT_TEXT/#132` (any case, with or without `.dll`), inject an equivalent constants script you write yourself. Skins that call helper functions they never define (as Skinner assumed) are buggy themselves; WMP swallowed those errors too.

Other numeric RT_TEXT resources a third-party skin might reference ([MS-CODE]; summarise, do not ship):

| ID | Contents |
|---|---|
| #134 | Two font-size globals read from strings #1889/#1892 via `theme.loadString`: small = 8, medium = 9 |
| #136 | vizRequest constants: `VR_PRESET_PREV`=1, `VR_PRESET_NEXT`=2, `VR_VIZ_PREV`=3, `VR_VIZ_NEXT`=4, (WMP 10) `VR_EXIT_PLAYER`=999 |
| #169 | A tiny `sprintf` (replaces `%s` or `%1`, `%2`… in order) attached as `String.prototype.sprintf`; `WMPStringsFunction_GetPositionText()` → "pos / dur" using string #2091 when media is open and duration > 0, else just the position; global `g_kPositionFormatString` |
| #142 (WMP 9–11), #143 (WMP 11) | The full-mode transport/metadata library: `PlayButtonClick`, `OnFFWD`/`OnREW`, `volumeOnChange`, `muteOnClick`, metadata rotation (`MetaDataObject`, `ShowMetaData`, `RotateMetaData`), track-time formats persisted in preference `TrackTimeFormat`, shuffle/repeat updaters, high-contrast helpers. It relies on element ids that exist only in Microsoft's skins, so it is not useful to emulate |
| #4003 / #4004 / #4013 | OCX/preview/full-screen layout scripts (Microsoft internal) |
| `EQUALIZER.JS`, `VIZ.JS`, `SRSWOW.JS`, `VSETTINGS.JS`, `CROSSFADE.JS`, … | Scripts of the built-in Now Playing panels. Useful as **behavioural documentation** (preference `'--'` sentinel, EQ reset semantics, effectType sync, album-art alpha fade) |

### B.16 Built-in visualizations (EFFECTS)

The **recommended implementation is `wmp-legacy-visualizers` (MIT)**: byte-exact, with the presets in WMP's order, and it takes WMP's `TimedLevel` (frequency and waveform, 1024 bytes per channel × 2 channels, plus state and timestamp). Its README and module headers are the source for the descriptions below. Names come from `wmploc.dll` strings 5500–5539 and 5700–5724 ([MS-CODE]).

**Availability by version**

| Visualization (registry key) | WMP 7 / 7.1 | WMP 8 (XP) | WMP 9 | WMP 10 | WMP 11 / 12 |
|---|---|---|---|---|---|
| Alchemy (`Alchemy`, mpvis.dll) | | | ✓ | ✓ | ✓ |
| Ambience (`Ambience`) | ✓ (13 presets) | ✓ (+Thingus) | ✓ | ✓ | |
| Bars and Waves (`Bars`) | ✓ | ✓ | ✓ | ✓ | ✓ |
| Battery (`Battery`) | | ✓ | ✓ | ✓ | ✓ |
| Musical Colors (`WMPVis`, wmpvis.dll) | ✓ | ✓ | | | |
| Particle (`Dotplane`) | ✓ | ✓ | ✓ | ✓ | |
| Plenoptic (`Plenoptic`) | ✓ | ✓ | ✓ | ✓ | |
| Spikes (`Spikes`) | ✓ | ✓ | ✓ | ✓ | |

WMP 11 ships no Ambience code (per wmp-legacy-visualizers). Pick a target version per skin, or simply offer all of them.

**What each looks like** (enough to approximate on a canvas; use the port for exactness)

- **Bars and Waves** (Bars, Ocean Mist, Fire Storm, Scope). Renders at window size.
  - *Bars*: a log-frequency spectrum as discrete vertical bars, 1 px spacing, with peak caps that hang about 4 frames, then fall. Colours: green #00B020 with blue #2020FF peaks in WMP 7/8. WMP 9 uses the theme colours #89E116/#6071BF; WMP 10 #A4EB0C/#366AB3. WMP 12's Now Playing re-colours with `itemPlayingColor`/`appColorLight`.
  - *Ocean Mist*: a solid filled blue (#0000FF) spectrum, white peaks, and a smoky trail fade (fade mode 4, rate 20).
  - *Fire Storm*: an orange (#FFA500) filled spectrum, red peaks, and an upward fire-like fade (fade mode 1, rate 15).
  - *Scope*: an oscilloscope line of the waveform (pale green #A0FFA0 in WMP 7/8).
- **Spikes** (Spike, Amoeba). Each frame clears to black and draws 256 spokes from the centre over a half turn, one per waveform sample. Spoke length = the peak-held level of that sample. Stereo: channel 0 on the upper half-turn, channel 1 on the lower; mono is mirrored. *Spike* draws lines (red in WMP 7/8). *Amoeba* draws only the spoke tips as dots (green #10FF10). WMP 9–11 recolour both to the theme colour.
- **Particle** (Particle, Rotating Particle). A 50×50 grid of dots in 3D. Each frame a new row of 50 dots is lifted from the spectrum at the far end; older rows scroll toward the viewer and fall under gravity. Dots are coloured by height from a 41-step gradient, seen from a fixed camera. *Rotating* adds a slow spin.
- **Ambience** (Random, Swirl, Warp, Anon, Falloff, Water, Bubble, Dizzy, Windmill, Niagara, Blender, X Marks the Spot, Down the Drain, + Thingus from WMP 8). A feedback buffer, 256×192 by default, 8-bit palettized. Each frame:
  1. Re-sample through a per-preset displacement map: swirl, zoom-warp, ripple, bubble, windmill, drain and so on.
  2. Blur with a 5-tap average and fade.
  3. Draw audio shapes into it: scopes, rings, lines, sparkles.
  The 254-colour palette consists of two 127-step gradients between 4 colours, cross-faded among 26 colour sets over time. *Random* switches presets.
- **Plenoptic** (Random, Smokey Circles, Smokey Lines, Vox, Flame, Fountain, Spyro). A 256×192 32-bit surface stretched to the window, with an RMS beat detector and a 1 px black border.
  - *Smokey Circles*: the screen blurred (decay), pairs of waveform circles drawn in, colours cycling blue↔yellow / green↔orange over 120 s, the frame zoomed by 1.05 (smoke flying outward).
  - *Smokey Lines*: the same with waveform traces (orange low, blue high) and a 1.03 zoom.
  - *Vox*: orange-to-yellow spectrum bars mirrored about the middle row, then blurred.
  - *Flame*: additive orange/grey particle sprites rising from a sphere, at most 200.
  - *Fountain*: drops thrown up in a ring by loudness, falling and bouncing.
  - *Spyro*: mirrored particle jets from a rotating nozzle under a slowly orbiting camera.
  - *Random* changes effect every 120 s.
- **Battery** (Randomization + 25). 384×288 8-bit ping-pong buffers. Each frame runs pre-draws (edge traces/gradients, spectrum edges, dot planes, "JDar" radar arcs, jiggly scribbles, circle waveforms, galaxies), then a warp shift (linear, zoom, ring-spin, starburst, swirl, "shiitake", "twirlocity", tile, stretch), then post-draws, then a blur. A 256-colour palette is cross-faded over time. Each preset is a fixed combination of these.
  - Display names in WMP's order (registry-key sort): brightsphere, dance of the freaky circles, cominatcha, cottonstar, dandelionaid, drinkdeep, eletriarnation, event horizon, hizodge, gemstonematrix, sepiaswirl, illuminator, i see the truth, kaleidovision, chemicalnova, lotus, green is not your enemy, relatively calm, sleepyspray, smoke or water?, spider's last moment..., strawberryaid, the world, my tornado is resting, back to the groove.
  - Psychedelic, symmetrical, high-contrast feedback looks.
- **Musical Colors** (WMP 7/8 only; 20 presets). A 350×320 layered sprite and pattern engine, scaled up to 3× to the window. It reads only the spectrum; play state stopped or paused clears to black. Presets: Night Lights, Colors in Motion, Aurora, Rhythmic Colors, Star Power, Electric Green, Soft Fire, Silky Wave, CutOut, Rolling Fire, Water Spray, Acid Rock, Hard Rock, Hot Spray, Yellow Swirl, Blue Flame, Critter Rock, Electric Rainbow, Neon Highway, plus *Ice Crystals* (WMP 8) or *WinMe 3D* (WMP 7.0/7.1). Colourful moving shapes and sprites; it depends on the DLL's artwork, which the port recreates.
- **Alchemy** (WMP 9–12; one preset, "Random"). A random scheduler. Every 1.5–7.5 s it re-rolls 8 effect slots: a warp "Shift" kernel, 1–3 drawing effects (WonderWave, SuperStar, AtomBalls), and an optional "Bass Bounce", each with its own duration. These are drawn over a feedback buffer with beat detection: fluid swirling, morphing colour fields with stars, waves and bouncing balls.
- Not built in, but common in downloads: 3D Alchemy, Picture Viz, Yule Log, Plus! 3-D, Blazing Colors and others. All are also in the port.

**Implementation notes**
- `EFFECTS.next()` walks the flat list (viz × preset) in registry-key order and wraps.
- Microsoft's Now Playing re-colours Bars/Scope via `currentEffect.levelColor`/`peakColor`, and other visualizations via `currentEffect.foregroundColor` ([MS-CODE] VIZ.JS `SynchEffectColor`). Skins may do the same, so expose those properties on `currentEffect`.

### B.17 Things the docs do not settle (measure on real WMP)

1. Whether `jscript:` attributes are evaluated once or re-evaluated.
2. Exact `slideTo` easing; whether a second `moveTo` cancels the first, and whether `onendmove` fires for a cancelled move.
3. EQ preset gain tables and spline-tension coupling.
4. How often `wmpprop:player.controls.currentPosition` updates. WebSkin polls at 250 ms. [INFER] WMP UI updates the position about twice a second.
5. `currentPositionString` format for ≥ 1 h. [INFER] "MM:SS" below 1 h, then "H:MM:SS".
6. Whether `savePreference` writes immediately and how booleans stringify.
7. Disabled-image fallback for BUTTON.
8. Click-through of non-mapped BUTTONGROUP pixels.
9. Whether `visible=false` on a SUBVIEW stops its timers or animations.

Use WMP-Web-Player's GitHub-runner probe method (A.4). A skin's `onload` script with `theme.logString` plus ScriptDebugging=1 can dump all of these.

---

## Part C — The 15 semantics most likely to be gotten wrong

1. **Element-scoped handlers.** Handler code runs with the owning element's members as bare names (`value`, `down`, `next()`), then the per-VIEW scope, then globals. The `JScript:` prefix is optional. Each VIEW is its own window **and** its own script scope.
2. **`wmpprop:` is a one-way, event-driven listener**, never two-way. Write-back is explicit (`value_onchange`, `onDragEnd`). It must also support `getMode('loop')`, refreshed on ModeChange. Do not let a binding stomp a slider mid-drag.
3. **`wmpenabled:`/`wmpdisabled:` mean `controls.isAvailable(name)`**, re-checked on every state change. They are not truthiness of a property.
4. **Typed coercion of string assignments.** `x.visible = "false"` must become false (Microsoft's own scripts do this). Out-of-range or invalid values are **rejected** (previous value kept), not clamped. That includes slider `value` outside min..max, so re-apply `value` after `max` changes.
5. **Sticky ordering and predefined defaults.** `down` toggles *before* `onclick` (MUTEBUTTON `mute=down`). `down=true` is ignored on non-sticky buttons. Radio groups keep at most one down. A predefined button's action is just a default `onclick` that an explicit one replaces.
6. **BUTTONGROUP painting and hit-testing are per pixel through the mapping colour.** Each button shows only its own region of the hover, down, hoverDown or disabled sheet. `showBackground=false` draws only mapped regions. The hit test is an exact colour match.
7. **Window shape.** `clippingColor` defaults to `Auto` (pixel 0,0) and makes holes non-clickable. `transparencyColor` only makes pixels see-through; the area stays clickable. In WMP 9+ the VIEW keys apply to the *composed* window (any child pixel of that colour, and pure magenta, vanishes). `alphaBlend` and `transparencyColor` don't combine.
8. **Z-order.** Backgrounds are z 0, children above them in document order, and negative z goes under the background. SUBVIEW z is absolute while control z is relative to the container. A child subview with z below its parent draws behind the parent's art. Windowed VIDEO/EFFECTS are always on top.
9. **Hit-test edge cases.**
   - `visible=false` passes clicks; `alphaBlend` 0 still blocks.
   - EFFECTS block clicks.
   - passThrough on a subview kills its own children's clicks but not nested subviews'.
   - Disabled buttons pass clicks.
   - A button without art is 192×192.
   - Non-control areas drag the frameless window.
   - `onmouseout` does not fire when moving onto a child.
10. **CUSTOMSLIDER.** The image is a strip of N frames exactly the size of `positionImage` (horizontal or vertical). The grey level of the map pixel selects the value and frame; non-grey pixels are dead. `onPositionChange` fires only for user changes. Image and positionImage are reassignable at run time.
11. **SLIDER geometry.** The thumb is centred on the value. `borderSize` sets travel. `slide=true` drags the foreground while `false` reveals it. `tiled` defaults to true. Vertical sliders have min at the bottom. No `thumbImage` means non-interactive. PROGRESSBAR is identical to SLIDER.
12. **Timers and animation as clocks.**
    - `timerInterval` defaults to 1000 but runs only if `ontimer` exists. It must be ≥ 50; smaller values are rejected.
    - `moveTo` is linear and **`onendmove` fires even for zero-distance moves** (Microsoft uses `moveTo(left, top, 25)` as a timer).
    - `alphaBlendTo` then `onendalphablend`.
    - GIF frame delays are quantized to 1/64 s, minimum about 47 ms.
13. **Player state model.**
    - `currentMedia` is null until open, `playState` 0.
    - Real enum values (MediaOpen = 13, Playing = 3, …), and `#132` supplies `os*`/`ps*` constants.
    - Event parameters keep their exact names (`NewState`, `ModeName`/`NewValue`, `oldPosition`/`newPosition`).
    - `positionChange` only fires on seeks.
    - State events fire only on real transitions.
    - fastForward sets rate 5 and playState 4; fastReverse sets rate −5 and playState 5.
14. **Preferences and resources.**
    - `loadPreference` returns `"--"` for missing keys.
    - Preferences: ≤ 4048 chars total, no `;`.
    - `res://wmploc.dll/RT_TEXT/#132` is only constants.
    - `res://…RT_STRING/#n` values in attributes and script assignments resolve to localized strings, so you need a replacement table.
    - The same-named `.js` auto-loads.
    - Tags and attributes are case-insensitive; COM members are case-insensitive and callable as `prop()`; `eq.gainLevels(i) = v` is valid JScript.
15. **TEXT defaults.**
    - `fontSize` is in **points**, default 10.
    - `foregroundColor` black, `backgroundColor` none.
    - Auto width = text width; one line high.
    - Overflow shows an **ellipsis plus automatic tooltip**.
    - Scrolling: 6 px every 85 ms (min 30) with a two-space gap.
    - "Normal" fontStyle overrides the others.
    - An alpha-blended TEXT without `backgroundColor` gets a **black** background.
    - `tabStop` false.

---

## Part D — Sources

**Microsoft Learn (skin reference)**. Base: https://learn.microsoft.com/en-us/previous-versions/windows/desktop/wmp/

- Index and TOC: `skin-programming-reference`, `toc.json`, `windows-media-player-skins`, `about-skins`, `new-for-windows-media-player-skins`.
- Files and art: `skin-files`, `skin-definition-file`, `skin-definition-file-structure`, `art-files`, `mapping-images`, `alternate-images`, `art-file-formats`, `simple-art-example`, `jscript-files`.
- Code and events: `writing-code`, `handling-events`, `external-events`, `internal-events`, `writing-event-code`, `secondary-events`, `using-jscript`, `working-with-the-player`, `event-handlers`, `calling-functions`, `debugging-code`, `referencing-skins-in-urls`.
- Creation guide: `skin-creation-guide` through `creating-custom-sliders`.
- Miscellaneous: `global-attributes`, `listening-attributes`, `color-reference`.
- Ambient: `ambient-attributes`, `ambientattributes-*` (alphablend, alphablendto, bottom, clippingcolor, clippingimage, elementtype, enabled, height, horizontalalignment, id, left, movesizeto, moveto, ninegridmargins, passthrough, resizeimages, right, slideto, tabstop, top, verticalalignment, visible, width, zindex), `ambient-event-handlers`, `attribute-onchange`, `onclick`, `onmouse*`, `onkey*`, `onendmove`, `onendalphablend`, `ambient-event-attributes`, `event-*`.
- Element pages: `automenu-*`, `button-*` and the predefined `closebutton`…`stopbutton`, `buttonelement-*`, `buttongroup-*`, `column-*`, `controls-element`, `customslider-*`, `editbox-*`, `effects-*`, `wmpeffects`, `equalizersettings-*`, `item-*`, `listbox-*`, `player-element`, `playerapplication-*`, `playlist-*`, `dropdownplaylist`, `itemsplaylist`, `popup-element`, `progressbar-element`, `settings-element`, `slider-*`, `balanceslider`, `seekslider`, `volumeslider`, `subview-element`, `text-*`, `currentpositiontext`, `durationtext`, `statustext`, `tracknametext`, `theme-*`, `video-*`, `wmpvideo`, `videosettings-*`, `view-*`.
- Player object model: `player-object`, `player-openstate`, `player-playstate`, `player-player-*` (events), `controls-isavailable`, `controls-fastforward`, `controls-fastreverse`, `controls-currentposition`, `settings-getmode`, `settings-setmode`, `settings-volume`, `settings-balance`, `settings-rate`, `settings-mute`, `media-getiteminfo`.

**Microsoft binaries' resources, read via discmaster.textfiles.com** (research only; content not redistributed)
- WMP 7.1 `wmploc.dll` strings: https://discmaster.textfiles.com/view/28847/PC%20Home%20issue%20119.iso/Software/Essentials/mp71.exe/wmploc.DLL/string.txt
- WMP 9 `wmploc.dll`: https://discmaster.textfiles.com/browse/42130/PCF150DVD-1/PCF150DVD-1.ISO/Software150/MediaPlayer9/MPSetup.exe/wmploc.DLL. Inside it: `…/256/132`, `…/256/134`, `…/256/136`, `…/256/142`, `…/256/169`, `…/256/4003`, `…/256/4013`, `…/256/EQUALIZER.JS`, `…/256/VIZ.JS`, `…/256/SRSWOW.JS`, `…/256/VSETTINGS.JS`, `…/256/CROSSFADE.JS`, `…/string.txt`.
- WMP 10 (Spanish) `wmploc.dll`: https://discmaster.textfiles.com/browse/12997/HENTAI67.iso/Extra/mp10setup.exe/wmploc.DLL
- WMP 11 `wmploc.dll`: https://discmaster.textfiles.com/browse/36518/Level_2008-03_163_DVDA_Gothic-3.iso/Servis/Windows%20Media%20Player/wmp11-windowsxp-x86-enu.exe/wmp11.exe/wmploc.dll. Inside it: `…/256/132`, `…/256/142`, `…/256/143`, `…/256/4004`, `…/256/4013`, `…/string.txt`.

**Prior art**
- https://github.com/MitPitt/wmp-skins-museum (`AGENTS.md`, `notes/wms-coverage.md`, `src/skin/*.ts`) · https://wmp-skin-museum.mitpit.com/ · https://hnshowcase.com/post/50059200/interactive-museum-of-windows-player-skins
- https://github.com/bugshotss/WMP-Web-Player (`README.md`, `tools/wmp/README.md`, `src/WebSkinPlayer/Skins/*`) · https://github.com/rchasman/WMP-Web-Player
- https://github.com/ryancircelli/wmp-legacy-visualizers (`visualizers/README.md`, `visualizers/src/index.ts`, `bars.ts`, `battery/index.ts`, `ambience/index.ts`, `plenoptic/index.ts`, `particle/index.ts`, `spikes/index.ts`, `musical/*.ts`, `alchemy.ts`, `docs/EXACTNESS.md`)
- https://github.com/mepsii/emp · https://github.com/HelderLagos/retro-media-player · https://github.com/AlbertSmit/wmz-player · https://github.com/Hellasaurus/skinner · https://github.com/ad-repo/nullplayer/pull/443 · https://github.com/attepajula/WMP-with-Spotify-Connect · https://github.com/idrewlong/skinamp · https://github.com/rmellis/Windows-Media-Player-8-WebApp-Clone-Public · https://github.com/AishShafa/QuickSilver-WMP-skin-recreation · https://github.com/tdebaets/wmp-wsz-format
- Archives: https://archive.org/details/windowsmediaplayerskinscollection · https://wmpskinsarchive.neocities.org/ · https://sites.google.com/view/wmpgoodies/skins · https://archive.org/details/WMPlayer9SeriesSDK · https://archive.org/details/windows-media-player-10-sdk
