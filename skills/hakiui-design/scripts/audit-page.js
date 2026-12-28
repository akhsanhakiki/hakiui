// Paste into the page, or run it with your browser tool, on every screen of an app: it lists the sizes really used.
// auditPage() returns text. auditPage({ show: true }) also lays it over the page, so a screenshot carries it.
(() => {
  const seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && +s.opacity > 0 && !e.closest("[aria-hidden=true]"); };
  const px = (v) => Math.round(parseFloat(v) * 10) / 10 || 0;
  const tally = (list) => [...list.reduce((m, [k, e]) => m.set(k, [...(m.get(k) ?? []), e]), new Map())].sort((a, b) => b[1].length - a[1].length);
  const name = (e) => (e.getAttribute?.("aria-label") || e.textContent || e.className || e.tagName).toString().trim().replace(/\s+/g, " ").slice(0, 22);
  const line = (label, rows, max, unit = "") => `${rows.length > max ? "MANY" : "ok  "} ${label}: ${rows.map(([k, es]) => `${k}${unit} x${es.length}${rows.length > max && es.length < 3 ? ` (${name(es[0])})` : ""}`).join(", ") || "none"}`;
  const solid = (c) => c && !/, ?0\)$|transparent/.test(c);
  const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map(Number); return (r * 299 + g * 587 + b * 114) / 255000; };
  const sat = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map(Number), hi = Math.max(r, g, b), lo = Math.min(r, g, b); return hi ? (hi - lo) / hi : 0; };
  const under = (e) => { while (e && !solid(getComputedStyle(e).backgroundColor)) e = e.parentElement; return e ? getComputedStyle(e).backgroundColor : "rgb(255, 255, 255)"; };
  window.auditPage = ({ root = document, show = false } = {}) => {
    const all = [...root.querySelectorAll("body *")].filter(seen);
    const text = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && !e.closest("svg"));
    const btn = all.filter((e) => e.matches("button, a[class*=btn], a[class*=button], [role=button]") && !e.closest("nav, aside, header, [popover], [role=menu], [role=tablist]"));
    const framed = btn.filter((e) => { const s = getComputedStyle(e); return solid(s.backgroundColor) || px(s.borderTopWidth) || /inset|0px 0px 0px 1px/.test(s.boxShadow); });
    const icon = framed.filter((e) => !e.textContent.trim()), worded = framed.filter((e) => e.textContent.trim());
    const strong = worded.filter((e) => { const s = getComputedStyle(e); return solid(s.backgroundColor) && Math.abs(lum(s.backgroundColor) - lum(under(e.parentElement))) + Math.abs(sat(s.backgroundColor) - sat(under(e.parentElement))) * 0.4 > 0.35; });
    const fields = all.filter((e) => e.matches("input:not([type=checkbox]):not([type=radio]):not([type=hidden]), select"));
    const boxes = all.filter((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return !e.closest("svg, button, a, nav") && r.width > 180 && r.height > 60 && (px(s.borderTopWidth) || s.boxShadow !== "none") && solid(s.backgroundColor) && px(s.borderTopLeftRadius); });
    const gaps = all.filter((e) => /flex|grid/.test(getComputedStyle(e).display) && e.children.length > 1 && !e.closest("svg")).flatMap((e) => { const s = getComputedStyle(e); return [...new Set([px(s.rowGap), px(s.columnGap)])].filter(Boolean).map((g) => [g, e]); });
    // how far the first words stand from the left edge of the panel that holds them, whatever element carries the padding
    const inset = boxes.filter((b) => !boxes.some((o) => o !== b && o.contains(b))).flatMap((b) => { const l = b.getBoundingClientRect().left, xs = text.filter((t) => b.contains(t)).map((t) => { const g = document.createRange(); g.selectNodeContents(t); return Math.round(g.getBoundingClientRect().left - l); }).filter((x) => x > 0 && x < 80); return xs.length ? [[Math.min(...xs), b]] : []; });
    const odd = [...new Set([...gaps.map(([g]) => g), ...inset.map(([n]) => n)])].filter((n) => n % 4 && n !== 1 && n !== 2 && n !== 6);
    const ground = [document.body, ...all].filter((e) => { const r = e.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.08 && solid(getComputedStyle(e).backgroundColor) && !e.closest("svg"); });
    const loud = tally(ground.map((e) => [getComputedStyle(e).backgroundColor, e])).filter(([c]) => sat(c) > 0.12 && lum(c) > 0.12);
    let out = [
      line("text sizes", tally(text.map((e) => [px(getComputedStyle(e).fontSize), e])), 6, "px"),
      line("button heights", tally(worded.map((e) => [Math.round(e.getBoundingClientRect().height), e])), 2, "px"),
      line("icon button sizes", tally(icon.map((e) => [Math.round(e.getBoundingClientRect().height), e])), 1, "px"),
      line("field heights", tally(fields.map((e) => [Math.round((e.closest("[class*=field], [class*=search], label") ?? e).getBoundingClientRect().height), e])), 2, "px"),
      line("corners", tally([...framed, ...fields, ...boxes].map((e) => [px(getComputedStyle(e).borderTopLeftRadius), e])), 4, "px"),
      line("words to panel edge", tally(inset), 1, "px"),
      line("gaps", tally(gaps), 7, "px"),
      `${odd.length ? "OFF " : "ok  "} not on the 4px step: ${odd.join(", ") || "none"}`,
      `${strong.length > 1 ? "MANY" : "ok  "} primary buttons: ${strong.length} ${strong.map(name).join(" | ")}`,
      `${loud.length ? "LOUD" : "ok  "} coloured large areas: ${loud.map(([c]) => c).join(" ") || "none"}`,
    ].join("\n");
    // a work screen: the page stands still, ends at the window's edge, and nothing is cut without a way to reach it
    if (root === document && innerWidth >= 1024 && innerHeight >= 640) {
      const over = document.documentElement.scrollHeight - innerHeight, low = Math.max(0, ...[...text, ...all.filter((e) => e.offsetWidth > 180 && e.offsetHeight > 60 && !e.matches("main") && solid(getComputedStyle(e).backgroundColor))].map((e) => e.getBoundingClientRect().bottom).filter((y) => y <= innerHeight + 1)), free = Math.round(innerHeight - low);
      const rolls = (e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight - e.clientHeight > 1;
      const cut = all.filter((e) => /hidden|clip/.test(getComputedStyle(e).overflowY) && e.clientHeight > 40 && !e.closest("svg") && !rolls(e)).filter((e) => { const edge = e.getBoundingClientRect().bottom, inner = all.filter((x) => e.contains(x) && rolls(x)); return text.some((t) => e.contains(t) && t.getBoundingClientRect().bottom > edge + 2 && !inner.some((x) => x.contains(t))); });
      const nested = all.filter((e) => { if (!rolls(e)) return false; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (rolls(p)) return true; });
      const silent = all.filter((e) => rolls(e) && e.scrollTop + e.clientHeight < e.scrollHeight - 1 && !/gradient/.test(getComputedStyle(e).maskImage));
      out += `\n${over > 1 ? "LONG" : free > 40 ? "GAP " : "ok  "} fills the window: page ${over > 1 ? `${over}px longer` : "stands still"}, ${free}px free at the bottom`;
      out += `\n${cut.length ? "CUT " : "ok  "} text cut off with no way to scroll: ${cut.map(name).join(" | ") || "none"}`;
      out += `\n${nested.length ? "NEST" : "ok  "} a scroller inside a scroller: ${nested.map(name).join(" | ") || "none"}`;
      out += `\n${silent.length ? "MUTE" : "ok  "} scrolls without a fade at the cut edge: ${silent.map(name).join(" | ") || "none"}`;
    }
    if (show) { document.querySelector("#audit-page")?.remove(); const p = Object.assign(document.createElement("pre"), { id: "audit-page", textContent: out }); p.style.cssText = "position:fixed;inset:auto 0 0 0;z-index:99999;margin:0;padding:12px;background:#000;color:#fff;font:12px/1.5 monospace;white-space:pre-wrap"; p.setAttribute("aria-hidden", "true"); document.body.append(p); }
    return out;
  };
})();
