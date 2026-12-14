// Loading screen controller. The overlay is already visible from first paint (see index.html),
// so this module only decides when to hide it. It never blocks website initialisation.
import { $ } from "./ui.js";

const MAX_WAIT_MS = 4500;   // hard ceiling: the loader always goes away
const FONT_WAIT_MS = 2500;  // fonts are nice-to-have; do not hold the screen for them
const loader = $("loader");
let finished = false;

function finish() {
  if (finished || !loader) return;
  finished = true;
  document.documentElement.classList.remove("is-loading");
  loader.classList.add("is-done");
}

// Resolves when the window load event has fired (or immediately if it already has).
function whenPageLoaded() {
  if (document.readyState === "complete") return null;
  return new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
}

// Fonts: wait briefly, then continue with the fallback face rather than hold the screen.
function whenFontsReady() {
  const timeout = new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS));
  return Promise.race([document.fonts?.ready ?? null, timeout]);
}

// The profile photo is the one essential image. A broken image must not trap the user.
function whenAvatarReady() {
  const img = $("profile-image");
  if (img.complete && img.naturalWidth > 0) return null;
  if (typeof img.decode === "function") return img.decode().catch(() => {});
  return new Promise((resolve) => {
    img.addEventListener("load", resolve, { once: true });
    img.addEventListener("error", resolve, { once: true });
  });
}

export function initLoader() {
  if (!loader) return;
  const essentials = [whenPageLoaded(), whenFontsReady(), whenAvatarReady()].filter(Boolean);
  const ready = Promise.all(essentials).catch(() => {});
  const hardStop = new Promise((resolve) => setTimeout(resolve, MAX_WAIT_MS));
  Promise.race([ready, hardStop]).then(finish);

  // Any runtime error during startup also releases the screen.
  window.addEventListener("error", finish, { once: true });
  window.addEventListener("unhandledrejection", finish, { once: true });
}
