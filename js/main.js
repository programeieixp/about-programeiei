// Entry point. Each module owns one concern and registers its listeners exactly once.
import { initLoader } from "./loader.js";
import { initTheme } from "./theme.js";
import { initSettings } from "./settings.js";
import { initClock } from "./clock.js";
import { initDevice } from "./device.js";
import { initEffects } from "./effects.js";
import { initAvatarStudio } from "./avatar-studio.js";
import { $, toast } from "./ui.js";
import { motionOn } from "./motion.js";
import { initCustomization } from "./customization.js";

function init() {
  initLoader();
  initTheme();
  initSettings();
  initDevice();
  initClock();
  initAvatarStudio();
  initCustomization();
  initEffects();

  $("brand-home").addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: motionOn() ? "smooth" : "auto" });
  });

  $("copy-handle").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("@programeieimc");
      toast("Username copied");
    } catch {
      toast("Copy is unavailable in this browser");
    }
  });
}

init();
