# Changelog

Notable changes to this project. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). There are no version tags yet, so releases are listed by date.

## [Unreleased]

### Added

- Project documentation: a README with screenshots, examples and charts; [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) with charts of the data flow, build pipeline, sound path, stage layouts and lite mode; an index of the skin specs; this changelog; a contributing guide; issue and pull request templates.
- `npm run docs:screenshots` retakes the README's screenshots in headless Chrome. The Chrome driver is shared with `previews:capture` (`scripts/lib/chrome.mjs`).
- Deployment to GitHub Pages at [player.sidhyatikku.com](https://player.sidhyatikku.com): a workflow that lints, builds and publishes on every push to `main`, and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the one-time DNS and Pages setup.

### Changed

- On phones and tablets, skins open on their own: the album window and the playlists (and metadata panels) that skins open by themselves start closed, instead of covering the skin. One tap opens them, and the choice is remembered. Desktop is unchanged.
- The site's address is now `https://player.sidhyatikku.com`.
- `npm run lint` skips the original skins' scripts (`skins-src/`) and generated files in `public/`.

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
