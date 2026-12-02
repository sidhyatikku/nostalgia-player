# Changelog

Notable changes to this project. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). There are no version tags yet, so releases are listed by date.

## [Unreleased]

### Added

- Project documentation: a README with screenshots, examples and charts; [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) with charts of the data flow, build pipeline, sound path, stage layouts and lite mode; an index of the skin specs; this changelog; a contributing guide; issue and pull request templates.
- `npm run docs:screenshots` retakes the README's screenshots in headless Chrome. The Chrome driver is shared with `previews:capture` (`scripts/lib/chrome.mjs`).
- Deployment to GitHub Pages at [player.sidhyatikku.com](https://player.sidhyatikku.com): a workflow that lints, builds and publishes on every push to `main`, and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the one-time DNS and Pages setup.

- An all-skins grid in the README, retaken with `npm run docs:screenshots -- all-skins`.
- The original `.wmz` archives of all 60 skins (191 MB) are now in the repository (`skins-src/<id>.wmz`), linked from the README's skins table and the skin-specs index.
- Microsoft Clarity alongside Google Tag Manager (production builds only), with the skin on screen as a tag and every analytics event as a Clarity event.
- The round buttons (the home screen's arrows, ← ▦ → under a skin) click with Need for Speed Underground's button sound, unless the player is muted.
- Neighbouring skins are fetched in the background: once a skin is on screen, the next and previous skins' code and images (desktop), and on the home screen the spotlit skin's, so switching feels instant.
- "Loading {skin}…" while a skin takes more than a moment.
- A skin whose main window grows past the screen (NASCAR's and NVIDIA's playlist modes) is drawn smaller until it fits, and a main window that fills most of the screen can be dragged.

### Changed

- Side windows (album, playlist, equalizer…) are drawn window-sized beside the skin, about 62% of its scale and no wider than the room beside it, instead of as large as the skin. The skin keeps its size.
- The playlist / library window is one setting for every skin: hidden by default when a skin opens, and hiding or showing it in one skin does the same in all of them.
- On phones and tablets, skins open on their own: the album window and metadata panels start closed instead of covering the skin. One tap opens them, and the choice is remembered.
- The service worker that serves skin images as pixel-identical WebP and caches them now runs for every visitor, desktop included (it needs HTTPS). Desktop home-screen pictures are WebP too (9 MB → 1.5 MB).
- The site's address is now `https://player.sidhyatikku.com`.
- The license names the program and its copyright holder (GPL-3.0's “How to Apply” notice: 2026, Sidhya Tikku).
- `npm run lint` skips the original skins' scripts (`skins-src/`) and generated files in `public/`.

### Fixed

- Skin buttons can be pressed by screen readers, switch control and voice control: a click with no pointer behind it used to do nothing, or, in a skin whose buttons are areas of one image (Half-Life 2's), press whichever area was in the middle.
- Side windows whose original offsets put them over the skin (Half-Life 2's equalizer, Star Wars' playlist, CFS3's playlist…) open beside it instead, unless the user drags them back.
- Tablets held upright centre the skin instead of leaving the lower half of the screen empty.
- The home screen's arrow pad sits on a soft backdrop, so the tile behind it no longer shows through on phones.
- A failed album-details request or skin image is tried once more (the host sometimes fails requests under load), and prefetching makes two requests at a time instead of four.
- A styled 404 page with a link back to the skins replaces Next.js's default.
- The hidden list of skin links for screen readers is called "Skin links", so it no longer shares the "All skins" button's name.
- The home page downloaded every skin's code (41 script chunks, 1.3 MB gzipped) before showing anything. Server-rendered pages now use a metadata-only skin catalog, so the home page loads 9 chunks (556 KB) and each skin's code loads when it opens.

## 2026-12-02 · Phones and tablets

### Added

- **Lite mode** for touch-only devices. `?lite=1` turns it on anywhere and `?lite=0` turns it off; the choice is remembered. In lite mode:
  - a service worker serves lossless WebP twins of the skin images, pixel-identical and about 40% smaller (67.7 MB → 41.2 MB across all skins), and caches them, so reopening a skin needs no requests;
  - the home grid uses WebP thumbnails (9.0 MB → 1.0 MB);
  - the visualizer draws at 30 fps, and the blur behind the round buttons and the spotlight's shadow are off.
- `npm run lite:build` builds the lite assets and service worker. It runs before every `npm run build`, and its output isn't committed.
- A tablet layout: touch screens held upright stack the windows under the player, like phones.
- Touch polish: buttons clear the iPhone home indicator, no text inflation when a phone turns sideways, no tap flash, pull-to-refresh or long-press image menu. The prompt says "Tap anywhere to power on". Added to an iPhone or iPad home screen, the site opens full screen.

## 2026-12-02 · Library, home screen and album windows

### Added

- Four more skins: **Robbie**, **Main Street**, **Utomjording** and **WALL-E** (60 in all).
- The music library is now the [record-company](https://github.com/sidhyatikku/record-company) collection: 1,254 artists, 1,944 albums, 21,776 songs (`npm run library:build`).
- Songs play as 30-second Deezer previews, with fresh links fetched in the browser when an album opens.
- Every skin's playlist browses **artist → album → song**, with **View Album** and a library-wide **Shuffle**.
- A new home screen: an endless grid with a centred, enlarged spotlight, moved with the keyboard, the round arrows, the scroll wheel, a swipe or a game controller.
- An **album window** for every skin, drawn in the skin's own art. It shows album and artist details, links and the cover (click it to zoom), stays square, and opens by default.
- The equalizer, its presets, SRS WOW, TruBass, balance and the visualizations work on the real audio (Web Audio).
- Home-screen pictures with no backdrop: `npm run previews:build` cuts solid backdrops away, and `npm run previews:capture -- <id>` renders a skin whose preview was a promo card.
- `npm run skins:new <id>` scaffolds a skin port, and [docs/porting-a-skin.md](docs/porting-a-skin.md) standardizes the process.
- Search and sharing: metadata, an Open Graph / Twitter image of the home screen, a favicon and app icons, a web app manifest, robots.txt, sitemap.xml, llms.txt and JSON-LD.
- Analytics through Google Tag Manager in production builds: skin opens, time on each skin, playback, the library, the album window, presets and outbound links.

### Changed

- Skins open larger. Side windows may overlap the player; they can be dragged or hidden.
- The main window stays centred and never moves when panes and windows open.
- Opening a skin cues a shuffled song but waits for Play.
- Links to other sites open in a new tab.

### Removed

- The YouTube library and player.
- The Skin Chooser dialog: **Return to Full Mode** opens the home grid instead.
- Minimize, which had no taskbar to go to. **X** now stops the music and returns home.

## 2026-12-01 · First ports

### Added

- 56 Windows Media Player skins, each ported from its original layout and JScript with its intros, sounds, side windows and easter eggs.
- The kit (`components/wmp/`): WMP's skin elements reimplemented in React.
- The `.wmz` importer (`npm run skins:import`).
- Research notes: a spec for every skin, skin history, and how WMP's skin engine behaved.
