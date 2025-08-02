import { openDB } from "idb";

const DB_NAME = "url-shortener-db";
const SHORTLINK_STORE = "shortlinks";
const LOG_STORE = "logs";

async function getDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(SHORTLINK_STORE)) {
        db.createObjectStore(SHORTLINK_STORE, { keyPath: "shortcode" });
      }
      if (!db.objectStoreNames.contains(LOG_STORE)) {
        db.createObjectStore(LOG_STORE, { autoIncrement: true });
      }
    }
  });
}

export const Storage = {
  async saveShortLink(link) {
    const db = await getDb();
    await db.put(SHORTLINK_STORE, link);
  },
  async getShortLink(shortcode) {
    const db = await getDb();
    return (await db.get(SHORTLINK_STORE, shortcode)) || null;
  },
  async listAllLinks() {
    const db = await getDb();
    return (await db.getAll(SHORTLINK_STORE)) || [];
  },
  async saveLog(entry) {
    const db = await getDb();
    await db.add(LOG_STORE, entry);
  },
  async getLogs() {
    const db = await getDb();
    return (await db.getAll(LOG_STORE)) || [];
  }
};
