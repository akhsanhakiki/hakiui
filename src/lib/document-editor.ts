/**
 * Document editor core, shared by React, Svelte and plain HTML.
 *
 * A dependency-free rich-text surface built on `contenteditable`. Formatting
 * goes through the browser's editing commands so every change lands on the
 * native undo stack; DOM fallbacks keep the editor usable where a command is
 * missing. All HTML that enters or leaves the editor passes an allowlist
 * sanitizer, so pasted markup and `value` can never inject scripts, styles or
 * event handlers.
 */

export type DocumentEditorTool =
  | "undo"
  | "redo"
  | "block"
  | "fontSize"
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "code"
  | "link"
  | "bulletList"
  | "orderedList"
  | "quote"
  | "codeBlock"
  | "alignLeft"
  | "alignCenter"
  | "alignRight"
  | "image"
  | "divider"
  | "clear"
  | "print"
  | "|";

export type DocumentEditorVariant = "page" | "plain";

export interface DocumentEditorOptions {
  /** Initial HTML or plain text. Defaults to the host content. */
  value?: string;
  /** Use plain text for the initial value and change events. */
  plainText?: boolean;
  placeholder?: string;
  /** Toolbar layout. `"|"` draws a separator. */
  tools?: readonly DocumentEditorTool[];
  readOnly?: boolean;
  /** `page` sets a paper sheet on a soft canvas; `plain` is a bordered field. */
  variant?: DocumentEditorVariant;
  /** Word and character count under the document. */
  showCount?: boolean;
  /** Accessible name for the editing surface. */
  label?: string;
  /** Adds a hidden input carrying the HTML, for plain form posts. */
  name?: string;
  /** Title of the printed or PDF-saved document. */
  documentTitle?: string;
  autoFocus?: boolean;
  onChange?: (html: string) => void;
  /** Store an inserted or pasted image and return its URL. Defaults to an inline data URL. */
  onImageUpload?: (file: File) => Promise<string> | string;
}

export interface DocumentEditorTemplateOptions {
  /** Toolbar layout in template mode. Defaults to the full HakiUI document toolbar (`DOCUMENT_EDITOR_TOOLS`). */
  tools?: readonly DocumentEditorTool[];
  /** Hide formatting tools and prevent commands in template mode. */
  readOnly?: boolean;
  /** Accessible name for the toolbar. Defaults to `"Formatting"` (or `"Document controls"` when read-only). */
  toolbarLabel?: string;
  /** CSS selector matching editable regions inside the template. Defaults to `[contenteditable="true"]`. */
  editableSelector?: string;
  /** Insert a line break (`<br>`) instead of splitting blocks on Enter inside an editable region. Defaults to `true`. */
  singleParagraphEnter?: boolean;
  /** Paste plain text into editable regions to preserve template typography. Defaults to `true`. */
  plainTextPaste?: boolean;
  /** Zoom presets in percent, or `false` to hide the zoom selector. Defaults to `false` (or `[50, 75, 100, 125, 150]` when `true`). */
  zoomLevels?: readonly number[] | boolean;
  /** Initial zoom percentage. Defaults to `100`. */
  defaultZoom?: number;
  /** Title of the printed or PDF-saved document. */
  documentTitle?: string;
  /** Store an inserted image and return its URL. Defaults to an inline data URL. */
  onImageUpload?: (file: File) => Promise<string> | string;
}

export interface DocumentEditorTemplateElements {
  root: HTMLElement;
  toolbar: HTMLElement;
  toolsHost: HTMLElement;
  content: HTMLElement;
}

export interface DocumentEditorController {
  /** Sanitized HTML, or an empty string when the document is empty. */
  getHTML(): string;
  /** Replace the document without emitting a change. */
  setHTML(html: string): void;
  /** Plain text with one line per block. */
  getText(): string;
  focus(): void;
  /** Run a toolbar command, e.g. `run("bold")`, `run("block", "h2")` or `run("fontSize", "18")`. */
  run(tool: Exclude<DocumentEditorTool, "|">, value?: string): void;
  /** Opens the browser print dialog, where the document can be saved as PDF. */
  print(): void;
  update(options: Partial<DocumentEditorOptions & DocumentEditorTemplateOptions>): void;
  destroy(): void;
}

export const DOCUMENT_EDITOR_TOOLS: readonly DocumentEditorTool[] = [
  "undo", "redo", "|",
  "block", "fontSize", "|",
  "bold", "italic", "underline", "strike", "code", "link", "|",
  "bulletList", "orderedList", "quote", "codeBlock", "|",
  "alignLeft", "alignCenter", "alignRight", "|",
  "image", "divider", "clear", "|",
  "print",
];

export const DOCUMENT_EDITOR_TEMPLATE_TOOLS: readonly DocumentEditorTool[] = DOCUMENT_EDITOR_TOOLS;

export const DOCUMENT_EDITOR_ZOOM_LEVELS: readonly number[] = [50, 75, 100, 125, 150];

/* --------------------------------------------------------------- sanitize */

const BLOCKS = new Set(["P", "H1", "H2", "H3", "BLOCKQUOTE", "PRE", "UL", "OL", "LI", "HR", "DIV"]);
const ALIGNABLE = new Set(["p", "h1", "h2", "h3", "blockquote", "li"]);

/** Preset font sizes in px. Anything else is dropped, which keeps pasted content tidy. */
export const DOCUMENT_EDITOR_FONT_SIZES: readonly number[] = [12, 14, 16, 18, 20, 24, 28, 32, 40, 48];

function fontSizeOf(style: string | null): number | undefined {
  const match = /(?:^|;)\s*font-size\s*:\s*(\d*\.?\d+)(px|pt)\b/i.exec(style ?? "");
  if (!match) return undefined;
  const px = Math.round(match[2].toLowerCase() === "pt" ? (Number(match[1]) * 4) / 3 : Number(match[1]));
  return DOCUMENT_EDITOR_FONT_SIZES.includes(px) ? px : undefined;
}
const DROP = new Set([
  "SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "TEMPLATE", "NOSCRIPT", "SVG", "MATH", "HEAD",
  "TITLE", "META", "LINK", "FORM", "INPUT", "BUTTON", "SELECT", "TEXTAREA", "CANVAS", "VIDEO", "AUDIO",
]);
const RENAME: Record<string, string> = {
  B: "strong", STRONG: "strong", I: "em", EM: "em", U: "u", S: "s", STRIKE: "s", DEL: "s",
  CODE: "code", P: "p", H1: "h1", H2: "h2", H3: "h3", H4: "h3", H5: "h3", H6: "h3",
  BLOCKQUOTE: "blockquote", PRE: "pre", UL: "ul", OL: "ol", LI: "li", A: "a", IMG: "img", BR: "br", HR: "hr",
};
const CONTAINERS = new Set(["DIV", "SECTION", "ARTICLE", "MAIN", "HEADER", "FOOTER", "ASIDE", "NAV", "FIGURE", "TABLE", "TBODY", "THEAD", "TR"]);
const LINE_LIKE = new Set(["TD", "TH", "FIGCAPTION", "DT", "DD"]);

const schemeOf = (value: string) => {
  // Browsers ignore control characters and whitespace inside a scheme ("java\nscript:").
  const compact = value.replace(/[\u0000- \u007f]/g, "");
  return /^([a-z][a-z0-9+.-]*):/i.exec(compact)?.[1].toLowerCase();
};

export function safeDocumentHref(value: string | null | undefined): string {
  const href = (value ?? "").trim();
  if (!href) return "";
  const scheme = schemeOf(href);
  return !scheme || scheme === "http" || scheme === "https" || scheme === "mailto" || scheme === "tel" ? href : "";
}

function safeImageSrc(value: string | null | undefined): string {
  const src = (value ?? "").trim();
  if (!src) return "";
  const scheme = schemeOf(src);
  if (!scheme || scheme === "http" || scheme === "https" || scheme === "blob") return src;
  return /^data:image\/(png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=\s]+$/i.test(src) ? src : "";
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function parseInert(html: string, doc: Document): HTMLElement {
  // An inert document: nothing in it runs or loads while we read it.
  const Parser = doc.defaultView?.DOMParser ?? (typeof DOMParser !== "undefined" ? DOMParser : undefined);
  const inert = Parser
    ? new Parser().parseFromString(`<!doctype html><body>${html}`, "text/html")
    : doc.implementation.createHTMLDocument("");
  if (!Parser) inert.body.innerHTML = html;
  return inert.body;
}

/** Wrappers implied by inline styles, e.g. Google Docs' `<span style="font-weight:700">`. */
function styleMarks(el: Element): string[] {
  const style = (el.getAttribute("style") ?? "").toLowerCase();
  if (!style) return [];
  const marks: string[] = [];
  const weight = /font-weight\s*:\s*(\w+)/.exec(style)?.[1];
  if (weight && (weight === "bold" || weight === "bolder" || Number(weight) >= 600)) marks.push("strong");
  if (/font-style\s*:\s*italic/.test(style)) marks.push("em");
  if (/text-decoration[\w-]*\s*:[^;]*underline/.test(style)) marks.push("u");
  if (/text-decoration[\w-]*\s*:[^;]*line-through/.test(style)) marks.push("s");
  return marks;
}

function cleanInto(source: Node, out: Node, doc: Document, inPre: boolean) {
  for (const node of Array.from(source.childNodes)) {
    if (node.nodeType === 3) {
      out.appendChild(doc.createTextNode(node.nodeValue ?? ""));
      continue;
    }
    if (node.nodeType !== 1) continue;
    const el = node as Element;
    const tag = el.tagName.toUpperCase();
    if (DROP.has(tag)) continue;

    if (inPre) {
      // Code blocks keep text and line breaks only.
      if (tag === "BR") out.appendChild(doc.createTextNode("\n"));
      else cleanInto(el, out, doc, true);
      continue;
    }

    let name: string | undefined = RENAME[tag];
    if (tag === "B" && /font-weight\s*:\s*(normal|[1-5]00)\b/i.test(el.getAttribute("style") ?? "")) name = undefined;
    if (CONTAINERS.has(tag) || LINE_LIKE.has(tag)) {
      const hasBlock = Array.from(el.children).some((c) => {
        const child = c.tagName.toUpperCase();
        return BLOCKS.has(child) || CONTAINERS.has(child) || LINE_LIKE.has(child);
      });
      name = hasBlock ? undefined : "p";
    }

    if (!name) {
      // Unwrap, keeping any formatting the element's inline style implied.
      let target: Node = out;
      const size = tag === "SPAN" ? fontSizeOf(el.getAttribute("style")) : undefined;
      if (size) {
        const span = doc.createElement("span");
        span.setAttribute("style", `font-size: ${size}px;`);
        target.appendChild(span);
        target = span;
      }
      for (const mark of styleMarks(el)) {
        const wrap = doc.createElement(mark);
        target.appendChild(wrap);
        target = wrap;
      }
      cleanInto(el, target, doc, false);
      continue;
    }

    const next = doc.createElement(name);
    if (name === "a") {
      const href = safeDocumentHref(el.getAttribute("href"));
      if (!href) {
        cleanInto(el, out, doc, false);
        continue;
      }
      next.setAttribute("href", href);
      next.setAttribute("rel", "noopener noreferrer");
      if (el.getAttribute("target") === "_blank") next.setAttribute("target", "_blank");
    } else if (name === "img") {
      const src = safeImageSrc(el.getAttribute("src"));
      if (!src) continue;
      next.setAttribute("src", src);
      next.setAttribute("alt", el.getAttribute("alt") ?? "");
      out.appendChild(next);
      continue;
    } else if (name === "br" || name === "hr") {
      out.appendChild(next);
      continue;
    }
    if (ALIGNABLE.has(name)) {
      const align = /text-align\s*:\s*(center|right|left)/i.exec(el.getAttribute("style") ?? "")?.[1]
        ?? el.getAttribute("align")?.toLowerCase();
      const size = fontSizeOf(el.getAttribute("style"));
      const declarations = [
        align === "center" || align === "right" ? `text-align: ${align};` : "",
        size ? `font-size: ${size}px;` : "",
      ].filter(Boolean);
      if (declarations.length) next.setAttribute("style", declarations.join(" "));
    }
    let inner: Element = next;
    if (name === "a" || name === "code" || RENAME[tag] === name && !BLOCKS.has(tag)) {
      // e.g. <a style="font-weight:700"> keeps its weight inside the link.
      for (const mark of styleMarks(el)) {
        if (mark === name) continue;
        const wrap = doc.createElement(mark);
        inner.appendChild(wrap);
        inner = wrap;
      }
    }
    cleanInto(el, inner, doc, name === "pre");
    out.appendChild(next);
  }
}

const isBlockNode = (node: Node) => node.nodeType === 1 && BLOCKS.has((node as Element).tagName.toUpperCase());

/** Group stray inline content at the top level into paragraphs. */
function wrapLoose(container: HTMLElement, doc: Document) {
  let paragraph: HTMLElement | null = null;
  for (const node of Array.from(container.childNodes)) {
    if (isBlockNode(node)) {
      paragraph = null;
      continue;
    }
    if (node.nodeType === 3 && !node.nodeValue?.trim() && !paragraph) {
      node.remove();
      continue;
    }
    if (!paragraph) {
      paragraph = doc.createElement("p");
      container.insertBefore(paragraph, node);
    }
    paragraph.appendChild(node);
  }
  for (const p of Array.from(container.querySelectorAll("p,h1,h2,h3,li,blockquote,pre"))) {
    if (!p.firstChild) p.appendChild(doc.createElement("br"));
  }
  // List items may only live in lists.
  for (const li of Array.from(container.querySelectorAll("li"))) {
    const parent = li.parentElement?.tagName;
    if (parent !== "UL" && parent !== "OL") {
      const p = doc.createElement("p");
      while (li.firstChild) p.appendChild(li.firstChild);
      li.replaceWith(p);
    }
  }
}

/**
 * Reduce any HTML to the editor's schema: paragraphs, three heading levels,
 * quotes, code blocks, lists, links, images, rules and inline marks.
 */
export function sanitizeDocumentHtml(html: string, options: { inline?: boolean; document?: Document } = {}): string {
  const doc = options.document ?? globalThis.document;
  const out = doc.createElement("div");
  cleanInto(parseInert(html, doc), out, doc, false);
  // <strong><strong>x</strong></strong> adds nothing; keep the outer mark only.
  for (const mark of Array.from(out.querySelectorAll("strong,em,u,s,code"))) {
    if (mark.parentElement?.closest(mark.tagName) && out.contains(mark.parentElement.closest(mark.tagName))) {
      mark.replaceWith(...Array.from(mark.childNodes));
    }
  }
  if (!options.inline) wrapLoose(out, doc);
  return out.innerHTML;
}

/** The default image store: an inline data URL, so documents stay self-contained. */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/* ----------------------------------------------------------------- icons */

// Paths from Lucide (ISC), the icon set HakiUI already ships with.
const ICON_PATHS: Record<string, string> = {
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"/>',
  bold: '<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"/>',
  italic: '<line x1="19" x2="10" y1="4" y2="4"/><line x1="14" x2="5" y1="20" y2="20"/><line x1="15" x2="9" y1="4" y2="20"/>',
  underline: '<path d="M6 4v6a6 6 0 0 0 12 0V4"/><line x1="4" x2="20" y1="20" y2="20"/>',
  strike: '<path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><line x1="4" x2="20" y1="12" y2="12"/>',
  code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  bulletList: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
  orderedList: '<path d="M10 12h11"/><path d="M10 18h11"/><path d="M10 6h11"/><path d="M4 10h2"/><path d="M4 6h1v4"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
  quote: '<path d="M17 6H3"/><path d="M21 12H8"/><path d="M21 18H8"/><path d="M3 12v6"/>',
  codeBlock: '<path d="m10 9-3 3 3 3"/><path d="m14 15 3-3-3-3"/><rect x="3" y="3" width="18" height="18" rx="2"/>',
  alignLeft: '<path d="M15 12H3"/><path d="M17 18H3"/><path d="M21 6H3"/>',
  alignCenter: '<path d="M17 12H7"/><path d="M19 18H5"/><path d="M21 6H3"/>',
  alignRight: '<path d="M21 12H9"/><path d="M21 18H7"/><path d="M21 6H3"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  divider: '<path d="M5 12h14"/><path d="M8 6h8"/><path d="M8 18h8"/>',
  clear: '<path d="M4 7V4h16v3"/><path d="M5 20h6"/><path d="M13 4 8 20"/><path d="m15 15 5 5"/><path d="m20 15-5 5"/>',
  print: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
};

const toolIcon = (name: string, size = 16) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name]}</svg>`;

/* ----------------------------------------------------------------- mount */

type Command = Exclude<DocumentEditorTool, "|">;

const TOOL_LABELS: Record<Command, [label: string, shortcut?: string]> = {
  undo: ["Undo", "Mod+Z"],
  redo: ["Redo", "Mod+Shift+Z"],
  block: ["Text style"],
  fontSize: ["Font size"],
  bold: ["Bold", "Mod+B"],
  italic: ["Italic", "Mod+I"],
  underline: ["Underline", "Mod+U"],
  strike: ["Strikethrough", "Mod+Shift+X"],
  code: ["Inline code", "Mod+E"],
  link: ["Link", "Mod+K"],
  bulletList: ["Bulleted list", "Mod+Shift+8"],
  orderedList: ["Numbered list", "Mod+Shift+7"],
  quote: ["Quote", "Mod+Shift+9"],
  codeBlock: ["Code block", "Mod+Alt+C"],
  alignLeft: ["Align left", "Mod+Shift+L"],
  alignCenter: ["Align center", "Mod+Shift+E"],
  alignRight: ["Align right", "Mod+Shift+R"],
  image: ["Insert image"],
  divider: ["Divider"],
  clear: ["Clear formatting", "Mod+\\"],
  print: ["Print or save as PDF", "Mod+P"],
};

const BLOCK_OPTIONS: [string, string][] = [
  ["p", "Paragraph"],
  ["h1", "Heading 1"],
  ["h2", "Heading 2"],
  ["h3", "Heading 3"],
];

const TOGGLES = new Set<Command>([
  "bold", "italic", "underline", "strike", "code", "link", "bulletList", "orderedList", "quote",
  "codeBlock", "alignLeft", "alignCenter", "alignRight",
]);

const TEXT_BLOCKS = "p,h1,h2,h3,pre,blockquote,li";

export function mountDocumentEditor(root: HTMLElement, initial: DocumentEditorOptions = {}): DocumentEditorController {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const opts: DocumentEditorOptions = { ...initial };
  const mac = /Mac|iPhone|iPad/.test(win?.navigator?.platform || win?.navigator?.userAgent || "");
  const keyLabel = (shortcut: string) =>
    shortcut.replace("Mod", mac ? "⌘" : "Ctrl").replace("Shift", mac ? "⇧" : "Shift").replace("Alt", mac ? "⌥" : "Alt").replace(/\+/g, mac ? "" : "+");

  const plainText = opts.plainText === true;
  const startValue = opts.value ?? (plainText ? root.textContent ?? "" : root.innerHTML);
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string) => {
    const el = doc.createElement(tag);
    if (className) el.className = className;
    return el;
  };

  root.classList.add("haki-document-editor");
  root.replaceChildren();

  const toolbar = make("div", "haki-document-editor__toolbar");
  toolbar.setAttribute("role", "toolbar");
  toolbar.setAttribute("aria-label", plainText ? "Edit history" : "Formatting");

  const canvas = make("div", "haki-document-editor__canvas");
  const page = make("div", "haki-document-editor__page");
  const content = make("div", "haki-document-editor__content");
  content.setAttribute("role", "textbox");
  content.setAttribute("aria-multiline", "true");
  content.spellcheck = true;
  if (plainText) content.style.whiteSpace = "pre-wrap";
  page.append(content);
  canvas.append(page);

  const status = make("div", "haki-document-editor__status");
  status.setAttribute("aria-live", "polite");

  const popover = make("div", "haki-document-editor__popover");
  popover.hidden = true;
  popover.setAttribute("role", "dialog");
  popover.setAttribute("aria-label", "Edit link");
  const linkInput = make("input", "haki-input haki-input--sm haki-document-editor__link-input");
  linkInput.type = "url";
  linkInput.placeholder = "Paste or type a link";
  linkInput.setAttribute("aria-label", "Link URL");
  const linkApply = make("button", "haki-btn haki-btn--sm");
  linkApply.type = "button";
  linkApply.textContent = "Apply";
  const linkRemove = make("button", "haki-btn haki-btn--sm haki-btn--outline");
  linkRemove.type = "button";
  linkRemove.textContent = "Remove";
  popover.append(linkInput, linkApply, linkRemove);

  const fileInput = make("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.hidden = true;
  fileInput.tabIndex = -1;

  const hidden = make("input");
  hidden.type = "hidden";

  root.append(toolbar, popover, canvas, status, fileInput);

  let saved: Range | null = null;
  let lastValue = "";
  let toolsKey: string | undefined;
  let controls: HTMLElement[] = [];
  let focusIndex = 0;
  let blockSelect: HTMLSelectElement | null = null;
  let sizeSelect: HTMLSelectElement | null = null;

  /* -------- primitives */

  const exec = (command: string, value?: string): boolean => {
    try {
      return typeof doc.execCommand === "function" && doc.execCommand(command, false, value);
    } catch {
      return false;
    }
  };
  const queryState = (command: string): boolean => {
    try {
      return typeof doc.queryCommandState === "function" && doc.queryCommandState(command);
    } catch {
      return false;
    }
  };

  const selection = () => doc.getSelection();
  const currentRange = (): Range | null => {
    const sel = selection();
    if (sel && sel.rangeCount && content.contains(sel.getRangeAt(0).commonAncestorContainer)) return sel.getRangeAt(0);
    return saved;
  };
  const select = (range: Range) => {
    const sel = selection();
    if (!sel) return;
    sel.removeAllRanges();
    sel.addRange(range);
    saved = range.cloneRange();
  };
  const caretAtEnd = () => {
    const range = doc.createRange();
    range.selectNodeContents(content.lastElementChild ?? content);
    range.collapse(false);
    return range;
  };
  const restore = () => {
    content.focus({ preventScroll: true });
    select(saved && content.contains(saved.commonAncestorContainer) ? saved : caretAtEnd());
  };

  const elementOf = (node: Node | null): Element | null =>
    !node ? null : node.nodeType === 1 ? (node as Element) : node.parentElement;
  const closest = (selector: string): HTMLElement | null => {
    const range = currentRange();
    const found = elementOf(range?.startContainer ?? null)?.closest<HTMLElement>(selector) ?? null;
    return found && content.contains(found) && found !== content ? found : null;
  };
  const currentBlock = () => closest(TEXT_BLOCKS);

  const insertHTML = (html: string) => {
    if (exec("insertHTML", html)) return;
    const range = currentRange();
    if (!range) return;
    range.deleteContents();
    const fragment = range.createContextualFragment(html);
    const last = fragment.lastChild;
    range.insertNode(fragment);
    if (last) {
      const after = doc.createRange();
      after.setStartAfter(last);
      after.collapse(true);
      select(after);
    }
  };

  const formatBlock = (tag: string) => {
    if (exec("formatBlock", `<${tag}>`)) return;
    const block = currentBlock();
    if (!block || block.tagName.toLowerCase() === tag || block.tagName === "LI") return;
    const next = doc.createElement(tag);
    while (block.firstChild) next.appendChild(block.firstChild);
    if (block.style.textAlign) next.style.textAlign = block.style.textAlign;
    block.replaceWith(next);
    const range = doc.createRange();
    range.selectNodeContents(next);
    range.collapse(false);
    select(range);
  };

  /** Size the selected text, or the block(s) when nothing, or more than one line, is selected. */
  const setFontSize = (size: number | null) => {
    const range = currentRange();
    if (!range) return;
    const styled = (html: string) => (size ? `<span data-haki-fs style="font-size: ${size}px">${html}</span>` : html);
    if (!range.collapsed) {
      const holder = make("div");
      holder.append(range.cloneContents());
      if (!holder.querySelector("p,h1,h2,h3,li,ul,ol,blockquote,pre,hr,div")) {
        // Inline selection: replace it with the same text wrapped in a sized span.
        for (const span of Array.from(holder.querySelectorAll("span[style]"))) {
          if (fontSizeOf(span.getAttribute("style"))) span.replaceWith(...Array.from(span.childNodes));
        }
        // Replacing the selection removes emptied wrappers such as <strong>, so put them back.
        let inner = holder.innerHTML;
        for (let node = elementOf(range.commonAncestorContainer); node && node !== content && content.contains(node); node = node.parentElement) {
          if (BLOCKS.has(node.tagName) || (node.tagName === "SPAN" && fontSizeOf(node.getAttribute("style")))) continue;
          const shell = node.cloneNode(false) as Element;
          shell.innerHTML = inner;
          inner = shell.outerHTML;
        }
        insertHTML(styled(sanitizeDocumentHtml(inner, { inline: true, document: doc })));
        const marked = content.querySelector<HTMLElement>("[data-haki-fs]");
        if (marked) {
          marked.removeAttribute("data-haki-fs");
          const inner = doc.createRange();
          inner.selectNodeContents(marked);
          select(inner);
        }
        return;
      }
    }
    const blocks = range.collapsed
      ? [currentBlock()]
      : Array.from(content.querySelectorAll<HTMLElement>("p,h1,h2,h3,blockquote,li")).filter((el) => range.intersectsNode(el));
    for (const block of blocks) {
      if (!block || block.tagName === "PRE") continue;
      if (size) block.style.fontSize = `${size}px`;
      else block.style.removeProperty("font-size");
      if (!block.getAttribute("style")) block.removeAttribute("style");
    }
  };

  const align = (side: "left" | "center" | "right") => {
    const command = side === "left" ? "justifyLeft" : side === "center" ? "justifyCenter" : "justifyRight";
    if (exec(command)) return;
    const block = currentBlock();
    if (block) block.style.textAlign = side === "left" ? "" : side;
  };

  /* -------- state */

  const isEmpty = () => !content.textContent?.trim() && !content.querySelector("img,hr,li");

  function textOf(node: Node): string {
    let out = "";
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) out += child.nodeValue ?? "";
      else if (child.nodeType === 1) {
        const tag = (child as Element).tagName;
        if (tag === "BR") out += "\n";
        else {
          out += textOf(child);
          if (BLOCKS.has(tag) && !out.endsWith("\n")) out += "\n";
        }
      }
    }
    return out;
  }

  const getText = () => plainText
    ? content.innerText ?? textOf(content)
    : isEmpty() ? "" : textOf(content).replace(/\n{3,}/g, "\n\n").trim();
  const getHTML = () => (isEmpty() ? "" : sanitizeDocumentHtml(content.innerHTML, { document: doc }));

  const renderCount = () => {
    if (!opts.showCount) return;
    const text = getText();
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const chars = text.replace(/\n/g, "").length;
    status.textContent = `${words} ${words === 1 ? "word" : "words"} · ${chars} ${chars === 1 ? "character" : "characters"}`;
  };

  const markEmpty = () => content.toggleAttribute("data-empty", isEmpty());

  function syncState() {
    const range = currentRange();
    const anchor = elementOf(range?.startContainer ?? null);
    const within = (selector: string) => {
      const el = anchor?.closest(selector);
      return !!el && content.contains(el) && el !== content;
    };
    const block = currentBlock();
    const textAlign = block ? (block.style.textAlign || win?.getComputedStyle(block).textAlign || "") : "";
    const state: Partial<Record<Command, boolean>> = {
      bold: within("strong,b") || queryState("bold"),
      italic: within("em,i") || queryState("italic"),
      underline: within("u") || queryState("underline"),
      strike: within("s,strike,del") || queryState("strikeThrough"),
      code: within("code") && !within("pre"),
      link: within("a"),
      bulletList: within("ul"),
      orderedList: within("ol"),
      quote: within("blockquote"),
      codeBlock: within("pre"),
      alignCenter: textAlign === "center",
      alignRight: textAlign === "right" || textAlign === "end",
    };
    state.alignLeft = !!block && !state.alignCenter && !state.alignRight;
    for (const control of controls) {
      const tool = control.dataset.tool as Command;
      if (TOGGLES.has(tool)) control.setAttribute("aria-pressed", String(!!state[tool]));
    }
    if (blockSelect) {
      const tag = block?.tagName.toLowerCase();
      blockSelect.value = tag === "h1" || tag === "h2" || tag === "h3" ? tag : "p";
    }
    if (sizeSelect) {
      const span = anchor?.closest("span[style]");
      const size = fontSizeOf(span && content.contains(span) ? span.getAttribute("style") : null) ?? fontSizeOf(block?.getAttribute("style") ?? null);
      sizeSelect.value = size ? String(size) : "";
    }
  }

  function emit() {
    markEmpty();
    renderCount();
    const value = plainText ? getText() : getHTML();
    if (value === lastValue) return;
    lastValue = value;
    hidden.value = value;
    opts.onChange?.(value);
    root.dispatchEvent(new CustomEvent("hakiui:change", { detail: { value } }));
  }

  /* -------- commands */

  async function insertImage(file: File) {
    if (!file.type.startsWith("image/")) return;
    let url: string;
    try {
      url = await (opts.onImageUpload ?? readFileAsDataUrl)(file);
    } catch {
      return;
    }
    const src = safeImageSrc(url);
    if (!src) return;
    restore();
    const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    insertHTML(`<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">`);
    emit();
  }

  function toggleInlineCode() {
    const code = closest("code");
    const range = currentRange();
    if (!range || closest("pre")) return;
    if (code) {
      const whole = doc.createRange();
      whole.selectNode(code);
      select(whole);
      insertHTML(escapeHtml(code.textContent ?? ""));
    } else if (!range.collapsed) {
      insertHTML(`<code>${escapeHtml(range.toString())}</code>`);
    }
  }

  function openLink() {
    const anchor = closest("a");
    linkInput.value = anchor?.getAttribute("href") ?? "";
    linkRemove.hidden = !anchor;
    const button = controls.find((c) => c.dataset.tool === "link");
    const box = root.getBoundingClientRect();
    const from = button?.getBoundingClientRect();
    popover.style.top = `${toolbar.offsetHeight + 6}px`;
    popover.style.left = from ? `${Math.max(8, Math.min(from.left - box.left, box.width - 340))}px` : "8px";
    popover.hidden = false;
    linkInput.focus();
    linkInput.select();
  }

  function closeLink(refocus = true) {
    if (popover.hidden) return;
    popover.hidden = true;
    if (refocus) restore();
  }

  function applyLink() {
    let href = linkInput.value.trim();
    if (href && !schemeOf(href) && /^[\w-]+(\.[\w-]+)+(\/|$|\?|#)/.test(href)) href = `https://${href}`;
    href = safeDocumentHref(href);
    closeLink();
    if (!href) return;
    const anchor = closest("a");
    if (anchor) {
      anchor.setAttribute("href", href);
    } else {
      const range = currentRange();
      if (!range || range.collapsed) insertHTML(`<a href="${escapeHtml(href)}">${escapeHtml(href)}</a>`);
      else if (!exec("createLink", href)) insertHTML(`<a href="${escapeHtml(href)}">${escapeHtml(range.toString())}</a>`);
    }
    emit();
  }

  function removeLink() {
    closeLink();
    const anchor = closest("a");
    if (!anchor) return;
    const range = doc.createRange();
    range.selectNodeContents(anchor);
    select(range);
    if (!exec("unlink")) anchor.replaceWith(...Array.from(anchor.childNodes));
    emit();
  }

  function print() {
    const frame = make("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    doc.body.append(frame);
    const view = frame.contentWindow;
    if (!view) return frame.remove();
    const font = (win?.getComputedStyle(root).getPropertyValue("--ui-font") || "").trim() || "ui-sans-serif, system-ui, sans-serif";
    const title = escapeHtml(opts.documentTitle || "Document");
    view.document.open();
    view.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>
@page{margin:20mm}body{margin:0;color:#111;font:11.5pt/1.65 ${font}}
h1{font-size:22pt;line-height:1.25;margin:0 0 10pt}h2{font-size:16pt;line-height:1.3;margin:18pt 0 8pt}h3{font-size:13pt;margin:14pt 0 6pt}
p{margin:0 0 9pt}ul,ol{margin:0 0 9pt;padding-left:18pt}blockquote{margin:0 0 9pt;padding-left:12pt;border-left:3px solid #ddd;color:#444}
pre{white-space:pre-wrap;background:#f5f5f5;padding:8pt 10pt;border-radius:4pt;font:9.5pt/1.5 ui-monospace,Menlo,monospace}
code{font-family:ui-monospace,Menlo,monospace;font-size:.92em}hr{border:0;border-top:1px solid #ddd;margin:14pt 0}
img{max-width:100%;height:auto}a{color:inherit}
</style></head><body>${getHTML()}</body></html>`);
    view.document.close();
    const cleanup = () => frame.remove();
    const images = Array.from(view.document.images).map((img) =>
      img.complete ? Promise.resolve() : new Promise<void>((done) => { img.onload = img.onerror = () => done(); }));
    void Promise.all(images).then(() => {
      view.addEventListener("afterprint", cleanup, { once: true });
      view.focus();
      view.print();
      win?.setTimeout(cleanup, 60_000);
    });
  }

  function run(tool: Command, value?: string) {
    if (opts.readOnly || (plainText && tool !== "undo" && tool !== "redo")) return;
    if (tool === "print") return print();
    if (tool === "image") {
      restore();
      fileInput.value = "";
      fileInput.click();
      return;
    }
    restore();
    if (tool === "link") return openLink();
    exec("styleWithCSS", "false");
    exec("defaultParagraphSeparator", "p");
    switch (tool) {
      case "undo": exec("undo"); break;
      case "redo": exec("redo"); break;
      case "bold": exec("bold"); break;
      case "italic": exec("italic"); break;
      case "underline": exec("underline"); break;
      case "strike": exec("strikeThrough"); break;
      case "code": toggleInlineCode(); break;
      case "bulletList": exec("insertUnorderedList"); break;
      case "orderedList": exec("insertOrderedList"); break;
      case "quote": formatBlock(closest("blockquote") ? "p" : "blockquote"); break;
      case "codeBlock": formatBlock(closest("pre") ? "p" : "pre"); break;
      case "fontSize": setFontSize(Number(value) || null); break;
      case "block": formatBlock(value && /^(p|h[1-3])$/.test(value) ? value : "p"); break;
      case "alignLeft": align("left"); break;
      case "alignCenter": align("center"); break;
      case "alignRight": align("right"); break;
      case "divider": insertHTML("<hr><p><br></p>"); break;
      case "clear":
        exec("removeFormat");
        exec("unlink");
        break;
    }
    syncState();
    emit();
  }

  /* -------- toolbar */

  function buildToolbar() {
    const tools = plainText
      ? (opts.tools ?? ["undo", "redo"] as const).filter((tool) => tool === "undo" || tool === "redo")
      : opts.tools ?? DOCUMENT_EDITOR_TOOLS;
    const key = tools.join(",");
    if (key === toolsKey) return;
    toolsKey = key;
    toolbar.replaceChildren();
    controls = [];
    blockSelect = null;
    sizeSelect = null;
    let previous: string | null = null;
    for (const tool of tools) {
      if (tool === "|") {
        if (previous && previous !== "|") toolbar.append(make("span", "haki-document-editor__sep"));
        previous = "|";
        continue;
      }
      if (!(tool in TOOL_LABELS)) continue;
      previous = tool;
      const [label, shortcut] = TOOL_LABELS[tool];
      if (tool === "print") {
        // Print sits at the far end; the spacer replaces any separator before it.
        if (toolbar.lastElementChild?.classList.contains("haki-document-editor__sep")) toolbar.lastElementChild.remove();
        toolbar.append(make("span", "haki-document-editor__spacer"));
      }
      if (tool === "block") {
        const wrap = make("span", "haki-document-editor__block");
        const field = make("select");
        field.dataset.tool = "block";
        field.setAttribute("aria-label", label);
        for (const [valueOption, text] of BLOCK_OPTIONS) {
          const option = make("option");
          option.value = valueOption;
          option.textContent = text;
          field.append(option);
        }
        field.addEventListener("change", () => run("block", field.value));
        wrap.append(field);
        wrap.insertAdjacentHTML("beforeend", toolIcon("chevron", 14));
        toolbar.append(wrap);
        controls.push(field);
        blockSelect = field;
        continue;
      }
      if (tool === "fontSize") {
        const wrap = make("span", "haki-document-editor__block haki-document-editor__size");
        const field = make("select");
        field.dataset.tool = "fontSize";
        field.setAttribute("aria-label", label);
        for (const [valueOption, text] of [["", "Default"], ...DOCUMENT_EDITOR_FONT_SIZES.map((n) => [String(n), String(n)])]) {
          const option = make("option");
          option.value = valueOption;
          option.textContent = text;
          field.append(option);
        }
        field.addEventListener("change", () => run("fontSize", field.value));
        wrap.append(field);
        wrap.insertAdjacentHTML("beforeend", toolIcon("chevron", 14));
        toolbar.append(wrap);
        controls.push(field);
        sizeSelect = field;
        continue;
      }
      const button = make("button", "haki-document-editor__tool");
      button.type = "button";
      button.dataset.tool = tool;
      button.setAttribute("aria-label", label);
      button.title = shortcut ? `${label} (${keyLabel(shortcut)})` : label;
      if (TOGGLES.has(tool)) button.setAttribute("aria-pressed", "false");
      if (tool === "link") button.setAttribute("aria-haspopup", "dialog");
      button.innerHTML = toolIcon(tool);
      toolbar.append(button);
      controls.push(button);
    }
    toolbar.lastElementChild?.classList.contains("haki-document-editor__sep") && toolbar.lastElementChild.remove();
    focusIndex = Math.min(focusIndex, Math.max(0, controls.length - 1));
    controls.forEach((c, i) => (c.tabIndex = i === focusIndex ? 0 : -1));
    toolbar.hidden = controls.length === 0;
    syncState();
  }

  /* -------- events */

  const onToolbarMouseDown = (event: MouseEvent) => {
    // Keep the caret in the document while pressing buttons.
    if ((event.target as Element).closest("button")) event.preventDefault();
  };
  const onToolbarClick = (event: MouseEvent) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("button[data-tool]");
    if (!button) return;
    focusIndex = controls.indexOf(button);
    controls.forEach((c, i) => (c.tabIndex = i === focusIndex ? 0 : -1));
    run(button.dataset.tool as Command);
  };
  const onToolbarKeyDown = (event: KeyboardEvent) => {
    const index = controls.indexOf(event.target as HTMLElement);
    if (index < 0) return;
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % controls.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + controls.length) % controls.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = controls.length - 1;
    else if (event.key === "Escape") {
      restore();
      return;
    } else return;
    event.preventDefault();
    focusIndex = next;
    controls.forEach((c, i) => (c.tabIndex = i === next ? 0 : -1));
    controls[next].focus();
  };

  const onSelectionChange = () => {
    const sel = selection();
    if (!sel || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    if (!content.contains(range.commonAncestorContainer)) return;
    saved = range.cloneRange();
    syncState();
  };

  const SHORTCUTS: Record<string, Command | [Command, string]> = {
    b: "bold", i: "italic", u: "underline", e: "code", k: "link", "\\": "clear", p: "print",
    "shift+x": "strike", "shift+8": "bulletList", "shift+7": "orderedList", "shift+9": "quote",
    "shift+l": "alignLeft", "shift+e": "alignCenter", "shift+r": "alignRight", "alt+c": "codeBlock",
    "alt+0": ["block", "p"], "alt+1": ["block", "h1"], "alt+2": ["block", "h2"], "alt+3": ["block", "h3"],
  };
  const MARKDOWN: Record<string, string> = {
    "#": "h1", "##": "h2", "###": "h3", ">": "blockquote", "```": "pre", "-": "ul", "*": "ul", "1.": "ol",
  };

  function textBeforeCaret(block: Element, range: Range) {
    const before = doc.createRange();
    before.setStart(block, 0);
    before.setEnd(range.startContainer, range.startOffset);
    return before;
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (opts.readOnly || plainText || event.isComposing) return;
    const mod = mac ? event.metaKey : event.ctrlKey;
    if (mod) {
      // Use the physical key so Shift+digit shortcuts work on every layout.
      const base = /^Digit\d$/.test(event.code) ? event.code.slice(5) : event.code === "Backslash" ? "\\" : event.key.toLowerCase();
      const combo = `${event.altKey ? "alt+" : ""}${event.shiftKey ? "shift+" : ""}${base}`;
      const action = SHORTCUTS[combo];
      const tool = Array.isArray(action) ? action[0] : action;
      // Bold, italic and underline are native editing keys; everything else follows the toolbar.
      if (tool && ((toolsKey ?? "").split(",").includes(tool) || tool === "bold" || tool === "italic" || tool === "underline")) {
        event.preventDefault();
        if (Array.isArray(action)) run(action[0], action[1]);
        else run(action);
      }
      return;
    }

    const range = currentRange();
    if (!range) return;

    if (event.key === "Tab" && closest("li")) {
      event.preventDefault();
      exec(event.shiftKey ? "outdent" : "indent");
      emit();
      return;
    }

    const block = currentBlock();
    if (!block || block.tagName !== "P" || !range.collapsed) return;

    if (event.key === " " && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const prefix = textBeforeCaret(block, range);
      const target = MARKDOWN[prefix.toString()];
      if (!target) return;
      event.preventDefault();
      select(prefix);
      if (!exec("delete")) prefix.deleteContents();
      if (!block.firstChild) block.appendChild(doc.createElement("br"));
      if (target === "ul") exec("insertUnorderedList");
      else if (target === "ol") exec("insertOrderedList");
      else formatBlock(target);
      syncState();
      emit();
    } else if (event.key === "Enter" && !event.shiftKey && block.textContent?.trim() === "---" && !block.querySelector("img")) {
      event.preventDefault();
      const whole = doc.createRange();
      whole.selectNode(block);
      select(whole);
      insertHTML("<hr><p><br></p>");
      emit();
    }
  };

  const onInput = () => {
    // Text typed straight into the surface (e.g. after select-all + delete) becomes a paragraph.
    const first = content.firstChild;
    if (!plainText && first && !isBlockNode(first) && first.nodeName !== "BR" && content.textContent) exec("formatBlock", "<p>");
    emit();
  };

  const imageFiles = (list: FileList | null | undefined) =>
    Array.from(list ?? []).filter((f) => f.type.startsWith("image/"));
  const imagesEnabled = () => (toolsKey ?? "").split(",").includes("image");

  const onPaste = (event: ClipboardEvent) => {
    if (opts.readOnly || plainText) return;
    const data = event.clipboardData;
    if (!data) return;
    event.preventDefault();
    const files = imageFiles(data.files);
    if (files.length && imagesEnabled()) {
      files.forEach((f) => void insertImage(f));
      return;
    }
    const html = data.getData("text/html");
    const text = data.getData("text/plain");
    if (closest("pre")) {
      if (!exec("insertText", text)) insertHTML(escapeHtml(text));
    } else if (html) {
      insertHTML(sanitizeDocumentHtml(html, { inline: !/<(p|div|h[1-6]|ul|ol|li|blockquote|pre|table|tr|br)\b/i.test(html), document: doc }));
    } else if (/\n/.test(text)) {
      insertHTML(text.split(/\r?\n{2,}/).map((part) => `<p>${escapeHtml(part).replace(/\r?\n/g, "<br>")}</p>`).join(""));
    } else if (!exec("insertText", text)) {
      insertHTML(escapeHtml(text));
    }
    emit();
  };

  const onDrop = (event: DragEvent) => {
    const files = imageFiles(event.dataTransfer?.files);
    if (!files.length || opts.readOnly) return;
    event.preventDefault();
    if (!imagesEnabled()) return;
    const caret = (doc as Document & { caretRangeFromPoint?: (x: number, y: number) => Range | null }).caretRangeFromPoint?.(event.clientX, event.clientY);
    if (caret && content.contains(caret.startContainer)) saved = caret;
    files.forEach((f) => void insertImage(f));
  };

  const onFile = () => {
    const file = fileInput.files?.[0];
    if (file) void insertImage(file);
  };

  const onPopoverKey = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyLink();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeLink();
    }
  };
  const onDocumentPointer = (event: Event) => {
    if (!popover.hidden && !popover.contains(event.target as Node) && !(event.target as Element).closest?.('[data-tool="link"]')) closeLink(false);
  };
  const onContentClick = (event: MouseEvent) => {
    // Follow links with Mod+click; a plain click places the caret.
    const anchor = (event.target as Element).closest?.("a");
    if (anchor && (event.metaKey || event.ctrlKey || opts.readOnly)) {
      const href = safeDocumentHref(anchor.getAttribute("href"));
      if (href) win?.open(href, "_blank", "noopener,noreferrer");
      event.preventDefault();
    }
  };

  toolbar.addEventListener("mousedown", onToolbarMouseDown);
  toolbar.addEventListener("click", onToolbarClick);
  toolbar.addEventListener("keydown", onToolbarKeyDown);
  content.addEventListener("keydown", onKeyDown);
  content.addEventListener("input", onInput);
  content.addEventListener("paste", onPaste);
  content.addEventListener("drop", onDrop);
  content.addEventListener("click", onContentClick);
  if (!plainText) content.addEventListener("focus", () => exec("defaultParagraphSeparator", "p"));
  fileInput.addEventListener("change", onFile);
  popover.addEventListener("keydown", onPopoverKey);
  linkApply.addEventListener("click", applyLink);
  linkRemove.addEventListener("click", removeLink);
  doc.addEventListener("selectionchange", onSelectionChange);
  doc.addEventListener("mousedown", onDocumentPointer);

  /* -------- options */

  function apply() {
    root.dataset.variant = opts.variant ?? "page";
    root.toggleAttribute("data-readonly", !!opts.readOnly);
    content.setAttribute("contenteditable", opts.readOnly ? "false" : plainText ? "plaintext-only" : "true");
    content.setAttribute("aria-readonly", String(!!opts.readOnly));
    content.setAttribute("aria-label", opts.label ?? "Document");
    content.dataset.placeholder = opts.placeholder ?? "Start writing…";
    status.hidden = !opts.showCount;
    if (opts.name) {
      hidden.name = opts.name;
      hidden.value = lastValue;
      if (!hidden.isConnected) root.append(hidden);
    } else hidden.remove();
    buildToolbar();
    toolbar.hidden = !!opts.readOnly || controls.length === 0;
    if (opts.readOnly) closeLink(false);
    renderCount();
  }

  function textFromHTML(html: string) {
    const parsed = make("div");
    parsed.innerHTML = sanitizeDocumentHtml(html, { document: doc });
    return textOf(parsed).trim();
  }

  function setValue(value: string) {
    if (plainText) content.textContent = value;
    else content.innerHTML = sanitizeDocumentHtml(value, { document: doc }) || "<p><br></p>";
    saved = null;
    markEmpty();
    lastValue = plainText ? getText() : getHTML();
    hidden.value = lastValue;
    renderCount();
    syncState();
  }

  if (opts.showCount === undefined) opts.showCount = true;
  setValue(startValue);
  apply();
  if (opts.autoFocus && !opts.readOnly) restore();

  return {
    getHTML,
    setHTML: (html) => setValue(plainText ? textFromHTML(html) : html),
    getText,
    focus: restore,
    run,
    print,
    update(next) {
      Object.assign(opts, next);
      if ("value" in next && next.value !== undefined && next.value !== lastValue) setValue(next.value);
      apply();
    },
    destroy() {
      doc.removeEventListener("selectionchange", onSelectionChange);
      doc.removeEventListener("mousedown", onDocumentPointer);
      if (plainText) root.textContent = getText();
      else root.innerHTML = getHTML();
      root.classList.remove("haki-document-editor");
    },
  };
}

const TEMPLATE_SHORTCUTS: Record<string, Command | [Command, string]> = {
  b: "bold",
  i: "italic",
  u: "underline",
  e: "code",
  k: "link",
  "\\": "clear",
  p: "print",
  "shift+x": "strike",
  "shift+8": "bulletList",
  "shift+7": "orderedList",
  "shift+9": "quote",
  "alt+c": "codeBlock",
  "shift+l": "alignLeft",
  "shift+e": "alignCenter",
  "shift+r": "alignRight",
  "alt+0": ["block", "p"],
  "alt+1": ["block", "h1"],
  "alt+2": ["block", "h2"],
  "alt+3": ["block", "h3"],
};

const TEMPLATE_HEADING_STYLES: Record<string, { fontSize: string; fontWeight: string }> = {
  h1: { fontSize: "24px", fontWeight: "700" },
  h2: { fontSize: "20px", fontWeight: "700" },
  h3: { fontSize: "16px", fontWeight: "600" },
};

/**
 * Attach HakiUI's full toolbar, selection tracking, rich formatting commands,
 * link popover, image insertion, keyboard shortcuts, safe paste, and print
 * support to a fixed-layout template document containing editable regions
 * (for example, a rendered Word document or structured audit form).
 */
export function attachTemplateDocumentEditor(
  elements: DocumentEditorTemplateElements,
  initial: DocumentEditorTemplateOptions = {},
): DocumentEditorController {
  const { root, toolbar, toolsHost, content } = elements;
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const opts: DocumentEditorTemplateOptions = { ...initial };
  const mac = /Mac|iPhone|iPad/.test(win?.navigator?.platform || win?.navigator?.userAgent || "");
  const keyLabel = (shortcut: string) =>
    shortcut.replace("Mod", mac ? "⌘" : "Ctrl").replace("Shift", mac ? "⇧" : "Shift").replace("Alt", mac ? "⌥" : "Alt").replace(/\+/g, mac ? "" : "+");
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string) => {
    const el = doc.createElement(tag);
    if (className) el.className = className;
    return el;
  };

  const popover = make("div", "haki-document-editor__popover");
  popover.hidden = true;
  popover.setAttribute("role", "dialog");
  popover.setAttribute("aria-label", "Edit link");
  const linkInput = make("input", "haki-input haki-input--sm haki-document-editor__link-input");
  linkInput.type = "url";
  linkInput.placeholder = "Paste or type a link";
  linkInput.setAttribute("aria-label", "Link URL");
  const linkApply = make("button", "haki-btn haki-btn--sm");
  linkApply.type = "button";
  linkApply.textContent = "Apply";
  const linkRemove = make("button", "haki-btn haki-btn--sm haki-btn--outline");
  linkRemove.type = "button";
  linkRemove.textContent = "Remove";
  popover.append(linkInput, linkApply, linkRemove);

  const fileInput = make("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.hidden = true;
  fileInput.tabIndex = -1;

  root.append(popover, fileInput);

  let activeEditable: HTMLElement | null = null;
  let savedRange: Range | null = null;
  let toolsKey: string | undefined;
  let controls: HTMLElement[] = [];
  let focusIndex = 0;
  let blockSelect: HTMLSelectElement | null = null;
  let sizeSelect: HTMLSelectElement | null = null;

  const editableSelector = () => opts.editableSelector || '[contenteditable="true"]';
  const elementOf = (node: Node | null): Element | null =>
    !node ? null : node.nodeType === 1 ? (node as Element) : node.parentElement;

  const closestEditable = (node: Node | null): HTMLElement | null => {
    const el = elementOf(node);
    if (!el) return null;
    try {
      const found = el.closest<HTMLElement>(editableSelector());
      return found && content.contains(found) ? found : null;
    } catch {
      return null;
    }
  };

  const exec = (command: string, value?: string): boolean => {
    try {
      return typeof doc.execCommand === "function" && doc.execCommand(command, false, value);
    } catch {
      return false;
    }
  };

  const hasQueryState = typeof doc.queryCommandState === "function";
  const queryState = (command: string): boolean => {
    try {
      return hasQueryState && doc.queryCommandState(command);
    } catch {
      return false;
    }
  };

  const selection = () => doc.getSelection();
  const selectRange = (range: Range) => {
    const sel = selection();
    if (!sel) return;
    sel.removeAllRanges();
    sel.addRange(range);
    savedRange = range.cloneRange();
  };

  const currentEditableRange = (editable: HTMLElement): Range | null => {
    const sel = selection();
    if (sel && sel.rangeCount && editable.contains(sel.getRangeAt(0).commonAncestorContainer)) {
      return sel.getRangeAt(0);
    }
    if (savedRange && editable.contains(savedRange.commonAncestorContainer)) return savedRange;
    return null;
  };

  const closestIn = (editable: HTMLElement, selector: string): HTMLElement | null => {
    const range = currentEditableRange(editable);
    const found = elementOf(range?.startContainer ?? null)?.closest<HTMLElement>(selector) ?? null;
    return found && editable.contains(found) && found !== editable ? found : null;
  };

  const notifyInput = (editable: HTMLElement) => {
    editable.dispatchEvent(new Event("input", { bubbles: true }));
  };

  const insertHtmlIn = (editable: HTMLElement, html: string) => {
    if (exec("insertHTML", html)) return;
    const range = currentEditableRange(editable);
    if (!range) return;
    range.deleteContents();
    const fragment = range.createContextualFragment(html);
    const last = fragment.lastChild;
    range.insertNode(fragment);
    if (last) {
      const after = doc.createRange();
      after.setStartAfter(last);
      after.collapse(true);
      selectRange(after);
    }
    notifyInput(editable);
  };

  const isInlineSlot = (editable: HTMLElement) => editable.matches("p,td,th,span");

  function clearBlockStyle(editable: HTMLElement) {
    delete editable.dataset.hakiBlock;
    editable.style.removeProperty("font-size");
    editable.style.removeProperty("font-weight");
    editable.style.removeProperty("font-family");
    editable.style.removeProperty("padding-inline-start");
    editable.style.removeProperty("border-inline-start");
  }

  function applyBlock(editable: HTMLElement, tag: string) {
    if (!isInlineSlot(editable)) {
      if (exec("formatBlock", `<${tag}>`)) return;
    }
    clearBlockStyle(editable);
    if (tag in TEMPLATE_HEADING_STYLES) {
      const preset = TEMPLATE_HEADING_STYLES[tag];
      editable.dataset.hakiBlock = tag;
      editable.style.fontSize = preset.fontSize;
      editable.style.fontWeight = preset.fontWeight;
    } else if (tag === "blockquote") {
      editable.dataset.hakiBlock = "blockquote";
      editable.style.paddingInlineStart = "0.75em";
      editable.style.borderInlineStart = "3px solid currentColor";
    } else if (tag === "pre") {
      editable.dataset.hakiBlock = "pre";
      editable.style.fontFamily = "ui-monospace, SFMono-Regular, Menlo, monospace";
    }
    notifyInput(editable);
  }

  function applyFontSize(editable: HTMLElement, size: number | null) {
    const range = currentEditableRange(editable);
    if (range && !range.collapsed) {
      const holder = make("div");
      holder.append(range.cloneContents());
      for (const span of Array.from(holder.querySelectorAll("span[style]"))) {
        if (fontSizeOf(span.getAttribute("style"))) span.replaceWith(...Array.from(span.childNodes));
      }
      const html = size ? `<span data-haki-fs style="font-size: ${size}px">${holder.innerHTML}</span>` : holder.innerHTML;
      insertHtmlIn(editable, html);
      const marked = editable.querySelector<HTMLElement>("[data-haki-fs]");
      if (marked) {
        marked.removeAttribute("data-haki-fs");
        const inner = doc.createRange();
        inner.selectNodeContents(marked);
        selectRange(inner);
      }
      return;
    }
    if (size) editable.style.fontSize = `${size}px`;
    else editable.style.removeProperty("font-size");
    notifyInput(editable);
  }

  function toggleInlineCode(editable: HTMLElement) {
    const code = closestIn(editable, "code");
    const range = currentEditableRange(editable);
    if (!range) return;
    if (code) {
      const whole = doc.createRange();
      whole.selectNode(code);
      selectRange(whole);
      insertHtmlIn(editable, escapeHtml(code.textContent ?? ""));
    } else if (!range.collapsed) {
      insertHtmlIn(editable, `<code>${escapeHtml(range.toString())}</code>`);
    }
  }

  function applyList(editable: HTMLElement, ordered: boolean) {
    if (!isInlineSlot(editable) && exec(ordered ? "insertOrderedList" : "insertUnorderedList")) return;
    const prefix = ordered ? "1. " : "• ";
    const text = editable.textContent ?? "";
    const lines = text.split("\n");
    const allPrefixed = lines.every((line) => (ordered ? /^\d+\.\s/.test(line) : /^•\s/.test(line)));
    const next = lines
      .map((line, index) =>
        allPrefixed
          ? line.replace(ordered ? /^\d+\.\s/ : /^•\s/, "")
          : `${ordered ? `${index + 1}. ` : prefix}${line}`,
      )
      .join("\n");
    editable.textContent = next;
    notifyInput(editable);
  }

  function inlineMarksOf(node: Node | null, boundary: HTMLElement) {
    let bold: boolean | undefined;
    let italic: boolean | undefined;
    let underline: boolean | undefined;
    let strike: boolean | undefined;
    for (let current = elementOf(node); current && boundary.contains(current); current = current.parentElement) {
      if (current instanceof HTMLElement) {
        const { fontWeight, fontStyle, textDecoration, textDecorationLine } = current.style;
        const decoration = textDecorationLine || textDecoration;
        if (bold === undefined) {
          if (fontWeight) bold = fontWeight === "bold" || fontWeight === "bolder" || Number(fontWeight) >= 600;
          else if (current.tagName === "STRONG" || current.tagName === "B") bold = true;
        }
        if (italic === undefined) {
          if (fontStyle) italic = /^(italic|oblique)/.test(fontStyle);
          else if (current.tagName === "EM" || current.tagName === "I") italic = true;
        }
        if (underline === undefined) {
          if (decoration) underline = decoration.includes("underline");
          else if (current.tagName === "U") underline = true;
        }
        if (strike === undefined) {
          if (decoration) strike = decoration.includes("line-through");
          else if (current.tagName === "S" || current.tagName === "STRIKE" || current.tagName === "DEL") strike = true;
        }
      }
      if (current === boundary) break;
    }
    return { bold: !!bold, italic: !!italic, underline: !!underline, strike: !!strike };
  }

  function syncState() {
    const editable = activeEditable?.isConnected && content.contains(activeEditable) ? activeEditable : null;
    const range = editable ? currentEditableRange(editable) : null;
    const anchor = elementOf(range?.startContainer ?? null);
    const marks = editable && range ? inlineMarksOf(range.startContainer, editable) : { bold: false, italic: false, underline: false, strike: false };
    const textAlign = editable ? (editable.style.textAlign || win?.getComputedStyle(editable).textAlign || "") : "";
    const blockMark = editable?.dataset.hakiBlock;
    const state: Partial<Record<Command, boolean>> = editable
      ? {
          bold: hasQueryState ? queryState("bold") : marks.bold,
          italic: hasQueryState ? queryState("italic") : marks.italic,
          underline: hasQueryState ? queryState("underline") : marks.underline,
          strike: hasQueryState ? queryState("strikeThrough") : marks.strike,
          code: !!closestIn(editable, "code"),
          link: !!closestIn(editable, "a"),
          bulletList: !!closestIn(editable, "ul"),
          orderedList: !!closestIn(editable, "ol"),
          quote: blockMark === "blockquote" || !!closestIn(editable, "blockquote"),
          codeBlock: blockMark === "pre" || !!closestIn(editable, "pre"),
          alignCenter: textAlign === "center",
          alignRight: textAlign === "right" || textAlign === "end",
        }
      : {};
    if (editable) state.alignLeft = !state.alignCenter && !state.alignRight;
    for (const control of controls) {
      const tool = control.dataset.tool as Command | undefined;
      if (tool && TOGGLES.has(tool)) control.setAttribute("aria-pressed", String(!!state[tool]));
    }
    if (blockSelect) {
      const activeBlock = blockMark ?? anchor?.closest("h1,h2,h3,p")?.tagName.toLowerCase();
      blockSelect.value = activeBlock === "h1" || activeBlock === "h2" || activeBlock === "h3" ? activeBlock : "p";
    }
    if (sizeSelect) {
      const span = anchor?.closest("span[style]");
      const size =
        fontSizeOf(span && editable?.contains(span) ? span.getAttribute("style") : null) ??
        fontSizeOf(editable?.getAttribute("style") ?? null);
      sizeSelect.value = size ? String(size) : "";
    }
  }

  function printTemplate() {
    const frame = make("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    doc.body.append(frame);
    const view = frame.contentWindow;
    if (!view) return frame.remove();
    const styles = Array.from(doc.querySelectorAll('style, link[rel="stylesheet"]'))
      .map((node) => node.outerHTML)
      .join("\n");
    const clone = content.cloneNode(true) as HTMLElement;
    for (const el of Array.from(clone.querySelectorAll("[contenteditable]"))) {
      el.removeAttribute("contenteditable");
    }
    const title = escapeHtml(opts.documentTitle || "Document");
    view.document.open();
    view.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>${styles}<style>@page{margin:12mm}body{margin:0;background:#fff}</style></head><body>${clone.innerHTML}</body></html>`);
    view.document.close();
    const cleanup = () => frame.remove();
    const images = Array.from(view.document.images).map((img) =>
      img.complete ? Promise.resolve() : new Promise<void>((done) => { img.onload = img.onerror = () => done(); }));
    void Promise.all(images).then(() => {
      view.addEventListener("afterprint", cleanup, { once: true });
      view.focus();
      view.print();
      win?.setTimeout(cleanup, 60_000);
    });
  }

  function resolveTarget(): HTMLElement | null {
    const sel = selection();
    if (sel?.rangeCount && !sel.isCollapsed && !closestEditable(sel.getRangeAt(0).commonAncestorContainer)) return null;
    const liveEditable = sel?.rangeCount ? closestEditable(sel.getRangeAt(0).commonAncestorContainer) : null;
    return liveEditable ?? (activeEditable?.isConnected && content.contains(activeEditable) ? activeEditable : null);
  }

  function focusEditable() {
    const target =
      (activeEditable?.isConnected && content.contains(activeEditable) ? activeEditable : null) ??
      content.querySelector<HTMLElement>(editableSelector());
    if (!target) return;
    activeEditable = target;
    target.focus({ preventScroll: true });
    if (savedRange && target.contains(savedRange.commonAncestorContainer)) {
      selectRange(savedRange);
    }
  }

  function openLink(editable: HTMLElement) {
    const anchor = closestIn(editable, "a");
    linkInput.value = anchor?.getAttribute("href") ?? "";
    linkRemove.hidden = !anchor;
    const button = controls.find((c) => c.dataset.tool === "link");
    const box = root.getBoundingClientRect();
    const from = button?.getBoundingClientRect();
    popover.style.top = `${toolbar.offsetHeight + 6}px`;
    popover.style.left = from ? `${Math.max(8, Math.min(from.left - box.left, box.width - 340))}px` : "8px";
    popover.hidden = false;
    linkInput.focus();
    linkInput.select();
  }

  function closeLink(refocus = true) {
    if (popover.hidden) return;
    popover.hidden = true;
    if (refocus) focusEditable();
  }

  function applyLink() {
    let href = linkInput.value.trim();
    if (href && !schemeOf(href) && /^[\w-]+(\.[\w-]+)+(\/|$|\?|#)/.test(href)) href = `https://${href}`;
    href = safeDocumentHref(href);
    const target = activeEditable?.isConnected && content.contains(activeEditable) ? activeEditable : null;
    closeLink();
    if (!href || !target) return;
    const anchor = closestIn(target, "a");
    if (anchor) {
      anchor.setAttribute("href", href);
      notifyInput(target);
    } else {
      const range = currentEditableRange(target);
      if (!range || range.collapsed) insertHtmlIn(target, `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${escapeHtml(href)}</a>`);
      else if (!exec("createLink", href)) insertHtmlIn(target, `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${escapeHtml(range.toString())}</a>`);
    }
    syncState();
  }

  function removeLink() {
    const target = activeEditable?.isConnected && content.contains(activeEditable) ? activeEditable : null;
    closeLink();
    if (!target) return;
    const anchor = closestIn(target, "a");
    if (!anchor) return;
    const range = doc.createRange();
    range.selectNodeContents(anchor);
    selectRange(range);
    if (!exec("unlink")) {
      anchor.replaceWith(...Array.from(anchor.childNodes));
      notifyInput(target);
    }
    syncState();
  }

  async function insertImage(file: File) {
    if (!file.type.startsWith("image/")) return;
    const target = activeEditable?.isConnected && content.contains(activeEditable) ? activeEditable : null;
    if (!target) return;
    let url: string;
    try {
      url = await (opts.onImageUpload ?? readFileAsDataUrl)(file);
    } catch {
      return;
    }
    const src = safeImageSrc(url);
    if (!src) return;
    target.focus({ preventScroll: true });
    if (savedRange && target.contains(savedRange.commonAncestorContainer)) selectRange(savedRange);
    const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    insertHtmlIn(target, `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" style="max-width:100%;height:auto">`);
  }

  function run(tool: Command, value?: string) {
    if (tool === "print") return printTemplate();
    if (opts.readOnly) return;
    const target = resolveTarget();
    if (!target) return;
    activeEditable = target;
    if (tool === "image") {
      target.focus({ preventScroll: true });
      fileInput.value = "";
      fileInput.click();
      return;
    }
    target.focus({ preventScroll: true });
    if (savedRange && target.contains(savedRange.commonAncestorContainer)) {
      selectRange(savedRange);
    }
    if (tool === "link") return openLink(target);
    if (tool !== "undo" && tool !== "redo") exec("styleWithCSS", "false");
    switch (tool) {
      case "undo": exec("undo"); break;
      case "redo": exec("redo"); break;
      case "bold": exec("bold"); break;
      case "italic": exec("italic"); break;
      case "underline": exec("underline"); break;
      case "strike": exec("strikeThrough"); break;
      case "code": toggleInlineCode(target); break;
      case "bulletList": applyList(target, false); break;
      case "orderedList": applyList(target, true); break;
      case "quote":
        applyBlock(target, target.dataset.hakiBlock === "blockquote" ? "p" : "blockquote");
        break;
      case "codeBlock":
        applyBlock(target, target.dataset.hakiBlock === "pre" ? "p" : "pre");
        break;
      case "block":
        applyBlock(target, value && /^(p|h[1-3])$/.test(value) ? value : "p");
        break;
      case "fontSize":
        applyFontSize(target, Number(value) || null);
        break;
      case "alignLeft":
        if (!exec("justifyLeft")) { target.style.textAlign = ""; notifyInput(target); }
        break;
      case "alignCenter":
        if (!exec("justifyCenter")) { target.style.textAlign = "center"; notifyInput(target); }
        break;
      case "alignRight":
        if (!exec("justifyRight")) { target.style.textAlign = "right"; notifyInput(target); }
        break;
      case "divider":
        insertHtmlIn(
          target,
          isInlineSlot(target)
            ? '<span data-haki-divider style="display:block;border-top:1px solid currentColor;margin:6px 0"></span>'
            : "<hr>",
        );
        break;
      case "clear":
        exec("removeFormat");
        exec("unlink");
        clearBlockStyle(target);
        target.style.removeProperty("text-align");
        notifyInput(target);
        break;
    }
    syncState();
  }

  function buildToolbar() {
    const list = opts.readOnly ? [] : (opts.tools ?? DOCUMENT_EDITOR_TOOLS);
    const key = `${opts.readOnly ? "ro:" : ""}${list.join(",")}`;
    if (key !== toolsKey) {
      toolsKey = key;
      toolsHost.replaceChildren();
      controls = [];
      blockSelect = null;
      sizeSelect = null;
      let previous: string | null = null;
      for (const tool of list) {
        if (tool === "|") {
          if (previous && previous !== "|") toolsHost.append(make("span", "haki-document-editor__sep"));
          previous = "|";
          continue;
        }
        if (!(tool in TOOL_LABELS)) continue;
        previous = tool;
        const [label, shortcut] = TOOL_LABELS[tool];
        if (tool === "print") {
          if (toolsHost.lastElementChild?.classList.contains("haki-document-editor__sep")) {
            toolsHost.lastElementChild.remove();
          }
          toolsHost.append(make("span", "haki-document-editor__spacer"));
        }
        if (tool === "block") {
          const wrap = make("span", "haki-document-editor__block");
          const field = make("select");
          field.dataset.tool = "block";
          field.setAttribute("aria-label", label);
          for (const [valueOption, text] of BLOCK_OPTIONS) {
            const option = make("option");
            option.value = valueOption;
            option.textContent = text;
            field.append(option);
          }
          field.addEventListener("change", () => run("block", field.value));
          wrap.append(field);
          wrap.insertAdjacentHTML("beforeend", toolIcon("chevron", 14));
          toolsHost.append(wrap);
          controls.push(field);
          blockSelect = field;
          continue;
        }
        if (tool === "fontSize") {
          const wrap = make("span", "haki-document-editor__block haki-document-editor__size");
          const field = make("select");
          field.dataset.tool = "fontSize";
          field.setAttribute("aria-label", label);
          for (const [valueOption, text] of [["", "Default"], ...DOCUMENT_EDITOR_FONT_SIZES.map((n) => [String(n), String(n)])]) {
            const option = make("option");
            option.value = valueOption;
            option.textContent = text;
            field.append(option);
          }
          field.addEventListener("change", () => run("fontSize", field.value));
          wrap.append(field);
          wrap.insertAdjacentHTML("beforeend", toolIcon("chevron", 14));
          toolsHost.append(wrap);
          controls.push(field);
          sizeSelect = field;
          continue;
        }
        const button = make("button", "haki-document-editor__tool");
        button.type = "button";
        button.dataset.tool = tool;
        button.setAttribute("aria-label", label);
        button.title = shortcut ? `${label} (${keyLabel(shortcut)})` : label;
        if (TOGGLES.has(tool)) button.setAttribute("aria-pressed", "false");
        if (tool === "link") button.setAttribute("aria-haspopup", "dialog");
        button.innerHTML = toolIcon(tool);
        toolsHost.append(button);
        controls.push(button);
      }
      if (toolsHost.lastElementChild?.classList.contains("haki-document-editor__sep")) {
        toolsHost.lastElementChild.remove();
      }
      focusIndex = Math.min(focusIndex, Math.max(0, controls.length - 1));
      controls.forEach((c, i) => (c.tabIndex = i === focusIndex ? 0 : -1));
      toolsHost.hidden = controls.length === 0;
      if (opts.readOnly) closeLink(false);
      syncState();
    }
    toolbar.setAttribute("aria-label", opts.toolbarLabel ?? (opts.readOnly ? "Document controls" : "Formatting"));
  }

  const onToolbarPointerDown = (event: Event) => {
    if ((event.target as Element).closest("button[data-tool]")) event.preventDefault();
  };
  const onToolbarClick = (event: MouseEvent) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("button[data-tool]");
    if (!button || !toolsHost.contains(button)) return;
    focusIndex = controls.indexOf(button);
    controls.forEach((c, i) => (c.tabIndex = i === focusIndex ? 0 : -1));
    run(button.dataset.tool as Command);
  };
  const onToolbarKeyDown = (event: KeyboardEvent) => {
    const index = controls.indexOf(event.target as HTMLElement);
    if (index < 0) return;
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % controls.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + controls.length) % controls.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = controls.length - 1;
    else if (event.key === "Escape") {
      focusEditable();
      return;
    } else return;
    event.preventDefault();
    focusIndex = next;
    controls.forEach((c, i) => (c.tabIndex = i === next ? 0 : -1));
    controls[next].focus();
  };

  const onFocusIn = (event: FocusEvent) => {
    const editable = closestEditable(event.target as Node | null);
    if (!editable) return;
    if (activeEditable !== editable) savedRange = null;
    activeEditable = editable;
    syncState();
  };

  const onSelectionChange = () => {
    const sel = selection();
    if (!sel || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    const editable = closestEditable(range.commonAncestorContainer);
    if (!editable) return;
    activeEditable = editable;
    savedRange = range.cloneRange();
    syncState();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (opts.readOnly || event.isComposing) return;
    const editable = closestEditable(event.target as Node | null);
    if (!editable) return;
    const mod = mac ? event.metaKey : event.ctrlKey;
    if (mod) {
      const base = /^Digit\d$/.test(event.code) ? event.code.slice(5) : event.code === "Backslash" ? "\\" : event.key.toLowerCase();
      const combo = `${event.altKey ? "alt+" : ""}${event.shiftKey ? "shift+" : ""}${base}`;
      const action = TEMPLATE_SHORTCUTS[combo];
      const tool = Array.isArray(action) ? action[0] : action;
      const activeTools = (toolsKey ?? "").replace(/^ro:/, "").split(",");
      if (tool && (activeTools.includes(tool) || tool === "bold" || tool === "italic" || tool === "underline")) {
        event.preventDefault();
        if (Array.isArray(action)) run(action[0], action[1]);
        else run(action);
      }
      return;
    }
    if (
      event.key === "Enter" &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      opts.singleParagraphEnter !== false
    ) {
      event.preventDefault();
      if (!exec("insertLineBreak")) {
        const range = currentEditableRange(editable);
        if (range) {
          range.deleteContents();
          const br = doc.createElement("br");
          range.insertNode(br);
          const after = doc.createRange();
          after.setStartAfter(br);
          after.collapse(true);
          selectRange(after);
          notifyInput(editable);
        }
      }
    }
  };

  const onPaste = (event: ClipboardEvent) => {
    if (opts.readOnly || opts.plainTextPaste === false) return;
    const editable = closestEditable(event.target as Node | null);
    if (!editable) return;
    const text = event.clipboardData?.getData("text/plain");
    if (text === undefined) return;
    event.preventDefault();
    if (!exec("insertText", text)) {
      const range = currentEditableRange(editable);
      if (range) {
        range.deleteContents();
        const node = doc.createTextNode(text);
        range.insertNode(node);
        const after = doc.createRange();
        after.setStartAfter(node);
        after.collapse(true);
        selectRange(after);
        notifyInput(editable);
      }
    }
  };

  const onDrop = (event: DragEvent) => {
    if (opts.plainTextPaste === false) return;
    if (closestEditable(event.target as Node | null)) event.preventDefault();
  };

  const onFile = () => {
    const file = fileInput.files?.[0];
    if (file) void insertImage(file);
  };

  const onPopoverKey = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyLink();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeLink();
    }
  };

  const onDocumentPointer = (event: Event) => {
    if (!popover.hidden && !popover.contains(event.target as Node) && !(event.target as Element).closest?.('[data-tool="link"]')) {
      closeLink(false);
    }
  };

  toolbar.addEventListener("pointerdown", onToolbarPointerDown);
  toolbar.addEventListener("mousedown", onToolbarPointerDown);
  toolbar.addEventListener("click", onToolbarClick);
  toolbar.addEventListener("keydown", onToolbarKeyDown);
  content.addEventListener("focusin", onFocusIn);
  content.addEventListener("keydown", onKeyDown);
  content.addEventListener("paste", onPaste);
  content.addEventListener("drop", onDrop);
  fileInput.addEventListener("change", onFile);
  popover.addEventListener("keydown", onPopoverKey);
  linkApply.addEventListener("click", applyLink);
  linkRemove.addEventListener("click", removeLink);
  doc.addEventListener("selectionchange", onSelectionChange);
  doc.addEventListener("mousedown", onDocumentPointer);

  buildToolbar();

  return {
    getHTML: () => content.innerHTML,
    setHTML(html: string) {
      content.innerHTML = html;
      activeEditable = null;
      savedRange = null;
      syncState();
    },
    getText: () => content.innerText ?? content.textContent ?? "",
    focus: focusEditable,
    run,
    print: printTemplate,
    update(next) {
      Object.assign(opts, next);
      buildToolbar();
    },
    destroy() {
      toolbar.removeEventListener("pointerdown", onToolbarPointerDown);
      toolbar.removeEventListener("mousedown", onToolbarPointerDown);
      toolbar.removeEventListener("click", onToolbarClick);
      toolbar.removeEventListener("keydown", onToolbarKeyDown);
      content.removeEventListener("focusin", onFocusIn);
      content.removeEventListener("keydown", onKeyDown);
      content.removeEventListener("paste", onPaste);
      content.removeEventListener("drop", onDrop);
      fileInput.removeEventListener("change", onFile);
      popover.removeEventListener("keydown", onPopoverKey);
      linkApply.removeEventListener("click", applyLink);
      linkRemove.removeEventListener("click", removeLink);
      doc.removeEventListener("selectionchange", onSelectionChange);
      doc.removeEventListener("mousedown", onDocumentPointer);
      popover.remove();
      fileInput.remove();
      toolsHost.replaceChildren();
    },
  };
}

/**
 * Plain HTML: `<div data-haki-document-editor>…initial HTML…</div>`. Options
 * come from data attributes (`data-placeholder`, `data-tools="bold,italic,|,link"`,
 * `data-variant`, `data-read-only`, `data-show-count="false"`, `data-name`,
 * `data-title`, `data-template`, `data-zoom="false"`). Edits fire `hakiui:change`
 * with `detail.value`; the controller is available as `element.hakiDocumentEditor`.
 */
export function mountHtmlDocumentEditor(root: HTMLElement): DocumentEditorController {
  const data = root.dataset;
  const tools = data.tools
    ?.split(",")
    .map((tool) => tool.trim())
    .filter(Boolean) as DocumentEditorTool[] | undefined;

  if (data.template !== undefined && data.template !== "false") {
    const doc = root.ownerDocument;
    const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string) => {
      const el = doc.createElement(tag);
      if (className) el.className = className;
      return el;
    };
    const initialNodes = doc.createDocumentFragment();
    while (root.firstChild) initialNodes.appendChild(root.firstChild);

    root.classList.add("haki-document-editor");
    root.dataset.variant = data.variant === "plain" ? "plain" : "page";
    root.dataset.mode = "template";
    const readOnly = data.readOnly !== undefined && data.readOnly !== "false";
    root.toggleAttribute("data-readonly", readOnly);
    const label = root.getAttribute("aria-label") ?? data.label ?? "Document";
    root.setAttribute("role", "region");
    root.setAttribute("aria-label", label);

    const toolbar = make("div", "haki-document-editor__toolbar");
    toolbar.setAttribute("role", "toolbar");
    const toolsHost = make("div", "haki-document-editor__tools");
    toolbar.append(toolsHost);

    const showZoom = data.zoom !== undefined && data.zoom !== "false";
    const canvas = make("div", "haki-document-editor__canvas");
    canvas.tabIndex = 0;
    const templateWrap = make("div", "haki-document-editor__template");
    templateWrap.append(initialNodes);
    canvas.append(templateWrap);

    if (showZoom) {
      toolbar.append(make("span", "haki-document-editor__spacer"));
      const wrap = make("label", "haki-document-editor__block haki-document-editor__zoom");
      const select = make("select");
      select.setAttribute("aria-label", "Document zoom");
      for (const level of DOCUMENT_EDITOR_ZOOM_LEVELS) {
        const option = make("option");
        option.value = String(level);
        option.textContent = `${level}%`;
        if (level === 100) option.selected = true;
        select.append(option);
      }
      select.addEventListener("change", () => {
        (templateWrap.style as CSSStyleDeclaration & { zoom: string }).zoom = String(Number(select.value) / 100);
      });
      wrap.append(select);
      wrap.insertAdjacentHTML("beforeend", toolIcon("chevron", 14));
      toolbar.append(wrap);
    }

    root.append(toolbar, canvas);

    const controller = attachTemplateDocumentEditor(
      { root, toolbar, toolsHost, content: templateWrap },
      {
        tools: tools?.length ? tools : undefined,
        readOnly,
        toolbarLabel: data.toolbarLabel,
        editableSelector: data.editableSelector,
        singleParagraphEnter: data.singleParagraphEnter !== "false",
        plainTextPaste: data.plainTextPaste !== "false",
        documentTitle: data.title,
      },
    );
    const onTemplateInput = () => {
      root.dispatchEvent(new CustomEvent("hakiui:change", { detail: { value: templateWrap.innerHTML } }));
    };
    templateWrap.addEventListener("input", onTemplateInput);
    const baseDestroy = controller.destroy;
    controller.destroy = () => {
      templateWrap.removeEventListener("input", onTemplateInput);
      baseDestroy();
    };
    if (readOnly && !showZoom) toolbar.hidden = true;
    (root as HTMLElement & { hakiDocumentEditor?: DocumentEditorController }).hakiDocumentEditor = controller;
    return controller;
  }

  const controller = mountDocumentEditor(root, {
    plainText: data.plainText !== undefined && data.plainText !== "false",
    placeholder: data.placeholder,
    tools: tools?.length ? tools : undefined,
    variant: data.variant === "plain" ? "plain" : "page",
    readOnly: data.readOnly !== undefined && data.readOnly !== "false",
    showCount: data.showCount !== "false",
    label: root.getAttribute("aria-label") ?? data.label,
    name: data.name,
    documentTitle: data.title,
    autoFocus: data.autoFocus !== undefined,
  });
  root.removeAttribute("aria-label");
  (root as HTMLElement & { hakiDocumentEditor?: DocumentEditorController }).hakiDocumentEditor = controller;
  return controller;
}
