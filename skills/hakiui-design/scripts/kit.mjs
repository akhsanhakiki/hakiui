#!/usr/bin/env node
// Looks things up in the installed HakiUI package, so its big files never have to be opened.
//   node kit.mjs icons oven timer "add to bag"   up to 8 icon names for each word or phrase
//   node kit.mjs api Sidebar Table               props, usage and accessibility of these components
//   node kit.mjs api                             the names of all components
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** The package nearest to the working folder, else nearest to this script. */
export function findKit(from = process.cwd()) {
  for (const start of [from, dirname(fileURLToPath(import.meta.url))])
    for (let dir = start; ; dir = dirname(dir)) {
      const installed = join(dir, "node_modules/@hakistudio/hakiui");
      if (existsSync(join(installed, "llms-full.txt"))) return installed;
      if (existsSync(join(dir, "llms-full.txt")) && existsSync(join(dir, "docs/icons/list.json"))) return dir; // the kit's own repository
      if (dir === dirname(dir)) break;
    }
  return null;
}

/** Best matches first: the name itself, then a word of the name, then a tag. */
export function icons(list, query, limit = 8) {
  const words = query.toLowerCase().split(/[\s_-]+/).filter(Boolean);
  const score = (icon) => {
    const parts = icon.name.split("_");
    let total = icon.name === words.join("_") ? 100 : 0;
    for (const word of words) {
      const hit = parts.includes(word) ? 10 : icon.tags.includes(word) ? 5 : parts.some((p) => p.startsWith(word)) ? 3 : icon.tags.some((t) => t.split(" ").includes(word)) ? 2 : 0;
      if (!hit) return 0;
      total += hit;
    }
    return total - parts.length / 10;
  };
  return list.map((icon) => [score(icon), icon]).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, icon]) => icon);
}

/** The "#### Name" sections of llms-full.txt. */
export function components(text) {
  const found = new Map();
  for (const part of text.split(/^(?=#{2,4} )/m)) {
    const name = part.match(/^#### (.+)/)?.[1].trim();
    if (name) found.set(name, part.trim());
  }
  return found;
}

if (process.argv[1] && import.meta.url.endsWith("/" + process.argv[1].split("/").pop())) {
  const [command, ...rest] = process.argv.slice(2);
  const stop = (message) => { console.error(message); process.exit(2); };
  if (!["icons", "api"].includes(command)) stop('Usage: node kit.mjs icons <word> …   or   node kit.mjs api [Component …]');
  const kit = findKit();
  if (!kit) stop("HakiUI is not installed here (looked for node_modules/@hakistudio/hakiui). Use the project's own components and icons.");
  if (command === "icons") {
    if (!rest.length) stop("Name what the icon should show: node kit.mjs icons delivery");
    const list = JSON.parse(readFileSync(join(kit, "docs/icons/list.json"), "utf8"));
    for (const word of rest) {
      const hits = icons(list, word);
      console.log(`${word}: ${hits.length ? hits.map((i) => i.name).join(", ") : "none. Try another word, or use text instead of an icon"}`);
    }
  } else {
    const all = components(readFileSync(join(kit, "llms-full.txt"), "utf8"));
    if (!rest.length) console.log([...all.keys()].join(", "));
    for (const name of rest) {
      const key = [...all.keys()].find((k) => k.toLowerCase().replace(/\s/g, "") === name.toLowerCase().replace(/[\s-]/g, ""));
      console.log(key ? all.get(key) + "\n" : `${name}: not a HakiUI component. All of them: ${[...all.keys()].join(", ")}\n`);
    }
  }
}
