// Settings sheet: open/close, focus management, and the appearance controls.
import { read } from "./store.js";
import { $, toast } from "./ui.js";
import { motionOn } from "./motion.js";
import { setPalette, setMode, setFont, setMotionPreference, setSeasonEnabled, resetAppearance } from "./theme.js";

const sheet = $("settings-sheet");
const scrim = $("scrim");
const openButton = $("settings-open");
const closeButton = $("settings-close");
const FOCUSABLE = 'a[href],button:not([disabled]),select:not([disabled]),input:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

let returnFocus = null;
let closeTimer = 0;
const isOpen = () => sheet.classList.contains("open");

export function openSettings() {
  clearTimeout(closeTimer);
  returnFocus = document.activeElement;
  sheet.inert = false;
  sheet.setAttribute("aria-hidden", "false");
  sheet.classList.add("open");
  scrim.classList.add("open");
  openButton.setAttribute("aria-expanded", "true");
  requestAnimationFrame(() => closeButton.focus({ preventScroll: true }));
}

export function closeSettings() {
  if (!isOpen()) return;
  sheet.classList.remove("open");
  scrim.classList.remove("open");
  sheet.setAttribute("aria-hidden", "true");
  openButton.setAttribute("aria-expanded", "false");
  // Make the closed sheet inert after its exit animation, so hidden controls are not tabbable.
  const lock = () => { if (!isOpen()) sheet.inert = true; };
  if (motionOn()) closeTimer = setTimeout(lock, 520);
  else lock();
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
}

function onKeydown(event) {
  if (!isOpen()) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeSettings();
    return;
  }
  if (event.key !== "Tab") return;
  const items = [...sheet.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || !sheet.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !sheet.contains(active))) {
    event.preventDefault();
    first.focus();
  }
}

export function initSettings() {
  sheet.inert = true;
  openButton.addEventListener("click", openSettings);
  $("customize-button").addEventListener("click", openSettings);
  $("mobile-settings").addEventListener("click", openSettings);
  closeButton.addEventListener("click", closeSettings);
  $("settings-done").addEventListener("click", closeSettings);
  scrim.addEventListener("click", closeSettings);
  document.addEventListener("keydown", onKeydown);

  document.querySelectorAll(".swatch").forEach((button) => {
    button.addEventListener("click", () => setPalette(button.dataset.color));
  });
  $("mode-select").addEventListener("change", (e) => setMode(e.target.value));
  $("font-select").addEventListener("change", (e) => setFont(e.target.value));
  $("motion-switch").addEventListener("click", () => {
    setMotionPreference(read("motion", "false") !== "true");
  });
  $("season-switch").addEventListener("click", () => {
    setSeasonEnabled($("season-switch").getAttribute("aria-checked") !== "true");
  });
  $("reset-settings").addEventListener("click", () => {
    resetAppearance();
    toast("Appearance reset");
  });
}
