// Pure helpers for the light and dark themes. No DOM here, so tests/theme.test.mjs can cover them.
// assets/js/rail-init.js repeats resolveTheme in plain script (it runs before first paint), so keep the two in step.

export const THEMES = ["light", "dark"];

// The browser bar colour for each theme (<meta name="theme-color">): the page background, --bone.
export const THEME_COLOR = { light: "#F6F1E7", dark: "#1C1A17" };

// A saved choice wins; with none, follow the device setting.
export function resolveTheme(saved, systemDark) {
  return THEMES.includes(saved) ? saved : systemDark ? "dark" : "light";
}

export const otherTheme = (theme) => (theme === "dark" ? "light" : "dark");

// The header button names the action it performs, as the Outline button does ("Show outline" / "Hide outline").
export const toggleLabel = (theme) => `Switch to ${otherTheme(theme)} theme`;

// ---- colour maths (WCAG 2) ----

// "#RRGGBB" or "rgba(r, g, b, a)" -> { r, g, b, a } with r, g, b in 0..255.
export function parseColor(text) {
  const s = String(text).trim();
  let m = s.match(/^#([0-9a-f]{6})$/i);
  if (m) {
    const n = parseInt(m[1], 16);
    return { r: n >> 16, g: (n >> 8) & 255, b: n & 255, a: 1 };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  throw new Error(`Cannot parse colour: ${text}`);
}

// A colour with alpha painted over an opaque background, as the browser composites it.
export function over(top, bottom) {
  const t = parseColor(top), b = parseColor(bottom);
  const mix = (x, y) => Math.round(x * t.a + y * (1 - t.a));
  const hex = (v) => v.toString(16).padStart(2, "0");
  return `#${hex(mix(t.r, b.r))}${hex(mix(t.g, b.g))}${hex(mix(t.b, b.b))}`.toUpperCase();
}

const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };

export function luminance(color) {
  const { r, g, b } = parseColor(color);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
