import { trackOutbound } from "@/lib/analytics"

// Links out of a skin. Most skins point at 2001-2005 promo sites that are long gone, so they open
// their Internet Archive snapshot instead.

/** Opens a page in a new tab (every link out of the app does: the music keeps playing here). */
export const openExternal = (url: string) => {
  trackOutbound(url)
  window.open(url, "_blank", "noopener")
}

/** The Internet Archive snapshot of `url` nearest to `year`. */
export const archiveUrl = (url: string, year: number) => `https://web.archive.org/web/${year}/${url}`

/** Opens a dead site through the Internet Archive (year first). */
export const openArchived = (year: number, url: string) => openExternal(archiveUrl(url, year))

/** Opens a site through the Internet Archive (default snapshot year 2001), or a mailto: link in the mail client. */
export function openLink(url: string, year = 2001) {
  if (url.startsWith("mailto:")) window.location.href = url
  else openExternal(archiveUrl(url, year))
}
