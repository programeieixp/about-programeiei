// Loading screen V12: Loading → Welcome!! → the progress ring completes → the avatar flies into
// its place on the home page. Visual motion is CSS; the only script-driven motion is the one-off
// WAAPI flight. Nothing here blocks initialisation: the page is already built behind the overlay.
import { $ } from "./ui.js";
import { motionOn, systemReduce } from "./motion.js";

const SEEN_KEY = "material-you-v6-loader-seen";
const MAX_WAIT_MS = 4500;     // hard ceiling: the loader always goes away
const FONT_WAIT_MS = 2500;    // fonts are nice-to-have; never hold the screen for them
const FLIGHT_MS = 880;        // avatar flight into the hero
const COMPLETE_MS = 420;      // progress ring closes before the flight starts
const WELCOME_TEXT = "Welcome!!";

// Returning visitors in the same tab get a shorter, still polished sequence.
const returning = (() => {
  try {
    const seen = sessionStorage.getItem(SEEN_KEY) === "1";
    sessionStorage.setItem(SEEN_KEY, "1");
    return seen;
  } catch {
    return false;
  }
})();
const MIN_DISPLAY_MS = returning ? 1700 : 3000;
const WELCOME_AT_MS = returning ? 450 : 1300;

const loader = $("loader");
const label = $("loader-label");
const startedAt = performance.now();
let finished = false;

// Reduced motion from the in-app switch or the OS setting: no choreography, no flight.
const reduced = () => !motionOn() || systemReduce.matches;

function writeWelcome() {
  if (!label) return;
  label.classList.remove("is-leaving");
  label.textContent = "";
  [...WELCOME_TEXT].forEach((ch, i) => {
    const span = document.createElement("span");
    span.className = "ch";
    span.style.setProperty("--i", i);
    span.textContent = ch;
    label.appendChild(span);
  });
  label.setAttribute("aria-label", WELCOME_TEXT);
}

function scheduleWelcome() {
  if (!label) return;
  setTimeout(() => {
    if (finished) return;
    if (!reduced()) {
      label.classList.add("is-leaving");   // "Loading" and its dots lift away…
      setTimeout(writeWelcome, 260);        // …then the letters rise in
    } else {
      writeWelcome();
    }
  }, WELCOME_AT_MS);
}

// Fly a copy of the loader avatar into the exact position of the hero avatar.
function flyAvatarToHero() {
  const from = loader.querySelector(".loader-avatar");
  const to = $("profile-image");
  if (!from || !to || !from.animate) return false;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  if (!a.width || !b.width) return false;
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const scale = b.width / a.width;
  const flight = from.animate(
    [
      { transform: "translate3d(0,0,0) scale(1)" },
      { transform: `translate3d(${dx}px,${dy}px,0) scale(${scale})` },
    ],
    { duration: FLIGHT_MS, easing: "cubic-bezier(.22,.9,.24,1)", fill: "forwards" }
  );
  flight.onfinish = () => document.documentElement.classList.remove("landing");
  return true;
}

function land() {
  const root = document.documentElement;
  // Reveals start as the avatar lands, so the page never animates under the loader.
  document.dispatchEvent(new Event("site:ready"));

  if (reduced() || !flyAvatarToHero()) {
    root.classList.remove("landing", "is-loading");
    loader.classList.add("is-done");
    return;
  }
  loader.classList.add("is-leaving");
  setTimeout(() => {
    root.classList.remove("is-loading");
    loader.classList.add("is-done");
  }, FLIGHT_MS + 120);
}

function finish() {
  if (finished || !loader) return;
  const remaining = MIN_DISPLAY_MS - (performance.now() - startedAt);
  if (remaining > 0) {
    setTimeout(finish, remaining);
    return;
  }
  finished = true;
  if (reduced()) {
    land();
    return;
  }
  // Close the progress ring, then land.
  loader.classList.add("is-complete");
  setTimeout(land, COMPLETE_MS);
}

function whenPageLoaded() {
  if (document.readyState === "complete") return null;
  return new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
}

function whenFontsReady() {
  const timeout = new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS));
  return Promise.race([document.fonts?.ready ?? null, timeout]);
}

// The profile photo is the one essential image. A broken image must not trap the user.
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
  loader.style.setProperty("--progress-ms", `${MIN_DISPLAY_MS - 300}ms`);
  if (reduced()) loader.classList.add("is-reduced");
  // Hold the avatar in the hero until it has landed, so the flight is the only copy visible.
  if (!reduced()) document.documentElement.classList.add("landing");
  scheduleWelcome();

  const essentials = [whenPageLoaded(), whenFontsReady(), whenAvatarReady()].filter(Boolean);
  const ready = Promise.all(essentials).catch(() => {});
  const hardStop = new Promise((resolve) => setTimeout(resolve, MAX_WAIT_MS));
  Promise.race([ready, hardStop]).then(finish);

  // Any runtime error during startup also releases the screen.
  window.addEventListener("error", finish, { once: true });
  window.addEventListener("unhandledrejection", finish, { once: true });
}
