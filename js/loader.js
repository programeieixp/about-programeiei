// Loading screen controller. Keep the expressive loader visible long enough to be seen,
// even when every asset is already cached. It never blocks website initialisation.
import { $ } from "./ui.js";

const MAX_WAIT_MS = 4500;
const MIN_DISPLAY_MS = 3600;
const FONT_WAIT_MS = 2500;
const loader = $("loader");
const startedAt = performance.now();
let finished = false;
const label = $("loader-label");

// Show a clear two-step intro: loading first, then the welcome message.
setTimeout(() => {
  if (!label || finished) return;
  label.textContent = "Welcome!!";
  label.classList.add("is-welcome");
}, 1250);

function finish() {
  if (finished || !loader) return;
  const remaining = MIN_DISPLAY_MS - (performance.now() - startedAt);
  if (remaining > 0) {
    setTimeout(finish, remaining);
    return;
  }
  finished = true;
  document.documentElement.classList.remove("is-loading");
  loader.classList.add("is-done");
}

function whenPageLoaded() {
  if (document.readyState === "complete") return null;
  return new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
}

function whenFontsReady() {
  const timeout = new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS));
  return Promise.race([document.fonts?.ready ?? null, timeout]);
}

function whenAvatarReady() {
  const img = $("profile-image");
  if (!img) return null;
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

  window.addEventListener("error", finish, { once: true });
  window.addEventListener("unhandledrejection", finish, { once: true });
}
