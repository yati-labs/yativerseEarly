// Where people download the yAtI app, and the helpers behind the /app page that the QR code in the device manual points to.
// Fill the three links in once the apps are published. A link that is left empty is simply not shown (nobody gets a dead button).

export const APP_LINKS = {
  ios: "",      // https://apps.apple.com/app/id...
  android: "",  // https://play.google.com/store/apps/details?id=...
  mac: "",      // Mac download page, if there is one
}

export const SETUP_URL = "https://yativerse.ai/app"
export const SUPPORT_EMAIL = "support@yativerse.ai"

/** 'ios' | 'android' | 'desktop' from a browser's user-agent string. iPadOS reports a Mac, so touch support is passed in. */
export function detectPlatform(ua = "", maxTouchPoints = 0) {
  if (/android/i.test(ua)) return "android"
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios"
  if (/Macintosh/i.test(ua) && maxTouchPoints > 1) return "ios"
  return "desktop"
}

/** Keep only a short, safe label for where the visitor came from (the QR code says "manual"). */
export function cleanSource(raw) {
  const s = String(raw || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24)
  return s || "web"
}

/** The address a QR code carries. Short on purpose: fewer squares means a bigger, easier-to-scan code on a small printed manual. */
export function setupUrl(source) {
  const s = source ? cleanSource(source) : ""
  return s && s !== "web" ? `${SETUP_URL}?s=${s}` : SETUP_URL
}

/** The download button(s) to show: the visitor's own phone first, the other store below it. */
export function storeButtons(platform, links = APP_LINKS) {
  const all = [
    { id: "ios", label: "Download on the App Store", url: links.ios },
    { id: "android", label: "Get it on Google Play", url: links.android },
    { id: "mac", label: "Download for Mac", url: links.mac },
  ].filter((b) => b.url)
  if (platform === "desktop") return { primary: null, others: all }
  const primary = all.find((b) => b.id === platform) || null
  return { primary, others: all.filter((b) => b !== primary && b.id !== "mac") }
}
