// Seasonal atmosphere. Returns the label, optional avatar and optional accent.
export function currentSeason(date = new Date()) {
  const m = date.getMonth();
  const d = date.getDate();
  if (m === 11 && d >= 18 && d <= 28) return { name: "Christmas atmosphere", avatar: "profile-cm.png", accent: "mint" };
  if (m === 0 && d <= 2) return { name: "New Year", accent: "blue" };
  if ((m === 9 && d >= 20) || (m === 10 && d <= 2)) return { name: "Halloween", accent: "peach" };
  if (m === 3 && d >= 10 && d <= 16) return { name: "Songkran", accent: "blue" };
  if (m === 1 && d >= 10 && d <= 15) return { name: "Valentine", accent: "rose" };
  return { name: "Everyday palette" };
}
