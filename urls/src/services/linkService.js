import { Storage } from "./storage.js";
import { isValidShortcode, isValidUrl } from "../utils/validate.js";
import { randomBase62 } from "../utils/generate.js";
import { Logger } from "./logger.js";

const DEFAULT_VALIDITY = 30; // minutes

async function getUniqueShortcode() {
  let length = 6;
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = randomBase62(length);
    const existing = await Storage.getShortLink(candidate);
    if (!existing) return candidate;
  }
  length = 8;
  while (true) {
    const candidate = randomBase62(length);
    const existing = await Storage.getShortLink(candidate);
    if (!existing) return candidate;
  }
}

export async function createShortLink(originalUrl, customCode, validityMinutes) {
  if (!isValidUrl(originalUrl)) {
    await Logger.warn("create_shortlink_failed", { reason: "invalid_url", originalUrl });
    throw new Error("Invalid URL");
  }

  let shortcode;
  const now = Date.now();
  const validity = validityMinutes !== undefined ? validityMinutes : DEFAULT_VALIDITY;

  if (customCode) {
    if (!isValidShortcode(customCode)) {
      await Logger.warn("create_shortlink_failed", { reason: "invalid_custom_shortcode", customCode });
      throw new Error("Invalid custom shortcode");
    }
    const existing = await Storage.getShortLink(customCode);
    if (existing) {
      await Logger.warn("create_shortlink_failed", { reason: "shortcode_taken", customCode });
      throw new Error("Shortcode already taken");
    }
    shortcode = customCode;
  } else {
    shortcode = await getUniqueShortcode();
  }

  const link = {
    shortcode,
    originalUrl,
    createdAt: now,
    validityMinutes: validity,
    expiresAt: now + validity * 60 * 1000,
    clickCount: 0,
    clickTimestamps: []
  };

  await Storage.saveShortLink(link);
  await Logger.info("create_shortlink", {
    shortcode,
    originalUrl,
    validityMinutes: validity,
    custom: !!customCode
  });
  return link;
}
