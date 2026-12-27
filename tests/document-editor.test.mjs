import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { JSDOM } from "jsdom";

const script = readFileSync(new URL("../dist/hakiui.js", import.meta.url), "utf8");

function setup(markup, attributes = "") {
  const { window } = new JSDOM(`<form><div data-haki-document-editor ${attributes}>${markup}</div></form>`, { runScripts: "outside-only" });
  window.eval(script);
  window.HakiUI.init();
  const root = window.document.querySelector("[data-haki-document-editor]");
  const content = root.querySelector(".haki-document-editor__content");
  const caret = (node, offset) => {
    const range = window.document.createRange();
    range.setStart(node, offset);
    range.collapse(true);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    window.document.dispatchEvent(new window.Event("selectionchange"));
  };
  return { window, document: window.document, root, content, editor: root.hakiDocumentEditor, caret };
}

test("DocumentEditor mounts from markup and strips unsafe HTML", (t) => {
  const { window, root, content, editor } = setup(
    '<h1 onclick="alert(1)">Brief</h1><script>alert(1)</script><p>Read <a href="javascript:alert(1)">this</a> and <a href="https://example.com">that</a>.</p><img src="x" onerror="alert(1)"><style>p{}</style>',
    'data-name="body" data-title="Brief"',
  );
  t.after(() => window.close());

  assert.ok(root.classList.contains("haki-document-editor"));
  assert.equal(root.dataset.variant, "page");
  assert.equal(content.getAttribute("contenteditable"), "true");
  assert.equal(content.getAttribute("role"), "textbox");
  assert.equal(root.querySelector('[role="toolbar"]').getAttribute("aria-label"), "Formatting");
  assert.equal(
    editor.getHTML(),
    '<h1>Brief</h1><p>Read this and <a href="https://example.com" rel="noopener noreferrer">that</a>.</p><p><img src="x" alt=""></p>',
  );
  assert.equal(root.querySelector('input[type="hidden"][name="body"]').value, editor.getHTML());
  assert.match(root.querySelector(".haki-document-editor__status").textContent, /^5 words · 24 characters$/);
});

test("DocumentEditor normalizes pasted and loaded HTML to its schema", (t) => {
  const { window, editor } = setup("");
  t.after(() => window.close());

  editor.setHTML(
    '<b style="font-weight:normal" id="docs-internal-guid"><span style="font-weight:700">Bold</span> <span style="font-style:italic">soft</span></b>' +
      '<h5>Deep</h5><div>Loose line</div><ul><li>One</li></ul><table><tr><td>Cell</td></tr></table><p style="text-align:center;color:red">Mid</p>' +
      '<pre><code>let a = 1;<br>b</code></pre><img src="data:image/svg+xml;base64,AAAA"><a href=" java\nscript:alert(1)">bad</a>',
  );
  assert.equal(
    editor.getHTML(),
    "<p><strong>Bold</strong> <em>soft</em></p><h3>Deep</h3><p>Loose line</p><ul><li>One</li></ul><p>Cell</p>" +
      '<p style="text-align: center;">Mid</p><pre>let a = 1;\nb</pre><p>bad</p>',
  );
  assert.equal(editor.getText(), "Bold soft\nDeep\nLoose line\nOne\nCell\nMid\nlet a = 1;\nb\nbad");
});

test("DocumentEditor reports changes and empty documents", (t) => {
  const { window, root, content, editor } = setup("<p>Hello</p>");
  t.after(() => window.close());
  const events = [];
  root.addEventListener("hakiui:change", (event) => events.push(event.detail.value));

  content.querySelector("p").textContent = "Hello world";
  content.dispatchEvent(new window.Event("input", { bubbles: true }));
  content.querySelector("p").innerHTML = "<br>";
  content.dispatchEvent(new window.Event("input", { bubbles: true }));

  assert.deepEqual(events, ["<p>Hello world</p>", ""]);
  assert.ok(content.hasAttribute("data-empty"));
  assert.equal(content.dataset.placeholder, "Start writing…");
  assert.equal(editor.getHTML(), "");
});

test("DocumentEditor preserves literal text and offers only history tools in plain text mode", (t) => {
  const { window, root, content, editor } = setup(
    "&lt;b&gt;literal&lt;/b&gt;",
    'data-plain-text data-name="response" data-tools="undo,redo,bold"',
  );
  t.after(() => window.close());
  const changes = [];
  root.addEventListener("hakiui:change", (event) => changes.push(event.detail.value));

  assert.equal(content.getAttribute("contenteditable"), "plaintext-only");
  assert.equal(content.textContent, "<b>literal</b>");
  assert.deepEqual(Array.from(root.querySelectorAll("[data-tool]"), (tool) => tool.dataset.tool), ["undo", "redo"]);

  const response = "First line\nSecond line <as written>";
  content.textContent = response;
  content.dispatchEvent(new window.Event("input", { bubbles: true }));
  const textNode = content.firstChild;
  editor.update({ value: response });

  assert.deepEqual(changes, [response]);
  assert.equal(content.firstChild, textNode);
  assert.equal(root.querySelector('input[name="response"]').value, response);
});

test("DocumentEditor formats blocks from the toolbar and Markdown shortcuts", (t) => {
  const { window, root, content, caret } = setup("<p>Title</p><p>## Section</p>");
  t.after(() => window.close());

  caret(content.querySelector("p").firstChild, 2);
  const select = root.querySelector('select[data-tool="block"]');
  select.value = "h1";
  select.dispatchEvent(new window.Event("change", { bubbles: true }));
  assert.equal(content.firstElementChild.outerHTML, "<h1>Title</h1>");

  const second = content.children[1];
  second.textContent = "##";
  caret(second.firstChild, 2);
  content.dispatchEvent(new window.KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
  assert.equal(content.children[1].tagName, "H2");
  assert.equal(content.children[1].textContent, "");
});

test("DocumentEditor toolbar is a single tab stop with arrow navigation", (t) => {
  const { window, document, root } = setup("<p>Text</p>", 'data-tools="bold,italic,|,link"');
  t.after(() => window.close());

  const controls = [...root.querySelectorAll(".haki-document-editor__toolbar [data-tool]")];
  assert.deepEqual(controls.map((c) => c.dataset.tool), ["bold", "italic", "link"]);
  assert.equal(root.querySelectorAll(".haki-document-editor__sep").length, 1);
  assert.deepEqual(controls.map((c) => c.tabIndex), [0, -1, -1]);
  assert.equal(controls[0].getAttribute("aria-pressed"), "false");
  assert.match(controls[0].title, /^Bold \((Ctrl\+B|⌘B)\)$/);

  controls[0].focus();
  const key = (k) => document.activeElement.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true }));
  key("ArrowRight");
  assert.equal(document.activeElement, controls[1]);
  key("End");
  assert.equal(document.activeElement, controls[2]);
  key("ArrowRight");
  assert.equal(document.activeElement, controls[0]);
});

test("DocumentEditor inserts links through the link popover", (t) => {
  const { window, root, content, editor, caret } = setup("<p>Docs</p>");
  t.after(() => window.close());

  caret(content.querySelector("p").firstChild, 4);
  root.querySelector('[data-tool="link"]').click();
  const popover = root.querySelector(".haki-document-editor__popover");
  assert.equal(popover.hidden, false);
  popover.querySelector("input").value = "example.com/guide";
  popover.querySelector("input").dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  assert.equal(popover.hidden, true);
  assert.equal(editor.getHTML(), '<p>Docs<a href="https://example.com/guide" rel="noopener noreferrer">https://example.com/guide</a></p>');
});

test("DocumentEditor read-only mode locks the document and hides the toolbar", (t) => {
  const { window, root, content } = setup("<p>Final</p>", 'data-read-only data-variant="plain" data-show-count="false"');
  t.after(() => window.close());

  assert.equal(content.getAttribute("contenteditable"), "false");
  assert.equal(content.getAttribute("aria-readonly"), "true");
  assert.equal(root.querySelector(".haki-document-editor__toolbar").hidden, true);
  assert.equal(root.querySelector(".haki-document-editor__status").hidden, true);
  assert.equal(root.dataset.variant, "plain");
});

test("DocumentEditor keeps preset font sizes and drops the rest", (t) => {
  const { window, editor } = setup("");
  t.after(() => window.close());

  editor.setHTML(
    '<p style="font-size:24px;text-align:center">Big</p>' +
      '<p>Mix <span style="font-size:18px;font-weight:700">bold 18</span> <span style="font-size:13px">odd</span> <span style="font-size:13.5pt">pt</span> <span style="font-size:99px">huge</span></p>',
  );
  assert.equal(
    editor.getHTML(),
    '<p style="text-align: center; font-size: 24px;">Big</p>' +
      '<p>Mix <span style="font-size: 18px;"><strong>bold 18</strong></span> odd <span style="font-size: 18px;">pt</span> huge</p>',
  );
});

test("DocumentEditor font size dropdown sizes the current block and resets it", (t) => {
  const { window, root, content, editor, caret } = setup("<p>Hello</p><p>World</p>");
  t.after(() => window.close());

  const select = root.querySelector('select[data-tool="fontSize"]');
  assert.deepEqual([...select.options].map((o) => o.value).slice(0, 3), ["", "12", "14"]);
  caret(content.children[1].firstChild, 2);
  select.value = "32";
  select.dispatchEvent(new window.Event("change", { bubbles: true }));
  assert.equal(editor.getHTML(), '<p>Hello</p><p style="font-size: 32px;">World</p>');
  caret(content.children[1].firstChild, 1);
  assert.equal(select.value, "32");

  select.value = "";
  select.dispatchEvent(new window.Event("change", { bubbles: true }));
  assert.equal(editor.getHTML(), "<p>Hello</p><p>World</p>");
});

test("DocumentEditor template mode preserves tables, provides the full HakiUI toolbar and optional zoom, and guards Enter and paste", (t) => {
  const markup =
    '<table><thead><tr><th colspan="2">Working Paper</th></tr></thead>' +
    '<tbody><tr><td>Locked</td><td><p id="cell" contenteditable="true"><span style="font-weight:bold">Draft</span> note</p></td></tr></tbody></table>';
  const { window, document, root, editor } = setup(markup, 'data-template data-zoom data-toolbar-label="Edit working paper"');
  t.after(() => window.close());

  assert.equal(root.dataset.mode, "template");
  assert.equal(root.querySelector("table th").getAttribute("colspan"), "2");
  const toolbar = root.querySelector('[role="toolbar"]');
  assert.equal(toolbar.getAttribute("aria-label"), "Edit working paper");
  const tools = [...root.querySelectorAll(".haki-document-editor__tools [data-tool]")];
  assert.deepEqual(
    tools.map((tool) => tool.dataset.tool),
    [
      "undo", "redo", "block", "fontSize",
      "bold", "italic", "underline", "strike", "code", "link",
      "bulletList", "orderedList", "quote", "codeBlock",
      "alignLeft", "alignCenter", "alignRight",
      "image", "divider", "clear", "print",
    ],
  );

  const zoom = root.querySelector('select[aria-label="Document zoom"]');
  assert.equal(zoom.value, "100");
  zoom.value = "125";
  zoom.dispatchEvent(new window.Event("change", { bubbles: true }));
  assert.equal(root.querySelector(".haki-document-editor__template").style.zoom, "1.25");

  const cell = root.querySelector("#cell");
  const boldText = cell.querySelector("span").firstChild;
  const range = document.createRange();
  range.setStart(boldText, 2);
  range.collapse(true);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  document.dispatchEvent(new window.Event("selectionchange"));

  assert.equal(root.querySelector('[data-tool="bold"]').getAttribute("aria-pressed"), "true");
  assert.equal(root.querySelector('[data-tool="italic"]').getAttribute("aria-pressed"), "false");

  const changes = [];
  root.addEventListener("hakiui:change", (event) => changes.push(event.detail.value));

  const sizeSelect = root.querySelector('select[data-tool="fontSize"]');
  sizeSelect.value = "18";
  sizeSelect.dispatchEvent(new window.Event("change", { bubbles: true }));
  assert.equal(cell.style.fontSize, "18px");

  const blockSelect = root.querySelector('select[data-tool="block"]');
  blockSelect.value = "h2";
  blockSelect.dispatchEvent(new window.Event("change", { bubbles: true }));
  assert.equal(cell.dataset.hakiBlock, "h2");

  cell.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
  assert.ok(cell.querySelector("br"));
  assert.ok(changes.length >= 3);

  const paste = new window.Event("paste", { bubbles: true, cancelable: true });
  paste.clipboardData = { getData: (type) => (type === "text/plain" ? "Clean text" : "<h1>Injected</h1>") };
  cell.dispatchEvent(paste);
  assert.equal(paste.defaultPrevented, true);
  assert.ok(cell.textContent.includes("Clean text"));
  assert.equal(cell.querySelector("h1"), null);

  tools[0].focus();
  document.activeElement.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  assert.equal(document.activeElement, tools[1]);
  assert.ok(editor.getHTML().includes("<table>"));
});

test("DocumentEditor template mode hides formatting tools in read-only mode and keeps optional zoom", (t) => {
  const { window, root } = setup('<table><tr><td>Locked view</td></tr></table>', 'data-template data-read-only data-zoom');
  t.after(() => window.close());

  assert.equal(root.hasAttribute("data-readonly"), true);
  assert.equal(root.querySelectorAll(".haki-document-editor__tools [data-tool]").length, 0);
  assert.equal(root.querySelector(".haki-document-editor__toolbar").hidden, false);
  assert.ok(root.querySelector('select[aria-label="Document zoom"]'));
});

test("DocumentEditor template mode hides the whole toolbar when read-only without zoom", (t) => {
  const { window, root } = setup('<table><tr><td>Static view</td></tr></table>', 'data-template data-read-only');
  t.after(() => window.close());

  assert.equal(root.querySelector(".haki-document-editor__toolbar").hidden, true);
});
