// Loading sequence: Loading → Welcome → the avatar flies into its place on the home page.
// Continuous motion is transform/opacity (WAAPI for the one-off flight). Nothing here
// blocks initialisation: the page is already built behind the overlay.
import { $ } from "./ui.js";
import { motionOn } from "./motion.js";

const MAX_WAIT_MS = 4500;     // hard ceiling: the loader always goes away
const MIN_DISPLAY_MS = 3000;  // long enough for the full sequence, even on cached loads
const FONT_WAIT_MS = 2500;    // fonts are nice-to-have; never hold the screen for them
const WELCOME_AT_MS = 1300;   // when "Loading" hands over to "Welcome"
const FLIGHT_MS = 880;        // avatar flight into the hero
const WELCOME_TEXT = "Welcome!!";

const loader = $("loader");
const label = $("loader-label");
const startedAt = performance.now();
let finished = false;

// "Welcome" is written letter by letter so each glyph can spring in with its own delay.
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
    if (motionOn()) {
      label.classList.add("is-leaving");           // "Loading" lifts away…
      setTimeout(writeWelcome, 260);                // …then the letters rise in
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

function finish() {
  if (finished || !loader) return;
  const remaining = MIN_DISPLAY_MS - (performance.now() - startedAt);
  if (remaining > 0) {
    setTimeout(finish, remaining);
    return;
  }
  finished = true;
  const root = document.documentElement;
  // Tell the page the loading sequence is over, so reveals start as the avatar lands.
  document.dispatchEvent(new Event("site:ready"));

  if (!motionOn() || !flyAvatarToHero()) {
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
  // Hold the avatar in the hero until it has landed, so the flight is the only copy visible.
  if (motionOn()) document.documentElement.classList.add("landing");
  scheduleWelcome();

  const essentials = [whenPageLoaded(), whenFontsReady(), whenAvatarReady()].filter(Boolean);
  const ready = Promise.all(essentials).catch(() => {});
  const hardStop = new Promise((resolve) => setTimeout(resolve, MAX_WAIT_MS));
  Promise.race([ready, hardStop]).then(finish);

  // Any runtime error during startup also releases the screen.
  window.addEventListener("error", finish, { once: true });
  window.addEventListener("unhandledrejection", finish, { once: true });
}
