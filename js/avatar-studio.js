// Avatar Shape Studio: builds the decorative SVG frame from a preset or custom path,
// and keeps the hero avatar and the settings preview in sync.
import { read, write } from "./store.js";
import { $ } from "./ui.js";
import { motionOn } from "./motion.js";

const STORAGE_KEY = "avatar-studio";
const DEFAULTS = {
  preset: "organic", petals: 7, speed: 58, direction: "normal", size: 117, depth: 18,
  roundness: 42, morph: 8, glow: 36, border: 2, inner: 80,
  colorA: "#b9a9ff", colorB: "#7ce5df", animate: true, customPath: "",
};
const LIMITS = {
  petals: [4, 16], speed: [12, 120], size: [100, 148], depth: [4, 38], roundness: [0, 100],
  morph: [0, 35], glow: [0, 100], border: [0, 10], inner: [58, 92],
};
const PRESETS = ["circle", "rounded", "squircle", "flower", "multi-flower", "rosette", "scallop", "blob",
  "organic", "starburst", "soft-star", "diamond", "hexagon", "octagon", "custom"];
const FIXED_SIDES = { circle: 0, diamond: 4, hexagon: 6, octagon: 8 };
const OUTPUT_FORMAT = {
  petals: (v) => v, speed: (v) => v + "s", size: (v) => v + "px", depth: (v) => v + "%",
  roundness: (v) => v + "%", morph: (v) => v + "%", glow: (v) => v + "%", border: (v) => v + "px", inner: (v) => v + "%",
};

const wrap = $("avatar-wrap");
const studioWrap = $("studio-preview-wrap");
const wraps = [wrap, studioWrap];
const frames = [$("avatar-frame-path"), $("studio-preview-path")];
const glows = [$("avatar-glow-path"), $("studio-preview-glow")];

let state = { ...DEFAULTS };
let saveTimer = 0;
let frameRequest = 0;
let spinTimer = 0;

const clamp = (key, value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULTS[key];
  const [lo, hi] = LIMITS[key];
  return Math.min(hi, Math.max(lo, n));
};
const validHex = (value, fallback) => (/^#[0-9a-f]{6}$/i.test(value) ? value : fallback);

// Accept path data only: moves/lines/curves/arcs/close, numbers and separators. No markup or scripts.
function isValidPath(d) {
  return typeof d === "string" && d.length > 10 && d.length < 1800
    && /^[MmLlHhVvCcSsQqTtAaZz0-9eE+.,\s-]+$/.test(d) && /[Mm]/.test(d) && /[Zz]/.test(d);
}

function waveAt(preset, a, n) {
  switch (preset) {
    case "rosette": return Math.cos(a * n * 2);
    case "multi-flower": return 0.72 * Math.cos(a * n) + 0.28 * Math.cos(a * n * 2);
    case "scallop": return Math.cos(a * n * 1.5);
    case "blob": case "organic": return 0.58 * Math.sin(a * 3 + 1) + 0.32 * Math.cos(a * 5 - 0.4) + 0.1 * Math.sin(a * 2);
    case "squircle": return Math.cos(a * 4) * 0.06;
    case "rounded": case "circle": return 0;
    default: return n ? Math.cos(a * n) : 0;
  }
}

function amplitudeFor(preset, depth) {
  switch (preset) {
    case "starburst": case "diamond": return 0.42;
    case "soft-star": return 0.2;
    case "hexagon": case "octagon": return 0.08;
    default: return 0.62 * depth;
  }
}

function buildPath(s) {
  if (s.preset === "custom" && isValidPath(s.customPath)) return s.customPath;
  const n = s.preset in FIXED_SIDES ? FIXED_SIDES[s.preset] : s.petals;
  const steps = Math.max(64, (n || 8) * 12);
  const amp = amplitudeFor(s.preset, s.depth / 100);
  let d = "";
  for (let i = 0; i < steps; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / steps;
    const r = 48 * (1 + waveAt(s.preset, a, n) * amp);
    const x = 60 + Math.cos(a) * r;
    const y = 60 + Math.sin(a) * r;
    d += (i ? " L " : "M ") + x.toFixed(2) + " " + y.toFixed(2);
  }
  return d + " Z";
}

function save() {
  write(STORAGE_KEY, JSON.stringify(state));
}

function syncControls() {
  $("avatar-preset").value = state.preset;
  $("avatar-direction").value = state.direction;
  $("avatar-color-a").value = state.colorA;
  $("avatar-color-b").value = state.colorB;
  $("avatar-custom-path").value = state.customPath;
  $("avatar-animation").setAttribute("aria-checked", String(state.animate));
  $("custom-path-control").hidden = state.preset !== "custom";
  $("studio-shape-name").textContent = $("avatar-preset").selectedOptions[0]?.textContent ?? state.preset;
  Object.keys(LIMITS).forEach((key) => {
    $("avatar-" + key).value = state[key];
    $("avatar-" + key + "-value").textContent = OUTPUT_FORMAT[key](state[key]);
  });
}

function render() {
  const d = buildPath(state);
  const morph = 1 + state.morph / 1000;
  const bloom = Math.max(3, 9 - state.morph / 7);
  const radius = (100 - state.roundness * 0.62) + "%";
  wraps.forEach((el) => {
    el.dataset.preset = state.preset;
    el.style.setProperty("--avatar-speed", state.speed + "s");
    el.style.setProperty("--avatar-direction", state.direction === "reverse" ? "reverse" : "normal");
    el.style.setProperty("--avatar-inner", state.inner / 100);
    el.style.setProperty("--avatar-glow", state.glow / 100);
    el.style.setProperty("--avatar-border", state.border + "px");
    el.style.setProperty("--avatar-radius", radius);
    el.style.setProperty("--avatar-morph", String(morph));
    el.style.setProperty("--avatar-bloom", bloom + "s");
    el.classList.toggle("is-animating", state.animate);
  });
  wrap.style.setProperty("--avatar-size", state.size + "px");
  frames.forEach((el) => { el.setAttribute("d", d); el.setAttribute("stroke-width", state.border); });
  glows.forEach((el) => { el.setAttribute("d", d); el.setAttribute("opacity", state.glow / 100); });
  $("avatar-stop-a").setAttribute("stop-color", state.colorA);
  $("avatar-stop-b").setAttribute("stop-color", state.colorB);
  $("studio-stop-a").setAttribute("stop-color", state.colorA);
  $("studio-stop-b").setAttribute("stop-color", state.colorB);
  syncControls();
}

// Coalesce rapid slider input into one frame and debounce storage writes.
function touch({ immediate = false } = {}) {
  if (!frameRequest) frameRequest = requestAnimationFrame(() => { frameRequest = 0; render(); });
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, immediate ? 0 : 250);
}

function spin() {
  if (!motionOn()) return;
  wrap.classList.remove("is-tapping");
  void wrap.offsetWidth; // restart the tap animation
  wrap.classList.add("is-tapping");
  clearTimeout(spinTimer);
  spinTimer = setTimeout(() => wrap.classList.remove("is-tapping"), 1300);
}

function loadState() {
  let saved = {};
  try {
    saved = JSON.parse(read(STORAGE_KEY, "{}")) || {};
  } catch {
    saved = {};
  }
  const next = { ...DEFAULTS, ...saved };
  Object.keys(LIMITS).forEach((key) => { next[key] = clamp(key, next[key]); });
  next.colorA = validHex(next.colorA, DEFAULTS.colorA);
  next.colorB = validHex(next.colorB, DEFAULTS.colorB);
  if (!isValidPath(next.customPath)) next.customPath = "";
  if (!["normal", "reverse"].includes(next.direction)) next.direction = "normal";
  if (!PRESETS.includes(next.preset)) next.preset = "flower";
  if (typeof next.animate !== "boolean") next.animate = true;
  return next;
}

export function initAvatarStudio() {
  state = loadState();

  Object.keys(LIMITS).forEach((key) => {
    $("avatar-" + key).addEventListener("input", (e) => {
      state[key] = clamp(key, e.target.value);
      touch();
    });
  });
  $("avatar-preset").addEventListener("change", (e) => { state.preset = e.target.value; touch({ immediate: true }); });
  $("avatar-direction").addEventListener("change", (e) => { state.direction = e.target.value; touch({ immediate: true }); });
  $("avatar-color-a").addEventListener("input", (e) => { state.colorA = validHex(e.target.value, state.colorA); touch(); });
  $("avatar-color-b").addEventListener("input", (e) => { state.colorB = validHex(e.target.value, state.colorB); touch(); });
  $("avatar-custom-path").addEventListener("input", (e) => { state.customPath = e.target.value.trim(); touch(); });
  $("avatar-animation").addEventListener("click", () => { state.animate = !state.animate; touch({ immediate: true }); });
  $("avatar-reset").addEventListener("click", () => { state = { ...DEFAULTS }; touch({ immediate: true }); });
  $("avatar-spin").addEventListener("click", spin);
  $("avatar").addEventListener("click", spin);

  // Keep the preview photo matching whatever the site is showing (seasonal photo included).
  const previewImage = $("studio-preview-image");
  document.addEventListener("profile:change", (e) => { previewImage.src = e.detail.src; });
  previewImage.src = $("profile-image").getAttribute("src");

  render();
}
