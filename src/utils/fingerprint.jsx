import SHA256 from "crypto-js/sha256";

export function createFingerprint() {
  const raw = [
    navigator.userAgent,
    screen.width,
    screen.height,
    window.devicePixelRatio,
    navigator.language,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  ].join("|");

  return SHA256(raw).toString();
}
