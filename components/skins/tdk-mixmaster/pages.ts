// The "TDK Information" pages, copied from tdk.js (js:366-516). Page n shows index n - 1.

import type { ImageName } from "./assets.gen"

const REVIEWSOFFSET = 3
const CONTACTOFFSET = REVIEWSOFFSET + 4

export const pageArray = [
  "",
  "TDK Electronics Corporation was established in 1965 to market magnetic recording media in North, Central, and South America.  Headquartered in New York, the company is today a world leader in digital media and consumer hardware solutions.",
  "TDK Electronics Corporation develops and markets high-performance electronics and media, including a full line of veloCD Rewritable drives, Tremor multimedia speakers, MOJO CD-MP3 Digital Jukeboxes, 100% Certified CD-R/RW media and recordable DVD media.",
  '\n\n\n\n\n\n\n\n"Got the shakes? You will after hooking up TDK\'s Tremor multimedia speakers."',
  '\n\n\n\n\n\n\n"Tremor sounds like a $1,000 investment in hi-fi sound for a fraction of the cost."\n',
  '\n\n\n\n\n\n"  one of the best in the field based on performance, price, service and support, and other factors affecting overall value."\n',
  "",
  "\nwww.tdk.com" + "\n\n\nwww.tdkestore.com",
  "\n1.800.835.8273\n\n\n1.800.835.8326" + "\n\nTDK Electronics Corporation" + "\n901 Franklin Avenue" + "\nGarden City, NY 11530",
  "\n\nIlmari Heikkinen\n\n\n\nJeff Schader",
]

export const titleArray = ["Menu", "Overview", "Products", "Reviews", "Reviews", "Reviews", "Reviews", "Links", "Contact Info", "Credits"]

// Unset entries were `undefined` in the script, which WMP's text shows as nothing.
export const bigTextArray: (string | undefined)[] = new Array(pageArray.length)
bigTextArray[0] = "General:\n\n\n\nReviews:\n\n\n\nContact:"
bigTextArray[REVIEWSOFFSET] = "\n\n\n\n\n\n\nTremor Multimedia Speakers:\n\n\n\n--Sound & Vision\n"
bigTextArray[REVIEWSOFFSET + 1] = "\n\n\n\n\n\n\n\n\n\n--The Oregonian"
bigTextArray[REVIEWSOFFSET + 2] = "\n\n\n\n\nveloCD:\n\n\n\n\n\n--PC World"
bigTextArray[CONTACTOFFSET] = "Main TDK Web Site:\n\n\nTDK eStore:"
bigTextArray[CONTACTOFFSET + 1] = "Customer Service:\n\n\nTechnical Support:"
bigTextArray[CONTACTOFFSET + 2] =
  "Skin Graphics And Programming:\n\n\nCreative Input And\nCracking The Whip:\n\n\nAnd a great big thank you to Roman, Löwenadler and Kinwashi, you guys rock."

export const linkTextArray: (string | undefined)[] = new Array(pageArray.length)
linkTextArray[0] = "\nCompany Overview\nProducts\n\n\nTremor Multimedia Speakers\nveloCD\n\n\nLinks\nContact Information\nCredits"
linkTextArray[CONTACTOFFSET] = "\nwww.tdk.com\n\n\nwww.tdkestore.com"

/** Per page, link row (0-15, the link map's #0N0000 colour) → "subpage:N" or a URL. */
export const linkURLArray: (Record<number, string> | undefined)[] = new Array(pageArray.length)
linkURLArray[0] = { 1: "subpage:2", 2: "subpage:3", 5: "subpage:4", 6: "subpage:6", 9: "subpage:8", 10: "subpage:9", 11: "subpage:10" }
linkURLArray[CONTACTOFFSET] = { 1: "http://www.tdk.com", 4: "http://www.tdkestore.com" }
linkURLArray[CONTACTOFFSET + 2] = { 11: "http://www.theskinsfactory.com", 12: "http://www.theskinsfactory.com" }

// Hidden: info_pics_mojo.gif (the MOJO jukebox) is in the archive but has no page.
export const imageArray: (ImageName | undefined)[] = new Array(pageArray.length)
imageArray[REVIEWSOFFSET] = "info_pics_tremor.gif"
imageArray[REVIEWSOFFSET + 1] = imageArray[REVIEWSOFFSET]
imageArray[REVIEWSOFFSET + 2] = "info_pics_fwvelocd.gif"
imageArray[REVIEWSOFFSET + 3] = "info_pics_velocdbox.gif"
imageArray[CONTACTOFFSET + 2] = "info_pics_kigsig.gif"
