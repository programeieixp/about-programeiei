// Shared DOM helpers and the snackbar.
export const $ = (id) => document.getElementById(id);

let hideTimer = 0;
export function toast(message) {
  const el = $("snackbar");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => el.classList.remove("show"), 2200);
}
