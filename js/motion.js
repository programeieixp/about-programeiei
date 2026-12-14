// Reduced-motion state. The body class is the single source of truth for components.
import { $ } from "./ui.js";

export const systemReduce = window.matchMedia("(prefers-reduced-motion: reduce)");

export const motionOn = () => !document.body.classList.contains("reduce-motion");

export function setReduceMotion(userPreference) {
  const on = Boolean(userPreference || systemReduce.matches);
  document.body.classList.toggle("reduce-motion", on);
  $("motion-switch").setAttribute("aria-checked", String(on));
  return on;
}
