#!/usr/bin/env node
// Measures how a product stands in a picture: cut off, too dark, lost in its ground, too small.
// node check-picture.mjs shot.png [left,top,right,bottom]     the part that holds the product and no words, as 0 to 1
// Reads PNG screenshots (8 bit, not interlaced). Every line starts with "ok", "look" or "fix". Exit code 1 when something needs fixing.
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { pathToFileURL } from "node:url";

/** @returns {{ width: number, height: number, at: (x: number, y: number) => [number, number, number] }} */
export function readPng(bytes) {
  if (bytes.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG");
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20);
  const [depth, type, , , interlaced] = bytes.subarray(24, 29);
  const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[type];
  if (depth !== 8 || !channels || interlaced) throw new Error("only 8 bit PNG without a palette or interlacing");
  const parts = [];
  for (let i = 8; i < bytes.length; ) {
    const length = bytes.readUInt32BE(i);
    if (bytes.toString("latin1", i + 4, i + 8) === "IDAT") parts.push(bytes.subarray(i + 8, i + 8 + length));
    i += length + 12;
  }
  const raw = inflateSync(Buffer.concat(parts)), stride = width * channels, out = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)], row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? out[row + x - channels] : 0, b = y ? out[row + x - stride] : 0, c = x >= channels && y ? out[row + x - stride - channels] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const guess = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter];
      out[row + x] = raw[y * (stride + 1) + 1 + x] + guess;
    }
  }
  return { width, height, at: (x, y) => { const i = y * stride + x * channels; return channels < 3 ? [out[i], out[i], out[i]] : [out[i], out[i + 1], out[i + 2]]; } };
}

const linear = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
/** CIE Lab, so that distances match what people see */
function lab([r, g, b]) {
  const [R, G, B] = [linear(r), linear(g), linear(b)], f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const median = (list, at = 0.5) => [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * at)];

export function measure(picture, [left, top, right, bottom] = [0, 0, 1, 1]) {
  const x0 = Math.round(left * picture.width), y0 = Math.round(top * picture.height), w = Math.round((right - left) * picture.width), h = Math.round((bottom - top) * picture.height);
  const step = Math.max(1, Math.round(Math.max(w, h) / 260)), W = Math.floor(w / step), H = Math.floor(h / step);
  const cells = Array.from({ length: W * H }, (_, i) => lab(picture.at(x0 + (i % W) * step, y0 + Math.floor(i / W) * step)));
  // the ground beside the product: for each row, a line between its two ends
  const end = Math.max(2, Math.round(W * 0.03));
  const ends = (y, from) => [0, 1, 2].map((k) => median(Array.from({ length: end }, (_, i) => cells[y * W + from + i][k])));
  const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const on = new Uint8Array(W * H), ground = [];
  for (let y = 0; y < H; y++) {
    const a = ends(y, 0), b = ends(y, W - end);
    for (let x = 0; x < W; x++) {
      const t = x / (W - 1), g = a.map((v, k) => v + (b[k] - v) * t);
      ground[y * W + x] = g;
      if (far(cells[y * W + x], g) > 9) on[y * W + x] = 1;
    }
  }
  const rows = Array.from({ length: H }, (_, y) => { let n = 0; for (let x = 0; x < W; x++) n += on[y * W + x]; return n; });
  const columns = Array.from({ length: W }, (_, x) => { let n = 0; for (let y = 0; y < H; y++) n += on[y * W + x]; return n; });
  const first = (list, least) => list.findIndex((n) => n >= least), last = (list, least) => list.length - 1 - first([...list].reverse(), least);
  const box = { top: first(rows, W * 0.015) / H, bottom: 1 - (last(rows, W * 0.015) + 1) / H, left: first(columns, H * 0.015) / W, right: 1 - (last(columns, H * 0.015) + 1) / W };
  const mine = []; for (let i = 0; i < on.length; i++) if (on[i]) mine.push(i);
  const light = mine.map((i) => cells[i][0]);
  return { share: mine.length / on.length, box, height: 1 - box.top - box.bottom, dark: median(light), bright: median(light, 0.9), apart: median(mine.map((i) => far(cells[i], ground[i]))), groundLight: median(ground.map((g) => g[0])) };
}

/** What a person would object to at first sight. It cannot judge beauty, the sides, a floating part or a broken shadow: look for those yourself. */
export function verdict({ share, box, height, bright, groundLight }) {
  if (share < 0.01) return ["fix  nothing stands out from the ground: is the product in this part of the picture, and lit?"];
  // at the sides a cable, a table or a pool of light may run out on purpose, and below it may be only the light
  const top = box.top <= 0.003, bottom = box.bottom <= 0.003;
  return [
top ? "fix  cut off at the top: move the camera back or change the pose"
      : bottom ? "look something reaches the bottom edge: only light or shadow is fine, the foot is not"
      : `ok   whole from top to bottom: room above ${percent(box.top)}, below ${percent(box.bottom)}. Look at the sides yourself`,
    bright < 55 && groundLight < 30 ? `fix  too dark: its lightest parts reach ${Math.round(bright)} of 100 on a ground of ${Math.round(groundLight)}. Raise the light on the product, or make the ground lighter` : `ok   light: lightest parts ${Math.round(bright)} of 100, ground ${Math.round(groundLight)}`,
    height < 0.3 ? `fix  small: ${percent(height)} of the height it is given` : `ok   size: ${percent(height)} of the height`,
  ];
}
const percent = (part) => `${Math.round(part * 100)}%`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, area] = process.argv.slice(2);
  if (!file) { console.log("node check-picture.mjs shot.png [left,top,right,bottom as 0 to 1]"); process.exit(2); }
  const lines = verdict(measure(readPng(readFileSync(file)), area?.split(",").map(Number)));
  console.log(lines.join("\n"));
  process.exit(lines.some((line) => line.startsWith("fix")) ? 1 : 0);
}
