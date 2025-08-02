import { Storage } from "./storage.js";

export const Logger = {
  async log(level, action, details = {}) {
    const entry = {
      timestamp: Date.now(),
      level,
      action,
      details
    };
    await Storage.saveLog(entry);
  },
  info: (action, d = {}) => Logger.log("info", action, d),
  warn: (action, d = {}) => Logger.log("warn", action, d),
  error: (action, d = {}) => Logger.log("error", action, d),
  debug: (action, d = {}) => Logger.log("debug", action, d)
};
