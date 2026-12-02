import { App } from "@/components/app"
import { CATALOG as SKINS } from "@/components/skins/catalog"
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site"

export default function Home() {
  return (
    <main className="relative flex-1">
      {/* The app draws everything in the browser, so this is what search engines and screen
          readers get as the page's text: a heading, what the site is, and every skin. Hidden
          on screen, and kept out of the tab order. */}
      <header className="sr-only">
        <h1>
          {SITE_NAME}: {SITE_TAGLINE}
        </h1>
        <p>{SITE_DESCRIPTION}</p>
        <nav aria-label="Skin links">
          <ul>
            {SKINS.map((s) => (
              <li key={s.id}>
                <a href={`/?skin=${s.id}`} tabIndex={-1}>
                  {s.title}
                </a>{" "}
                ({s.author}, {s.year})
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <App />
    </main>
  )
}
