// Measures the page as it is shown. scripts/look.mjs runs it; or paste it into the page and call checkPage().
// FAIL is measured. LOOK needs your eyes: a picture lies behind the words, or it may be meant.
// look.mjs settles most of those by reading the pixels behind the words (`later`).
// It moves focus and scrolls, so reload before you go on using the page.
(() => {
  const styles = (e, pseudo) => getComputedStyle(e, pseudo);
  const ink = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { ink.clearRect(0, 0, 1, 1); ink.fillStyle = "#000"; ink.fillStyle = c; ink.fillRect(0, 0, 1, 1); const [r, g, b, a] = ink.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const light = (c) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const hex = (c) => "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const words = (e) => (e.getAttribute?.("aria-label") || e.textContent || e.getAttribute?.("placeholder") || e.name || "").trim().replace(/\s+/g, " ").slice(0, 32);
  const where = (e) => e.id ? `#${e.id}` : e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? `.${e.className.trim().split(/\s+/)[0]}` : "");
  const say = (e) => `"${words(e)}" ${where(e)}`;
  const opacity = (e) => { let o = 1; for (; e; e = e.parentElement) o *= +styles(e).opacity; return o; };
  // Words kept for screen readers only: clipped to a dot, or parked far outside the page.
  const readerOnly = (e) => { for (let n = e; n && n !== document.body; n = n.parentElement) { const r = n.getBoundingClientRect(), s = styles(n); if ((r.width <= 2 || r.height <= 2) && s.overflow !== "visible") return true; if (/inset\(50%|rect\((0px|1px)/.test(s.clipPath + s.clip)) return true; } const r = e.getBoundingClientRect(); return r.right + scrollX < -200 || r.bottom + (styles(e).position === "fixed" ? 0 : scrollY) < 0; };
  const shown = (e) => e.checkVisibility?.({ visibilityProperty: true, contentVisibilityAuto: true }) !== false && e.getClientRects().length > 0;
  // Boxes of the words that belong to `e` itself, not of the elements inside it.
  const lines = (e) => [...e.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()).flatMap((n) => { const g = document.createRange(); g.selectNode(n); return [...g.getClientRects()]; }).filter((r) => r.width > 1 && r.height > 1);
  const scrolls = (e, axis) => /auto|scroll/.test(styles(e)[`overflow${axis}`]);
  const inScroller = (e, axis) => { for (e = e.parentElement; e && e !== document.documentElement; e = e.parentElement) if (scrolls(e, axis)) return true; return false; };

  /** Whether a box is inside every scrolling frame around it, so that a full picture shows it. */
  const inView = (e, r) => { for (e = e.parentElement; e && e !== document.documentElement; e = e.parentElement) if (scrolls(e, "X") || scrolls(e, "Y")) { const b = e.getBoundingClientRect(); if (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1) return false; } return true; };

  /** The colours that may lie behind a point of `e`, what covers it, or null when only eyes can tell. */
  function behind(e, x, y) {
    const stack = document.elementsFromPoint(x, y), at = stack.indexOf(e);
    if (at < 0) return null;
    const cover = stack.slice(0, at).find((n) => !/fixed|sticky/.test(styles(n).position) && +styles(n).opacity > 0.9 && (n.tagName === "IMG" || rgba(styles(n).backgroundColor)[3] > 0.9));
    if (cover) return { cover };
    const layers = []; // from the top down, each a list of colours it may show there
    for (const n of stack.slice(at)) {
      if (!n.contains(e) && (/^(IMG|VIDEO|CANVAS|IFRAME)$/.test(n.tagName) || (n instanceof SVGElement && n.tagName !== "svg"))) return null;
      let solid = false;
      for (const [s, sure] of [[styles(n, "::after"), false], [styles(n, "::before"), false], [styles(n), true]]) {
        if (!sure && (s.content === "none" || s.position !== "absolute")) continue;
        if (/url\(|image-set/.test(s.backgroundImage)) return null;
        if (s.backgroundImage !== "none") {
          const stops = (s.backgroundImage.match(/(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^()]*\)|#[\da-f]{3,8}/gi) ?? []).map(rgba);
          if (!stops.length || s.backgroundClip === "text") return null;
          const fills = sure && /^(auto|100% 100%)$/.test(s.backgroundSize);
          layers.push(fills ? stops : [...stops, [0, 0, 0, 0]]);
          if (fills && stops.every((c) => c[3] > 0.99)) { solid = true; break; }
        }
        const c = rgba(s.backgroundColor);
        if (c[3] > 0) layers.push(sure ? [c] : [c, [0, 0, 0, 0]]);
        if (sure && c[3] > 0.99) solid = true;
      }
      if (solid) break;
    }
    let colours = [[255, 255, 255, 1]];
    for (const layer of layers.reverse()) colours = [...new Map(colours.flatMap((under) => layer.map((c) => over(c, under))).map((c) => [hex(c), c])).values()].slice(0, 24);
    return { colours };
  }

  window.checkPage = ({ touch = innerWidth <= 900, later } = {}) => {
    const found = new Map();
    const add = (level, title, e, detail = "") => { const key = `${level} ${title}`; if (!found.has(key)) found.set(key, []); found.get(key).push([typeof e === "string" ? e : say(e), detail]); };
    const still = document.head.appendChild(document.createElement("style"));
    // Everything holds still, and layers that ignore the pointer count as painted.
    still.textContent = "*,*::before,*::after{transition:none!important;animation-play-state:paused!important;scroll-behavior:auto!important;pointer-events:auto!important}";
    const home = [scrollX, scrollY], active = document.activeElement;
    const all = [...document.body.querySelectorAll("*")].filter((e) => !/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/.test(e.tagName) && shown(e));
    const texts = all.filter((e) => !e.closest("title, desc") && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()));
    let total = 0, unseen = 0;

    for (const e of texts) {
      const o = opacity(e), size = parseFloat(styles(e).fontSize) * (e instanceof SVGGraphicsElement ? Math.hypot(e.getScreenCTM()?.c ?? 0, e.getScreenCTM()?.d ?? 1) : 1);
      total += e.textContent.length;
      if (o < 0.05) { unseen += e.textContent.length; continue; }
      if (readerOnly(e) || size < 1) continue;
      const s = styles(e), hidden = e.closest("[aria-hidden=true]"), off = e.closest(":disabled, [aria-disabled=true]");
      if (size < 11.5 && !hidden) add("FAIL", "words under 12px", e, `${size.toFixed(1)}px`);

      const rows = lines(e);
      const cut = (clip) => { for (let n = clip; n && n !== document.body; n = n.parentElement) { const q = styles(n), b = n.getBoundingClientRect(); if (scrolls(n, "X") || scrolls(n, "Y")) return null; if (/hidden|clip/.test(q.overflowX) && rows.some((r) => r.right > b.right + 2 || r.left < b.left - 2)) return n; if (/hidden|clip/.test(q.overflowY) && rows.some((r) => r.bottom - r.height * 0.2 > b.bottom + 1)) return n; } return null; };
      const clip = !hidden && cut(e);
      if (clip) add(s.textOverflow === "ellipsis" || styles(clip).textOverflow === "ellipsis" || styles(clip).webkitLineClamp !== "none" ? "LOOK" : "FAIL", "words are cut off", e, `by ${where(clip)}`);
      if (!inScroller(e, "X") && rows.some((r) => r.right > document.documentElement.clientWidth + 2 && r.left < innerWidth)) add("FAIL", "words run off the screen", e);

      const tops = new Set(rows.map((r) => Math.round(r.top / 4)));
      if (e.matches("p, li, dd, blockquote") && tops.size >= 3 && e.textContent.trim().length / tops.size > 90) add("LOOK", "long lines, over 90 characters", e, `${Math.round(e.textContent.trim().length / tops.size)}`);

      if (off || hidden || !rows.length) continue;
      if (rows[0].top < 80 || rows[0].bottom > innerHeight - 80 || rows[0].left < 0 || rows[0].right > innerWidth) e.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      const r = lines(e)[0]; if (!r) continue;
      const base = behind(e, Math.min(Math.max(r.left + Math.min(r.width / 2, 10), 1), innerWidth - 2), r.top + r.height / 2);
      const mine = rgba(e instanceof SVGElement ? s.fill : s.webkitTextFillColor || s.color); mine[3] *= o;
      const need = size >= 24 || (size >= 18.6 && +s.fontWeight >= 700) ? 3 : 4.5;
      const defer = () => { later?.push({ e, name: say(e), ink: mine, need }); return !!later; };
      if (!base) { if (s.backgroundClip !== "text" && !defer()) add("LOOK", "words over a picture or drawing: judge the contrast yourself", e); continue; }
      if (base.cover) { add("FAIL", "words are covered", e, `by ${where(base.cover)}`); continue; }
      if (mine[3] < 0.05) continue;
      // On a filled control the words are white unless the fill is clearly light: black on orange passes the numbers and still reads worse.
      const press = e.closest("button, [role=button], a[class], summary");
      if (press && rgba(styles(press).backgroundColor)[3] > 0.9 && base.colours.length === 1 && light(mine) < 0.2 && ratio(base.colours[0], [255, 255, 255, 1]) > 2.6 && ratio(over(mine, base.colours[0]), base.colours[0]) >= need) add("FAIL", "dark words on a strong button: make them white and deepen the fill", e, `on ${hex(base.colours[0])}`);
      const scores = base.colours.map((c) => ratio(over(mine, c), c)), low = Math.min(...scores);
      if (low < need - 0.05 && (Math.max(...scores) < need || !defer())) add(Math.max(...scores) < need ? "FAIL" : "LOOK", "words too faint", e, `${low.toFixed(1)}:1, needs ${need}. ${hex(over(mine, base.colours[scores.indexOf(low)]))} on ${hex(base.colours[scores.indexOf(low)])}`);
    }
    if (total && unseen / total > 0.12) add("LOOK", "words that never appear", `${Math.round((unseen / total) * 100)}% of the text has no opacity`);

    const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    if (wide > 1) { const e = all.filter((n) => !inScroller(n, "X") && n.getBoundingClientRect().right + scrollX > document.documentElement.clientWidth + 1).pop(); add("FAIL", "the page scrolls sideways", e ?? "page", `${wide}px`); }

    // An invisible ::before or ::after that widens the place to press counts as part of the control.
    const spread = (e) => ["::before", "::after"].map((p) => { const s = styles(e, p); return s.content !== "none" && s.position === "absolute" && styles(e).position !== "static" && s.pointerEvents !== "none" ? [parseFloat(s.width) || 0, parseFloat(s.height) || 0] : [0, 0]; });
    const controls = all.filter((e) => e.matches("a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=slider], [role=tab], [role=switch], [tabindex='0']") && !e.closest("[inert]") && !e.matches(":disabled"));
    for (const e of controls) {
      const target = e.closest("label") || (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`)) || e, r = e.getBoundingClientRect(), t = target.getBoundingClientRect();
      const extra = spread(e), [w, h] = [Math.max(r.width, target === e ? 0 : t.width, ...extra.map((x) => x[0])), Math.max(r.height, target === e ? 0 : t.height, ...extra.map((x) => x[1]))], limit = touch ? 43.5 : 23.5, narrow = words(target).length > 2 ? 23.5 : limit;
      if (!readerOnly(e) && e.matches(":not([tabindex]), a, button, input, select, textarea, summary, [role]") && !(styles(e).display === "inline" && e.closest("p, li, dd, td, figcaption, small")) && (h < limit || w < narrow)) add("FAIL", `hard to press, under ${touch ? 44 : 24}px`, e, `${Math.round(w)}x${Math.round(h)}`);
      const named = words(e) || e.title || e.labels?.length || e.getAttribute("aria-labelledby") || e.querySelector("img[alt]:not([alt='']), svg title, [aria-label]") || (e.tagName === "INPUT" && (/^(submit|reset)$/.test(e.type) || (e.type === "button" && e.value)));
      if (!named) add("FAIL", "a control without a name", `${where(e)} ${e.outerHTML.slice(0, 60)}`);
      if (touch && e.matches("input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]), select, textarea") && parseFloat(styles(e).fontSize) < 16) add("FAIL", "a field that makes a phone zoom in, under 16px", e);
    }

    // A dropdown's arrow needs air: 12px from the edge is right, under 8 looks like a mistake.
    for (const e of all.filter((n) => n.matches("select:not([multiple]):not([size])") && !readerOnly(n) && opacity(n) > 0.05)) {
      const s = styles(e);
      if (!/^(none|base-select)$/.test(s.appearance)) add("FAIL", "a dropdown with the browser's own arrow: use appearance none and draw one, 12px from the edge", e);
      else if (parseFloat(s.paddingRight) < 28) add("FAIL", "a dropdown without room for its arrow, right padding 36", e, s.paddingRight);
    }
    for (const e of all.filter((n) => n.matches("button[aria-haspopup], button[aria-expanded], [role=combobox]") && n.textContent.trim())) {
      const last = [...e.querySelectorAll("svg")].filter(shown).pop(), b = e.getBoundingClientRect(), s = styles(e), framed = rgba(s.backgroundColor)[3] > 0.05 || parseFloat(s.borderRightWidth) || s.boxShadow !== "none";
      const air = last && b.right - last.getBoundingClientRect().right;
      if (last && framed && last.getBoundingClientRect().left > b.left + b.width / 2 && air < 7.5) add("FAIL", "an arrow stuck to the edge of its button, 12px is right", e, `${Math.round(air)}px`);
    }

    for (const e of all.filter((n) => n.tagName === "IMG")) {
      if (e.complete && !e.naturalWidth) add("FAIL", "a picture that does not load", e.currentSrc.slice(-50) || where(e));
      if (!e.hasAttribute("alt")) add("FAIL", "a picture without alt text", e.currentSrc.slice(-50));
    }

    const heads = all.filter((e) => e.matches("h1, h2, h3, h4, h5, h6"));
    if (!heads.some((e) => e.tagName === "H1")) add("FAIL", "no h1", "page");
    heads.forEach((e, i) => { const up = +e.tagName[1] - +(heads[i - 1]?.tagName[1] ?? 0); if (i && up > 1) add("LOOK", "a heading level is skipped", e, `${heads[i - 1].tagName} to ${e.tagName}`); });
    if (!document.documentElement.lang) add("FAIL", "no lang on <html>", "page");
    if (!document.title.trim()) add("FAIL", "no page title", "page");

    // Tab to each control and see whether anything about it, or right around it, changes.
    const mark = (e) => [e, e.parentElement, e.nextElementSibling].filter(Boolean).flatMap((n) => [null, "::before", "::after"].map((p) => { const s = styles(n, p); return [s.outlineStyle === "none" ? "" : s.outline, s.boxShadow, s.border, s.background, s.color, s.textDecoration, s.transform, s.fill, s.stroke].join("|"); })).join();
    if (!document.hasFocus()) add("LOOK", "keyboard focus was not tested, the page is not in front", "press Tab through it yourself");
    else for (const e of controls.filter((n) => n.tabIndex >= 0).slice(0, 80)) {
      active?.blur?.(); e.blur(); const before = mark(e); e.focus({ preventScroll: true, focusVisible: true });
      if (document.activeElement === e && mark(e) === before) add("FAIL", "nothing shows keyboard focus", e);
      e.blur();
    }

    still.remove(); scrollTo({ left: home[0], top: home[1], behavior: "instant" }); active?.focus?.({ preventScroll: true });
    const order = [...found].sort(([a], [b]) => a.localeCompare(b));
    return order.length ? order.map(([title, hits]) => `${title} (${hits.length})\n${hits.slice(0, 5).map(([a, b]) => `       ${a}${b ? `  ${b}` : ""}`).join("\n")}${hits.length > 5 ? `\n       and ${hits.length - 5} more` : ""}`).join("\n") : "ok   nothing measured wrong";
  };

  /** Hides the words and gives look.mjs the boxes to read from a full picture. */
  checkPage.boxes = (later) => {
    const hide = document.head.appendChild(document.createElement("style"));
    hide.textContent = "*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;transition:none!important}text,tspan{fill:transparent!important;stroke:none!important}";
    return later.map(({ e, name, ink: colour, need }) => ({ name, need, ink: colour, boxes: lines(e).filter((r) => inView(e, r)).map((r) => [r.left + scrollX, r.top + scrollY, r.width, r.height]) }));
  };
})();
