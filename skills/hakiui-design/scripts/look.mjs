#!/usr/bin/env node
// Opens a page in a browser of its own, takes pictures and measures it. Nothing to install.
//   node look.mjs index.html                         1440x900 and a 390x844 phone
//   node look.mjs http://localhost:3000/orders --out shots --size 1024x768
//   node look.mjs index.html --click "Start washer 3"   presses this first (repeat for more steps)
//   node look.mjs index.html --work                a dashboard or app: also checks menu, sizes, colours, phone bar
//   node look.mjs index.html --find "$40"            says how many screens down these words are
// Saves <name>-<width>.png (first screen) and <name>-<width>-full.png, then prints what check-page.js found.
// Needs Node 22 and any Chrome, Chromium, Edge or Brave. It never uses your profile. CHROME_PATH picks another.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { inflateSync } from "node:zlib";

const here = dirname(fileURLToPath(import.meta.url));

export function findBrowser() {
  const own = process.env.CHROME_PATH;
  const list = [own && existsSync(own) ? realpathSync(own) : own]; // through a link, Chrome cannot find its own helpers
  const cache = process.platform === "darwin" ? join(homedir(), "Library/Caches/ms-playwright") : process.platform === "win32" ? join(process.env.LOCALAPPDATA ?? "", "ms-playwright") : join(homedir(), ".cache/ms-playwright");
  if (process.platform === "darwin") for (const app of ["Google Chrome", "Chromium", "Microsoft Edge", "Brave Browser"]) for (const root of ["/Applications", join(homedir(), "Applications")]) list.push(`${root}/${app}.app/Contents/MacOS/${app}`);
  else if (process.platform === "win32") for (const root of [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA]) list.push(`${root}\\Google\\Chrome\\Application\\chrome.exe`, `${root}\\Microsoft\\Edge\\Application\\msedge.exe`);
  else for (const dir of (process.env.PATH ?? "").split(":")) for (const name of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "brave-browser"]) list.push(join(dir, name));
  if (existsSync(cache)) for (const v of readdirSync(cache).filter((d) => /^chromium/.test(d)).sort().reverse())
    for (const p of ["chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing", "chrome-mac/Chromium.app/Contents/MacOS/Chromium", "chrome-headless-shell-mac-arm64/chrome-headless-shell", "chrome-linux64/chrome", "chrome-linux/chrome", "chrome-win64/chrome.exe", "chrome-win/chrome.exe"]) list.push(join(cache, v, p));
  return list.find((p) => p && existsSync(p)) ?? null;
}

/** Pixels of an 8-bit PNG without interlacing, which is what a browser's screenshot is. */
export function pixels(png) {
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20), size = png[25] === 6 ? 4 : 3, parts = [];
  for (let at = 8; at < png.length; at += png.readUInt32BE(at) + 12) if (png.toString("latin1", at + 4, at + 8) === "IDAT") parts.push(png.subarray(at + 8, at + 8 + png.readUInt32BE(at)));
  const raw = inflateSync(Buffer.concat(parts)), row = width * size, data = Buffer.alloc(row * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (row + 1)];
    for (let i = 0; i < row; i++) {
      const left = i >= size ? data[y * row + i - size] : 0, up = y ? data[(y - 1) * row + i] : 0, corner = y && i >= size ? data[(y - 1) * row + i - size] : 0;
      const guess = left + up - corner, a = Math.abs(guess - left), b = Math.abs(guess - up), c = Math.abs(guess - corner);
      data[y * row + i] = raw[y * (row + 1) + 1 + i] + [0, left, up, (left + up) >> 1, a <= b && a <= c ? left : b <= c ? up : corner][filter];
    }
  }
  return { width, height, at: (x, y) => { const i = y * row + x * size; return [data[i], data[i + 1], data[i + 2]]; } };
}

const light = (c) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

/** Contrast of `ink` with the pixels in the boxes: for the faintest tenth and for half of them. */
export function contrast(image, ink, boxes) {
  const all = [];
  for (const [x, y, w, h] of boxes) for (let j = 0; j < 12; j++) for (let i = 0; i < 40; i++) {
    const px = Math.round(x + ((i + 0.5) * w) / 40), py = Math.round(y + h * 0.15 + ((j + 0.5) * h * 0.7) / 12);
    if (px < 0 || py < 0 || px >= image.width || py >= image.height) continue;
    const under = image.at(px, py), [a, b] = [light(ink.slice(0, 3).map((v, k) => v * ink[3] + under[k] * (1 - ink[3]))), light(under)].sort((m, n) => n - m);
    all.push((a + 0.05) / (b + 0.05));
  }
  all.sort((a, b) => a - b);
  return all.length ? { faint: all[Math.floor(all.length * 0.1)], half: all[all.length >> 1] } : null;
}

// what is wrong with the menu bar at the foot of a phone: rows, spots, their size, the current place
const phoneBar = `(() => {
  const box = (e) => e.getBoundingClientRect(), seen = (e) => { const r = box(e); return r.width > 0 && r.height > 0 && r.top < innerHeight && !e.closest("[inert]") && getComputedStyle(e).visibility === "visible"; };
  const bar = [...document.querySelectorAll("body *")].find((e) => { const r = box(e); return getComputedStyle(e).position === "fixed" && r.width > innerWidth * 0.6 && r.height > 30 && r.height < 200 && r.bottom > innerHeight - 60 && r.top < innerHeight - 20 && e.querySelectorAll("a, button").length > 1; });
  if (!bar) return [];
  const spots = [...bar.querySelectorAll("a, button")].filter(seen), middle = spots.map((e) => box(e).top + box(e).height / 2), small = spots.filter((e) => box(e).width < 43.5 || box(e).height < 43.5), out = [];
  if (spots.length < 3) return [];   // a record's own bar: back and its actions
  if (spots.length > 5) out.push(spots.length + " spots, five at most: move the rest behind More");
  if (Math.max(...middle) - Math.min(...middle) > 30) out.push("more than one row: keep one");
  if (small.length) out.push(small.length + " spots under 44 to press");
  if (!bar.querySelector("[aria-current]")) out.push("nothing marks the current place (aria-current)");
  return out;
})()`;

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** Opens `url` at each size and hands the page to `visit`. */
export async function look(url, sizes, visit, browser = findBrowser()) {
  const profile = mkdtempSync(join(tmpdir(), "look-"));
  const child = spawn(browser, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--use-mock-keychain", "--password-store=basic", ...(process.getuid?.() === 0 ? ["--no-sandbox"] : []), "about:blank"], { stdio: "ignore" });
  const gone = new Promise((done) => { child.once("exit", done); child.once("error", done); });
  try {
    const file = join(profile, "DevToolsActivePort");
    for (let i = 0; !existsSync(file) || !readFileSync(file, "utf8").includes("\n"); i++) { if (i > 150 || child.exitCode !== null) throw new Error("the browser did not start. A sandbox may be blocking it: run this same command again with permission to leave the sandbox, asking the person if needed. If that is refused, say the page was not looked at."); await wait(100); }
    const [port] = readFileSync(file, "utf8").split("\n");
    for (const [width, height] of sizes) {
      const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
      const socket = new WebSocket(target.webSocketDebuggerUrl), calls = new Map(), errors = new Set();
      await new Promise((done, fail) => { socket.onopen = done; socket.onerror = () => fail(new Error("no connection to the browser")); });
      let id = 0, loaded = () => {};
      socket.onmessage = ({ data }) => {
        const m = JSON.parse(data);
        if (m.id) { const [done, fail] = calls.get(m.id); calls.delete(m.id); m.error ? fail(new Error(m.error.message)) : done(m.result); }
        else if (m.method === "Page.loadEventFired") loaded();
        else if (m.method === "Page.javascriptDialogOpening") send("Page.handleJavaScriptDialog", { accept: true });
        else if (m.method === "Runtime.exceptionThrown") errors.add((m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).split("\n")[0]);
        else if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.add(m.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 160));
        else if (m.method === "Log.entryAdded" && m.params.entry.level === "error" && !/favicon/.test(m.params.entry.url ?? "")) errors.add(`${m.params.entry.text} ${m.params.entry.url ?? ""}`.slice(0, 200));
      };
      const send = (method, params = {}) => new Promise((done, fail) => { calls.set(++id, [done, fail]); socket.send(JSON.stringify({ id, method, params })); });
      const run = async (code) => { const r = await send("Runtime.evaluate", { expression: code, returnByValue: true, awaitPromise: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
      const phone = width <= 600;
      await send("Emulation.setFocusEmulationEnabled", { enabled: true });
      await Promise.all(["Page", "Runtime", "Log"].map((d) => send(`${d}.enable`)));
      await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
      if (phone) await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      const ready = new Promise((done) => { loaded = done; });
      const nav = await send("Page.navigate", { url });
      if (nav.errorText) throw new Error(`${url} did not open: ${nav.errorText}`);
      await Promise.race([ready, wait(15000)]);
      await run("document.fonts.ready.then(() => 1)"); await wait(1200);
      const shot = async (path, full) => {
        const tall = full ? Math.min(await run("document.documentElement.scrollHeight"), 12000) : height;
        const png = Buffer.from((await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: !!full, ...(full && { clip: { x: 0, y: 0, width, height: tall, scale: phone ? 0.5 : 1 } }) })).data, "base64");
        return path ? writeFileSync(path, png) : png;
      };
      await visit({ width, height, run, shot, wait, errors });
      socket.close();
    }
  } finally {
    child.kill(); await Promise.race([gone, wait(3000)]);
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const stop = (message) => { console.error(message); process.exit(2); };
  const work = process.argv.includes("--work"), [page, ...rest] = process.argv.slice(2).filter((a) => a !== "--work"), clicks = [], sizes = [], finds = [];
  let out = "shots";
  if (!page || page === "--help") stop(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 9).map((l) => l.slice(3)).join("\n"));
  for (let i = 0; i < rest.length; i += 2) {
    if (rest[i + 1] === undefined) stop(`${rest[i]} needs a value`);
    if (rest[i] === "--out") out = rest[i + 1];
    else if (rest[i] === "--click") clicks.push(rest[i + 1]);
    else if (rest[i] === "--find") finds.push(rest[i + 1]);
    else if (rest[i] === "--size" && /^\d+x\d+$/.test(rest[i + 1])) sizes.push(rest[i + 1].split("x").map(Number));
    else stop(`Not known: ${rest[i]} ${rest[i + 1]}`);
  }
  if (typeof WebSocket === "undefined") stop("look.mjs needs Node 22 or newer. Use your own browser tool and paste scripts/check-page.js instead.");
  if (!findBrowser()) stop("No Chrome, Chromium, Edge or Brave found. Use your own browser tool and paste scripts/check-page.js, or say that nothing was looked at.");
  const url = /^(https?|file):/.test(page) ? page : existsSync(page) ? pathToFileURL(resolve(page)).href : stop(`${page} does not exist`);
  const name = (basename(new URL(url).pathname).replace(/\.\w+$/, "") || "page").replace(/[^\w-]/g, "_"), measure = readFileSync(join(here, "check-page.js"), "utf8");
  mkdirSync(out, { recursive: true });
  let bad = false;
  await look(url, sizes.length ? sizes : [[1440, 900], [390, 844]], async ({ width, height, run, shot, wait, errors }) => {
    for (const text of clicks) {
      const hit = await run(`(() => { const t = ${JSON.stringify(text)}, all = [...document.querySelectorAll("a, button, summary, label, [role=button], [role=tab], [role=menuitem], [role=option]")].filter((e) => e.getClientRects().length), name = (e) => (e.ariaLabel || e.textContent).trim().replace(/\\s+/g, " "); const e = all.find((e) => name(e) === t) ?? all.find((e) => name(e).includes(t)); e?.click(); return !!e; })()`);
      if (!hit) { bad = true; console.log(`FAIL nothing to press says "${text}" at ${width}`); }
      await wait(700);
    }
    const file = join(out, `${name}-${width}`);
    await shot(`${file}.png`);
    // Walk down once so that pictures and reveals that wait for scrolling have happened.
    await run(`(async () => { for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 12000); y += innerHeight * 0.7) { scrollTo({ top: y, behavior: "instant" }); await new Promise((d) => setTimeout(d, 60)); } scrollTo({ top: 0, behavior: "instant" }); await new Promise((d) => setTimeout(d, 400)); })()`);
    await shot(`${file}-full.png`, true);
    const down = await run(`((words) => words.map((t) => { const w = document.createTreeWalker(document.body, 4); let y = null; while (w.nextNode()) { const r = w.currentNode.parentElement.getBoundingClientRect(); if (w.currentNode.data.includes(t) && r.height > 2) y = Math.min(y ?? Infinity, r.top + scrollY); } return y; }))(${JSON.stringify(finds)})`);
    const places = finds.map((t, i) => `     "${t}" ${down[i] === null ? "is not on the page" : `${(down[i] / height).toFixed(1)} screens down`}`).join("\n");
    await run(measure);
    const report = await run(`checkPage({ touch: ${width <= 900}, later: (window.lookLater = []) })`);
    const faint = [], unsure = [], asked = JSON.parse(await run("JSON.stringify(checkPage.boxes(lookLater))"));
    if (asked.length) {
      await wait(150);
      const image = pixels(await shot(null, true));
      for (const { name, need, ink, boxes } of asked) {
        const got = contrast(image, ink, boxes);
        if (!got) unsure.push(name);
        else if (got.faint < need - 0.05) (got.half < need ? faint : unsure).push(`${name}  ${got.faint.toFixed(1)}:1 at its faintest, needs ${need}`);
      }
    }
    const group = (title, list) => list.length ? `${title} (${list.length})\n${list.slice(0, 5).map((l) => `       ${l}`).join("\n")}` : "";
    const pictures = [group("FAIL words too faint on what lies behind them", faint), group("LOOK words may be too faint in places", unsure)].filter(Boolean);
    const broken = [...errors].map((e) => `FAIL error in the console\n       ${e}`).join("\n");
    let frame = "";
    if (work) {
      await run(readFileSync(join(here, "audit-page.js"), "utf8"));
      const found = (await run("auditPage()")).split("\n").filter((l) => !l.startsWith("ok"));
      if (width <= 600) found.push(...(await run(phoneBar)).map((fault) => `FAIL phone bar: ${fault} (references/frame.md)`));
      frame = found.length ? `Work screen. A FAIL is not finished work: only the person can waive it. Fix the other lines or say why not:\n${found.sort((a, b) => b.startsWith("FAIL") - a.startsWith("FAIL")).join("\n")}` : "ok   work screen: nothing to say";
    }
    const lines = [broken, ...pictures, pictures.length && /^ok/.test(report) ? "" : report, frame].filter(Boolean).join("\n") + (places && `\n${places}`);
    bad ||= /^FAIL/m.test(lines);
    console.log(`\n${width}x${height}  ${file}.png, ${file}-full.png\n${lines}`);
  }).catch((e) => stop(e.message));
  process.exit(bad ? 1 : 0);
}
