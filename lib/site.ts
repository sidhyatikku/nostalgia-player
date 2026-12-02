// The site's name, address and description, for metadata, robots.txt, the sitemap and llms.txt.

/** The public address: set NEXT_PUBLIC_SITE_URL when deploying (no trailing slash). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://nostalgia.sidhyatikku.com").replace(/\/+$/, "")

export const SITE_NAME = "Nostalgia Media Player"

export const SITE_TAGLINE = "Classic Windows Media Player skins, rebuilt for the browser"

export const SITE_DESCRIPTION =
  "Play music through classic Windows Media Player skins from 2000–2011 (Half-Life 2, Halo 2, Xbox, World of Warcraft, Alienware, Star Wars and more), rebuilt for the browser with their original animations, sounds and easter eggs. Browse a library of nearly 2,000 albums and switch skins as you listen."

export const SITE_REPO = "https://github.com/sidhyatikku/nostalgia-player"

/** The home screen's grey, for the browser chrome and the web app manifest. */
export const SITE_COLOR = "#1f1f1f"

/** Where a skin opens. */
export const skinUrl = (id: string) => `${SITE_URL}/?skin=${encodeURIComponent(id)}`
