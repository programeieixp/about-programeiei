// Local storage helpers. Keys keep the v6 prefix so saved visitor settings still load.
export const PREFIX = "material-you-v6-";
export const PALETTES = ["violet", "rose", "mint", "blue", "peach"];
export const FONTS = ["Roboto Flex", "Roboto"];

export function read(key, fallback) {
  try {
    const value = localStorage.getItem(PREFIX + key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, String(value));
  } catch {
    /* storage unavailable (private mode, quota): settings still apply for this visit */
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}
