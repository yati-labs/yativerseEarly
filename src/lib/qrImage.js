// QR code images for the device manual. Built in the browser so nobody needs software or a designer.
// High error correction (H, about 30% can be damaged or covered) and a 4-square white border (the scanning standard).
import QRCode from "qrcode"

const OPTS = { errorCorrectionLevel: "H", margin: 4, color: { dark: "#000000", light: "#FFFFFF" } }

/** Vector (SVG): the file for print. Stays sharp at any size. */
export function qrSvg(url) { return QRCode.toString(url, { ...OPTS, type: "svg" }) }

/** PNG as a data URL, `px` wide: for previews and for tools that cannot take SVG. */
export function qrPng(url, px = 1200) { return QRCode.toDataURL(url, { ...OPTS, width: px }) }
