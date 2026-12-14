// Device and platform labels in the "At a glance" panel. Computed once.
import { $ } from "./ui.js";

export function initDevice() {
  const ua = navigator.userAgent || "";
  const platform = navigator.userAgentData?.platform || navigator.platform || "";
  const tablet = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua));
  const mobile = navigator.userAgentData?.mobile ?? /Android|iPhone|iPod|Mobile/i.test(ua);
  $("device").textContent = tablet ? "Tablet" : mobile ? "Mobile" : "Desktop";

  const probe = ua + platform;
  let os = "Unknown";
  if (/Android/i.test(probe)) os = "Android";
  else if (/iPhone|iPad/i.test(probe)) os = "iOS";
  else if (/Win/i.test(probe)) os = "Windows";
  else if (/Mac/i.test(probe)) os = "macOS";
  else if (/Linux/i.test(probe)) os = "Linux";
  $("platform").textContent = os;
}
