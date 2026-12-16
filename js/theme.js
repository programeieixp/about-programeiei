// Theme: palette, light/dark mode, typeface, motion, and seasonal atmosphere.
import { PALETTES, read, write, remove } from "./store.js";
import { FONTS, FONT_GROUPS, DEFAULT_FONT, findFont } from "./fonts.js";
import { $ } from "./ui.js";
import { setReduceMotion, systemReduce } from "./motion.js";
import { currentSeason } from "./seasons.js";

const body = document.body;
const themeMeta = document.querySelector('meta[name="theme-color"]');
const modeQuery = window.matchMedia("(prefers-color-scheme: light)");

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

// Fetch one Google Fonts family the first time it is chosen. Roboto is already linked in index.html.
function loadFontStylesheet(font) {
  if (!font.family || document.querySelector(`link[data-font="${font.name}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.dataset.font = font.name;
  link.href = `https://fonts.googleapis.com/css2?family=${font.family.replace(/ /g, "+")}:wght@${font.weights}&display=swap`;
  document.head.appendChild(link);
}

// Build the grouped list once from the catalog.
function populateFontSelect() {
  const select = $("font-select");
  if (select.options.length) return;
  FONT_GROUPS.forEach((group) => {
    const optgroup = document.createElement("optgroup");
    optgroup.label = group;
    FONTS.filter((font) => font.group === group).forEach((font) => {
      optgroup.appendChild(new Option(font.name, font.name));
    });
    select.appendChild(optgroup);
  });
}

function applyFont(name) {
  const font = findFont(name);
  body.style.setProperty("--font", font.stack);
  loadFontStylesheet(font);
  $("font-select").value = font.name;
  document.querySelectorAll(".font-preview").forEach((line) => { line.style.fontFamily = font.stack; });
  const caption = $("font-name");
  if (caption) caption.textContent = `${font.name} · ${font.group}`;
  return font.name;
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
  applyFont(DEFAULT_FONT);
  applyMode("system");
  setReduceMotion(false);
  applyPalette("violet");
  applySeason();
}

export function initTheme() {
  seasonOn = read("season", "true") === "true";
  $("season-switch").setAttribute("aria-checked", String(seasonOn));
  populateFontSelect();
  applyFont(read("font", DEFAULT_FONT));
  applyMode(read("mode", "system"));
  setReduceMotion(read("motion", "false") === "true");
  applySeason();

  // Follow the OS when in system mode or when the OS reduce-motion setting changes.
  modeQuery.addEventListener?.("change", () => {
    if (read("mode", "system") === "system") applyMode("system");
  });
  systemReduce.addEventListener?.("change", () => setReduceMotion(read("motion", "false") === "true"));
}
