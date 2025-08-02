export function isValidShortcode(input) {
  return /^[A-Za-z0-9]{4,20}$/.test(input);
}

export function isValidUrl(u) {
  try {
    const url = new URL(u);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
