# Deployment

The site is fully static (`npm run build` → `out/`) and is published to **GitHub Pages** at **[player.sidhyatikku.com](https://player.sidhyatikku.com)** by [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) on every push to `main`.

```mermaid
flowchart LR
  PUSH["Push to main<br/>(or Run workflow)"] --> CI
  subgraph CI["GitHub Actions: Deploy to GitHub Pages"]
    direction TB
    INSTALL["npm ci"] --> LINT["npm run lint"]
    LINT --> LITE["prebuild: lite:build<br/>WebP twins + lite-sw.js"]
    LITE --> NEXT["next build<br/>type check + static export → out/"]
    NEXT --> ART["upload-pages-artifact"]
    ART --> DEP["deploy-pages"]
  end
  DEP --> PAGES[("GitHub Pages CDN")]
  DNS["DNS: player CNAME<br/>sidhyatikku.github.io"] --> PAGES
  PAGES --> SITE["https://player.sidhyatikku.com"]
```

## One-time setup

### 1. DNS

At the DNS provider for `sidhyatikku.com`, add:

| Type | Name / host | Value / target | TTL |
| --- | --- | --- | --- |
| `CNAME` | `player` | `sidhyatikku.github.io` | default (e.g. 3600) |

Remove any other `A`, `AAAA` or `CNAME` record for `player` first. The target is the account's Pages host, without the repository name.

Check it with:

```bash
dig player.sidhyatikku.com +short
```

It should print `sidhyatikku.github.io.` followed by GitHub's addresses.

### 2. Repository settings

In the repository on GitHub, under **Settings → Pages**:

1. **Build and deployment → Source:** choose **GitHub Actions**.
2. **Custom domain:** enter `player.sidhyatikku.com` and save. Wait for *DNS check successful*.
3. **Enforce HTTPS:** tick it once GitHub has issued the certificate (usually minutes, at most a day). This matters for speed, not just security: without HTTPS, browsers use HTTP/1.1 (six image requests at a time instead of all at once) and the service worker that caches skins can't run.

With an Actions deployment the custom domain lives in these settings, so the repository has no `CNAME` file (GitHub ignores one for Actions deployments).

### 3. Verify the domain (recommended)

Under your account's **Settings → Pages → Add a domain**, add `sidhyatikku.com` and create the `TXT` record GitHub shows. A verified domain can't have its subdomains claimed by another GitHub account if a Pages site is ever removed.

### 4. Deploy

Push to `main`, or open **Actions → Deploy to GitHub Pages → Run workflow**. The first run takes a few minutes; the site is live when the `deploy` job finishes, at the URL it shows.

## What each deploy does

| Step | What happens |
| --- | --- |
| `npm ci` | Installs exactly what `package-lock.json` pins (including `sharp`'s Linux binary) |
| `npm run lint` | ESLint over the project's code; an error stops the deploy |
| `prebuild` → `lite:build` | Lossless WebP twins of the 6,160 skin PNGs, the home-screen thumbnails, and `lite-sw.js` stamped with the assets' version |
| `next build` | Type-checks and exports the static site to `out/` with `NEXT_PUBLIC_SITE_URL=https://player.sidhyatikku.com` |
| `upload-pages-artifact` → `deploy-pages` | Publishes `out/` (about 315 MB) |

`NEXT_PUBLIC_SITE_URL` sets the canonical URL, the Open Graph and Twitter images, `sitemap.xml`, `robots.txt` and `llms.txt`. It's set in the workflow and is also the default in [`lib/site.ts`](../lib/site.ts).

## Try a production build locally

```bash
npm run build
python3 -m http.server 8080 --directory out
```

Then open [http://localhost:8080](http://localhost:8080). Google Tag Manager loads in production builds, so a local production build sends analytics events too. In development (`npm run dev`) it never loads.

## After the first deploy

- [ ] `https://player.sidhyatikku.com` opens the home grid over HTTPS
- [ ] A skin link works: `https://player.sidhyatikku.com/?skin=half-life-2`
- [ ] `/robots.txt`, `/sitemap.xml`, `/llms.txt` and `/manifest.webmanifest` load and use the `player.sidhyatikku.com` address
- [ ] A link to the site shows the preview image (in a chat app, or with an Open Graph checker)
- [ ] On a phone: lite mode is on and the service worker is running (`lite-sw.js` shows in the browser's developer tools under Application → Service workers)
- [ ] Analytics: events arrive in Google Tag Manager's preview mode (if a GA4 data stream lists allowed domains, add `player.sidhyatikku.com`), and sessions show up in Microsoft Clarity (project `zmy8apo2ph`)
- [ ] The service worker is running on desktop too (developer tools → Application → Service workers), and a second visit to a skin loads its images from it

## Limits

GitHub Pages serves sites up to **1 GB** (this one is about 315 MB) with a soft bandwidth limit of **100 GB a month**. Song previews stream from Deezer, not from Pages, so they don't count towards it.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Images and scripts 404 at `sidhyatikku.github.io/nostalgia-player/` | The site needs to be at the root of a domain: asset paths are absolute (`/skins/...`) and the service worker must sit at `/`. Use the custom domain. |
| *DNS check unsuccessful* | Check the `CNAME` with `dig`; it can take a while to propagate. The target is `sidhyatikku.github.io`, without the repository name. |
| The site is slow, and `https://` shows a certificate error | GitHub hasn't issued the certificate yet, so visitors fall back to `http://`: HTTP/1.1 and no service worker. Check Settings → Pages; if it's stuck, remove and re-add the custom domain. |
| *Enforce HTTPS* stays greyed out | The certificate is still being issued. Wait, or remove and re-add the custom domain to retry. |
| The custom domain disappeared | Re-enter it under Settings → Pages. Actions deployments don't change it, but deleting and recreating the Pages site does. |
| A phone shows old skin images | The lite cache is renamed whenever skin files change, so a deploy that changes them refreshes it. A reload after the new service worker activates picks up the rest. |
| The deploy failed at Lint | Run `npm run lint` locally and fix what it reports. |

## Changing the domain

1. Update `NEXT_PUBLIC_SITE_URL` in [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) and the default in [`lib/site.ts`](../lib/site.ts).
2. Point the new name's DNS at `sidhyatikku.github.io`, and change the custom domain under Settings → Pages.
