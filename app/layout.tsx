import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { SITE_COLOR, SITE_DESCRIPTION, SITE_NAME, SITE_REPO, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { DEVICE_SCRIPT } from "@/lib/device";
import "./globals.css";

/** Google Tag Manager container (GA4 and its events are configured there). */
const GTM_ID = "GTM-KDDLXRF3";
/** Microsoft Clarity project (heatmaps and session recordings). */
const CLARITY_ID = "zmy8apo2ph";
/** Analytics (Tag Manager, Clarity) only in production builds, so local development doesn't count as visits. */
const ANALYTICS = process.env.NODE_ENV === "production";

const title = `${SITE_NAME}: ${SITE_TAGLINE}`;

// Icons (app/favicon.ico, icon.png, apple-icon.png), the social image (opengraph-image.png,
// twitter-image.png), manifest, robots.txt and sitemap.xml come from their files in app/.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Windows Media Player",
    "WMP skins",
    "media player skins",
    "music player",
    "nostalgia",
    "retro",
    "Y2K",
    "TheSkinsFactory",
    "Half-Life 2 skin",
    "Halo 2 skin",
    "Xbox skin",
    "World of Warcraft skin",
    "Alienware skin",
    "web music player",
  ],
  creator: "sidhyatikku",
  publisher: "sidhyatikku",
  category: "music",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    title,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description: SITE_DESCRIPTION },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
  // Added to an iPhone or iPad home screen, it opens full screen like an app.
  appleWebApp: { capable: true, title: "Nostalgia", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: SITE_COLOR,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  // Phones with a notch or home indicator: the page runs edge to edge and keeps its buttons clear
  // of them with env(safe-area-inset-*). Desktop browsers have no insets, so nothing changes there.
  viewportFit: "cover",
};

/** Structured data: the site is a free, browser-based music player. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  alternateName: "Nostalgia Player",
  url: `${SITE_URL}/`,
  description: SITE_DESCRIPTION,
  image: `${SITE_URL}/opengraph-image.png`,
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Any (web browser)",
  browserRequirements: "Requires JavaScript and a modern web browser",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  sameAs: [SITE_REPO],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-touch / data-lite are set on <html> by DEVICE_SCRIPT before the page hydrates (lib/device.ts).
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <Script id="device" strategy="beforeInteractive">
          {DEVICE_SCRIPT}
        </Script>
        {ANALYTICS && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {ANALYTICS && (
          <>
            <Script id="gtm-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});`}
            </Script>
            <Script id="gtm" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
            {/* Not id="clarity": an element's id becomes a window property, and window.clarity must be Clarity's function. */}
            <Script id="ms-clarity-init" strategy="afterInteractive">
              {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
