// Theme: palette, light/dark mode, typeface, motion, and seasonal atmosphere.
import { PALETTES, FONTS, read, write, remove } from "./store.js";
import { $ } from "./ui.js";
import { setReduceMotion, systemReduce } from "./motion.js";
import { currentSeason } from "./seasons.js";

const body = document.body;
const themeMeta = document.querySelector('meta[name="theme-color"]');
const modeQuery = window.matchMedia("(prefers-color-scheme: light)");
const FONT_STACKS = { "Roboto Flex": '"Roboto Flex", Roboto, Arial, sans-serif', Roboto: "Roboto, Arial, sans-serif" };

let seasonOn = true;

function applyPalette(name) {
  const palette = PALETTES.includes(name) ? name : "violet";
  body.dataset.accent = palette;
  document.querySelectorAll(".swatch").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.color === palette)));
  return palette;
}

function applyMode(mode) {
  const valid = ["system", "dark", "light"].includes(mode) ? mode : "system";
  const dark = valid === "dark" || (valid === "system" && !modeQuery.matches);
  body.classList.toggle("light", !dark);
  $("mode-select").value = valid;
  themeMeta.content = dark ? "#111318" : "#faf8ff";
  return valid;
}

function applyFont(name) {
  const font = FONTS.includes(name) ? name : "Roboto Flex";
  body.style.setProperty("--font", FONT_STACKS[font]);
  $("font-select").value = font;
  return font;
}

// Tell other modules (the avatar studio preview) that the profile photo changed.
function setProfileImage(src) {
  const img = $("profile-image");
  if (img.getAttribute("src") !== src) img.src = src;
  document.dispatchEvent(new CustomEvent("profile:change", { detail: { src } }));
}

function applySeason() {
  const season = currentSeason();
  $("season-label").textContent = season.name;
  const stored = read("accent", "violet");
  if (seasonOn) {
    applyPalette(season.accent && stored === "violet" ? season.accent : stored);
    setProfileImage(season.avatar || "profile.png");
  } else {
    applyPalette(stored);
    setProfileImage("profile.png");
  }
}

export function setPalette(name) {
  write("accent", applyPalette(name));
}
export function setMode(mode) {
  write("mode", applyMode(mode));
}
export function setFont(name) {
  write("font", applyFont(name));
}
export function setMotionPreference(on) {
  write("motion", on);
  setReduceMotion(on);
}
export function setSeasonEnabled(on) {
  seasonOn = on;
  write("season", on);
  $("season-switch").setAttribute("aria-checked", String(on));
  applySeason();
}
export function resetAppearance() {
  ["accent", "mode", "font", "motion", "season"].forEach(remove);
  seasonOn = true;
  $("season-switch").setAttribute("aria-checked", "true");
  applyFont("Roboto Flex");
  applyMode("system");
  setReduceMotion(false);
  applyPalette("violet");
  applySeason();
}

export function initTheme() {
  seasonOn = read("season", "true") === "true";
  $("season-switch").setAttribute("aria-checked", String(seasonOn));
  applyFont(read("font", "Roboto Flex"));
  applyMode(read("mode", "system"));
  setReduceMotion(read("motion", "false") === "true");
  applySeason();

  // Follow the OS when in system mode or when the OS reduce-motion setting changes.
  modeQuery.addEventListener?.("change", () => {
    if (read("mode", "system") === "system") applyMode("system");
  });
  systemReduce.addEventListener?.("change", () => setReduceMotion(read("motion", "false") === "true"));
}
