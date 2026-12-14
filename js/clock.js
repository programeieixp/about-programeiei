// Local time, date and greeting. Ticks once per second only while the page is visible.
import { $ } from "./ui.js";

const LOCALE = "th-TH";
const clockEl = $("clock");
const dateEl = $("date");
const greetingEl = $("greeting");
let use24h = true;
let timer = 0;

function greetingFor(hour) {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 21) return "Good evening";
  return "Good night";
}

function render() {
  const now = new Date();
  clockEl.textContent = new Intl.DateTimeFormat(LOCALE, {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: !use24h,
  }).format(now);
  dateEl.textContent = new Intl.DateTimeFormat(LOCALE, {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  }).format(now);
  greetingEl.textContent = greetingFor(now.getHours());
}

function tick() {
  render();
  // Align to the next whole second instead of drifting with setInterval.
  timer = setTimeout(tick, 1000 - (Date.now() % 1000));
}

export function initClock() {
  const toggle = () => { use24h = !use24h; render(); };
  const control = $("clock-toggle");
  control.addEventListener("click", toggle);
  control.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  });
  document.addEventListener("visibilitychange", () => {
    clearTimeout(timer);
    if (!document.hidden) tick();
  });
  tick();
}
