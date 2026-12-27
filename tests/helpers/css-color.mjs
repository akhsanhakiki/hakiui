/** Just enough CSS colour evaluation to measure contrast of the kit's tokens. */
const clamp01 = (n) => Math.min(1, Math.max(0, n));
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const toOklab = ([r, g, b]) => {
  const [R, G, B] = [r, g, b].map(lin);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const fromOklab = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((c) => clamp01(gam(clamp01(c))));
};

/** Splits on `separator` outside parentheses. */
export const split = (text, separator = ",") => {
  const parts = [];
  let depth = 0, current = "";
  for (const ch of text) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === separator && depth === 0) { parts.push(current.trim()); current = ""; } else current += ch;
  }
  parts.push(current.trim());
  return parts.filter(Boolean);
};

/** Replaces every var() using `vars`, falling back like the browser does. */
export function expand(value, vars) {
  const at = value.indexOf("var(");
  if (at < 0) return value;
  let depth = 0, end = at + 3;
  for (; end < value.length; end++) {
    if (value[end] === "(") depth++;
    if (value[end] === ")" && --depth === 0) break;
  }
  const [name, ...fallback] = split(value.slice(at + 4, end));
  const found = vars[name] ?? (fallback.length ? fallback.join(", ") : undefined);
  if (found === undefined) throw new Error(`${name} is not set and has no fallback`);
  return expand(value.slice(0, at) + found + value.slice(end + 1), vars);
}

/** Any colour value the kit uses, as [r, g, b, a] in 0-1. */
export function color(value, vars = {}) {
  const v = expand(value.replace(/\s*!important$/, ""), vars).trim();
  if (v === "transparent") return [0, 0, 0, 0];
  if (v === "white") return [1, 1, 1, 1];
  if (v === "black") return [0, 0, 0, 1];
  let m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) {
    const hex = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).concat(1);
  }
  m = v.match(/^rgb\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)\s*(?:\/\s*([\d.]+))?\)$/);
  if (m) return [m[1] / 255, m[2] / 255, m[3] / 255, m[4] === undefined ? 1 : Number(m[4])];
  m = v.match(/^color-mix\(in (srgb|oklab),(.*)\)$/s);
  if (m) {
    const [first, second] = split(m[2]).map((part) => {
      const p = part.match(/^(.*?)\s+([\d.]+)%$/s);
      return p ? { c: color(p[1]), w: p[2] / 100 } : { c: color(part) };
    });
    const w1 = first.w ?? (second.w === undefined ? 0.5 : 1 - second.w);
    const w2 = second.w ?? 1 - w1;
    const alpha = first.c[3] * w1 + second.c[3] * w2;
    const space = m[1] === "oklab" ? [toOklab, fromOklab] : [(c) => c.slice(0, 3), (c) => c];
    const [x, y] = [space[0](first.c), space[0](second.c)];
    const mixed = alpha ? x.map((n, i) => (n * first.c[3] * w1 + y[i] * second.c[3] * w2) / alpha) : [0, 0, 0];
    return [...space[1](mixed), alpha / Math.min(1, w1 + w2)];
  }
  throw new Error(`Cannot read the colour "${v}"`);
}

/** `top` painted over the opaque colour `under`. */
export const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);

export function contrast(a, b) {
  const l = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const [x, y] = [l(a), l(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
