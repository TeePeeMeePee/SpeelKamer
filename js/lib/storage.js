/**
 * storage.js — veilige wrapper rond localStorage.
 * Alle sleutels krijgen het voorvoegsel "puzzelkamer:" zodat ze niet botsen
 * met andere sites op hetzelfde domein (handig op github.io).
 */
const PREFIX = 'puzzelkamer:';

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* privé-modus of opslag vol: spel werkt gewoon door zonder opslaan */
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* negeren */
    }
  },
};
