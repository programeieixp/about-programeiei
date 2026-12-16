// Scroll and visual effects: section reveal, off-screen pausing, nav highlighting,
// smooth in-page navigation, and touch ripples. Every listener is registered once.
import { $ } from "./ui.js";
import { motionOn } from "./motion.js";

const RIPPLE_TARGETS = "a.social-card,button.filled-button,button.tonal-button,button.icon-button,button.copy-button,button.text-button,button.swatch,.bottom-nav a,.bottom-nav button";

// Reveal: content enters in a staggered sequence once the loading sequence hands over.
// Each element's transition delay is set only for its entrance and cleared afterwards,
// so hover transitions stay immediate.
function initReveal() {
  const items = [...document.querySelectorAll(".reveal")];
  if (!motionOn() || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  document.documentElement.classList.add("js-reveal"); // hidden until observed

  const start = () => {
    let order = 0;
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        el.style.transitionDelay = Math.min(order++, 9) * 75 + "ms";
        el.classList.add("is-visible");
        io.unobserve(el);
        el.addEventListener("transitionend", () => { el.style.transitionDelay = ""; }, { once: true });
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    items.forEach((el) => io.observe(el));
  };

  if (document.documentElement.classList.contains("is-loading")) {
    // Wait for the loader's hand-over, then let the avatar land before content enters.
    document.addEventListener("site:ready", () => setTimeout(start, 360), { once: true });
  } else {
    start();
  }
}

function initOffscreenPause() {
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target.classList.toggle("is-offscreen", !entry.isIntersecting);
  }, { threshold: 0 });
  document.querySelectorAll("[data-pause-offscreen]").forEach((el) => io.observe(el));
  document.addEventListener("visibilitychange", () => {
    document.body.classList.toggle("is-offscreen", document.hidden);
  });
}

function initNav() {
  const links = [...document.querySelectorAll('.bottom-nav a[href^="#"]')];
  const setActive = (hash) => {
    links.forEach((a) => {
      const on = a.getAttribute("href") === hash;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  };

  links.forEach((a) => {
    a.addEventListener("click", (event) => {
      const target = document.getElementById(a.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      setActive(a.getAttribute("href"));
      const go = () => {
        history.replaceState(null, "", a.hash);
        target.scrollIntoView({ behavior: motionOn() ? "smooth" : "auto", block: "start" });
      };
      if (motionOn() && document.startViewTransition) document.startViewTransition(go);
      else go();
    });
  });

  if (!("IntersectionObserver" in window)) return;
  const sections = ["home", "links", "about-info"].map((id) => document.getElementById(id)).filter(Boolean);
  const io = new IntersectionObserver((entries) => {
    const top = entries
      .filter((e) => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (top) setActive("#" + top.target.id);
  }, { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.15, 0.4] });
  sections.forEach((s) => io.observe(s));
}

function initRipples() {
  document.addEventListener("pointerdown", (event) => {
    if (!motionOn() || event.button > 0) return;
    const target = event.target.closest(RIPPLE_TARGETS);
    if (!target || target.disabled) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;
    const span = document.createElement("span");
    span.className = "ripple";
    Object.assign(span.style, {
      width: size + "px",
      height: size + "px",
      left: x - rect.left - size / 2 + "px",
      top: y - rect.top - size / 2 + "px",
    });
    target.appendChild(span);
    span.addEventListener("animationend", () => span.remove(), { once: true });
  }, { passive: true });
}

export function initEffects() {
  initReveal();
  initOffscreenPause();
  initNav();
  initRipples();
}
