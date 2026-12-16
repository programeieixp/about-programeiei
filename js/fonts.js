// Typeface catalog. One source of truth for the Settings list, the preview and the CSS stacks.
// Only the chosen family is fetched from Google Fonts (see loadFontStylesheet in theme.js);
// Roboto and Roboto Flex are already linked in index.html, so they cost nothing extra.

const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';
// System Thai faces, used as fallbacks so Thai text still looks right if a web font has not loaded yet.
const THAI_SYSTEM = '"Leelawadee UI", Thonburi, Tahoma';

// Groups appear in this order in Settings.
export const FONT_GROUPS = ["Modern sans", "Geometric", "Rounded", "Serif", "Thai"];

// name: label shown in Settings and stored in localStorage
// family: Google Fonts family (null = already linked in index.html or system only)
// weights: weights to request from Google Fonts
// stack: full font-family value
export const FONTS = [
  { name: "Roboto Flex", group: "Modern sans", family: null, stack: '"Roboto Flex", Roboto, Arial, sans-serif' },
  { name: "Roboto", group: "Modern sans", family: null, stack: "Roboto, Arial, sans-serif" },
  { name: "Inter", group: "Modern sans", family: "Inter", weights: "400;500;600;700", stack: `"Inter", ${SANS}` },
  { name: "Manrope", group: "Modern sans", family: "Manrope", weights: "400;500;600;700;800", stack: `"Manrope", ${SANS}` },
  { name: "DM Sans", group: "Modern sans", family: "DM Sans", weights: "400;500;600;700", stack: `"DM Sans", ${SANS}` },
  { name: "Outfit", group: "Geometric", family: "Outfit", weights: "400;500;600;700", stack: `"Outfit", ${SANS}` },
  { name: "Poppins", group: "Geometric", family: "Poppins", weights: "400;500;600;700", stack: `"Poppins", ${SANS}` },
  { name: "Quicksand", group: "Rounded", family: "Quicksand", weights: "400;500;600;700", stack: `"Quicksand", ${SANS}` },
  { name: "Nunito", group: "Rounded", family: "Nunito", weights: "400;500;600;700", stack: `"Nunito", ${SANS}` },
  { name: "Fredoka", group: "Rounded", family: "Fredoka", weights: "400;500;600;700", stack: `"Fredoka", ${SANS}` },
  { name: "Lora", group: "Serif", family: "Lora", weights: "400;500;600;700", stack: `"Lora", ${SERIF}` },
  { name: "Playfair Display", group: "Serif", family: "Playfair Display", weights: "400;500;600;700", stack: `"Playfair Display", ${SERIF}` },
  { name: "Cormorant Garamond", group: "Serif", family: "Cormorant Garamond", weights: "400;500;600;700", stack: `"Cormorant Garamond", ${SERIF}` },
  { name: "Noto Sans Thai", group: "Thai", family: "Noto Sans Thai", weights: "400;500;600;700", stack: `"Noto Sans Thai", ${THAI_SYSTEM}, ${SANS}` },
  { name: "Prompt", group: "Thai", family: "Prompt", weights: "400;500;600;700", stack: `"Prompt", ${THAI_SYSTEM}, ${SANS}` },
  { name: "Kanit", group: "Thai", family: "Kanit", weights: "400;500;600;700", stack: `"Kanit", ${THAI_SYSTEM}, ${SANS}` },
  { name: "Sarabun", group: "Thai", family: "Sarabun", weights: "400;500;600;700", stack: `"Sarabun", ${THAI_SYSTEM}, ${SANS}` },
  { name: "IBM Plex Sans Thai", group: "Thai", family: "IBM Plex Sans Thai", weights: "400;500;600;700", stack: `"IBM Plex Sans Thai", ${THAI_SYSTEM}, ${SANS}` },
  { name: "Noto Serif Thai", group: "Thai", family: "Noto Serif Thai", weights: "400;500;600;700", stack: `"Noto Serif Thai", ${THAI_SYSTEM}, ${SERIF}` },
  { name: "Pridi", group: "Thai", family: "Pridi", weights: "400;500;600;700", stack: `"Pridi", ${THAI_SYSTEM}, ${SERIF}` },
];

export const DEFAULT_FONT = "Roboto Flex";

export function findFont(name) {
  return FONTS.find((font) => font.name === name) ?? FONTS.find((font) => font.name === DEFAULT_FONT);
}
