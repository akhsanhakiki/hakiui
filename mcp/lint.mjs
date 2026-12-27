/**
 * validate_usage: a fast static check of HakiUI usage in a code snippet.
 * Pure function; takes the manifest so it can be tested without the server.
 */

// Attributes every HakiUI component may receive without declaring them.
const PASS_THROUGH = new Set([
  "key", "ref", "className", "children", "style", "id", "type", "name", "value", "defaultValue",
  "disabled", "placeholder", "title", "role", "tabIndex", "autoFocus", "href", "target", "rel",
  "min", "max", "step", "required", "readOnly", "checked", "defaultChecked", "htmlFor", "form",
  "autoComplete", "maxLength", "minLength", "pattern", "rows", "cols", "inputMode", "lang", "dir",
]);
const isPassThrough = (a) => PASS_THROUGH.has(a) || /^(on[A-Z]|aria-|data-)/.test(a);

const INVENTED = [
  [/\basChild\b/, "asChild does not exist on HakiUI components."],
  [/\bisLoading\b|\bloading=\{/, "isLoading/loading props do not exist; disable the Button and render a Spinner inside it."],
  [/\bleftIcon\b|\brightIcon\b/, "leftIcon/rightIcon do not exist; put the icon in children (or startContent/endContent on Input)."],
];

const PALETTE = /\b(?:bg|text|border|ring|outline|fill|stroke|from|via|to|divide|accent|caret|decoration|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g;

/** Split `<Tag ...attrs>` openings (handles {} nesting and quoted strings). */
function* openingTags(code) {
  const re = /<([A-Z][A-Za-z0-9]*)(?=[\s/>])/g;
  let m;
  while ((m = re.exec(code))) {
    let i = re.lastIndex, depth = 0, quote = null;
    for (; i < code.length; i++) {
      const c = code[i];
      if (quote) { if (c === quote && code[i - 1] !== "\\") quote = null; continue; }
      if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
      if (c === "{") depth++;
      else if (c === "}") depth--;
      else if (c === ">" && depth === 0) break;
    }
    yield { name: m[1], attrs: code.slice(re.lastIndex, i), index: m.index };
  }
}

function attrNames(attrs) {
  const names = [];
  let depth = 0, quote = null, token = "";
  const flush = () => { if (/^[A-Za-z_][\w-]*$/.test(token)) names.push(token); token = ""; };
  for (let i = 0; i < attrs.length; i++) {
    const c = attrs[i];
    if (quote) { if (c === quote && attrs[i - 1] !== "\\") quote = null; continue; }
    if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
    if (c === "{") { if (depth === 0) token = ""; depth++; continue; }
    if (c === "}") { depth--; continue; }
    if (depth > 0) continue;
    if (/[\w-]/.test(c)) token += c;
    else { if (c === "=") flush(); else token = token && /^\w[\w-]*$/.test(token) ? (flush(), "") : ""; }
  }
  flush();
  return names;
}

const lineOf = (code, index) => code.slice(0, index).split("\n").length;

export function validateUsage(code, manifest) {
  const issues = [];
  const add = (severity, line, rule, message) => issues.push({ severity, line, rule, message });

  const known = new Map();
  for (const c of manifest) for (const e of c.exports) known.set(e.name, { comp: c, props: new Set(e.props.map((p) => p.name)) });

  for (const tag of openingTags(code)) {
    const info = known.get(tag.name);
    if (!info) continue;
    const line = lineOf(code, tag.index);
    for (const a of attrNames(tag.attrs)) {
      if (info.props.has(a) || isPassThrough(a)) continue;
      add("error", line, "unknown-prop", `<${tag.name}> has no prop "${a}". Known: ${[...info.props].join(", ") || "(native attributes only)"}. See get_component("${info.comp.name}").`);
    }
    if (tag.name === "Button" && /variant=["']?\{?["']?(destructive|link|default|danger)/.test(tag.attrs)) {
      add("error", line, "invented-variant", 'Button variants are "primary" | "gradient" | "secondary" | "outline" | "ghost"; there is no destructive/link/default.');
    }
    for (const [re, msg] of INVENTED) if (re.test(tag.attrs)) add("error", line, "invented-prop", msg);
    const radiusMatch = /radius=["']([^"']+)["']/.exec(tag.attrs);
    if (radiusMatch && !["none", "sm", "md", "lg", "full"].includes(radiusMatch[1])) add("error", line, "bad-radius", `radius must be none|sm|md|lg|full, got "${radiusMatch[1]}".`);
  }

  code.split("\n").forEach((text, i) => {
    const line = i + 1;
    if (/^\s*(\/\/|\*|\/\*)/.test(text)) return;
    for (const m of text.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-fA-F])/g)) {
      add("warning", line, "raw-hex", `Raw colour ${m[0]}; use a token (var(--ui-primary), var(--surface), var(--text-muted)...).`);
    }
    for (const m of text.matchAll(PALETTE)) add("warning", line, "tailwind-palette", `Tailwind palette class "${m[0]}"; use token utilities like bg-(--surface) or text-(--ui-primary).`);
    if (/\bdark:/.test(text)) add("warning", line, "dark-class", 'Avoid dark: classes; HakiUI flips tokens with theme mode "dark".');
    if (/transition(?:-duration)?\s*:\s*[^;]*\b\d+(?:\.\d+)?m?s\b/.test(text) && !/--haki-/.test(text)) add("info", line, "hardcoded-duration", "Hard-coded animation duration; use var(--haki-duration-fast|base|slow) and var(--haki-ease-*).");
    if (/\bduration-\d+\b/.test(text)) add("info", line, "hardcoded-duration", "Tailwind duration-N; use duration-(--haki-duration-base) so motion settings apply.");
    if (/<button\b/.test(text)) add("info", line, "raw-element", "Raw <button>; prefer <Button> from HakiUI (focus ring, press feedback, tokens).");
    if (/<input\b/.test(text) && !/type=["'](hidden|file|range|checkbox|radio)["']/.test(text)) add("info", line, "raw-element", "Raw <input>; prefer <Input> (it draws its own label and focus ring).");
  });

  const errors = issues.filter((i) => i.severity === "error").length;
  return { ok: errors === 0, errors, warnings: issues.filter((i) => i.severity === "warning").length, issues };
}
