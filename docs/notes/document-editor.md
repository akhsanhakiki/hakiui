The editor emits sanitized HTML: paragraphs, three heading levels, quotes,
code blocks, lists, links, images, dividers, and bold, italic, underline,
strikethrough, and inline code. Pasted or loaded HTML is reduced to that
schema, so scripts, styles, event handlers, and `javascript:` links never
reach the page. `onChange` receives `""` when the document is empty.

Images default to inline data URLs. Pass `onImageUpload` to store files and
return a URL. Paste, drop, and the toolbar button all use it. The print button
opens the browser print dialog with only the document, where users can save as
PDF.

Font size is a dropdown of preset sizes (12 to 48 px). It sizes the selected
text, or the current paragraph when nothing is selected. Other pasted sizes are
dropped, so pasted documents keep the editor's own type scale.

Pick tools with `tools`. `"|"` draws a separator, and `print` sits at the right
end. Type `#`, `##`, `###`, `>`, `-`, `1.`, or a triple backtick followed by a
space to format a line, or `---` followed by Enter for a divider. The ref (or
`bind:editor` in Svelte) exposes `getHTML`, `getText`, `setHTML`, `focus`,
`run`, and `print`.

```tsx
const [html, setHtml] = useState("<h1>Launch brief</h1><p>Goals for Q3…</p>");

<DocumentEditor value={html} onChange={setHtml} className="h-[640px]" />
<DocumentEditor
  variant="plain"
  name="body"
  tools={["bold", "italic", "link", "|", "bulletList", "orderedList"]}
  placeholder="Write a description"
/>
```

Give the editor a height (e.g. `h-[640px]`) to scroll the page under a sticky
toolbar. Without one, it grows with the document.

For plain HTML, load hakiui.css and hakiui.js and put initial HTML inside a
`data-haki-document-editor` element. Configure it with `data-placeholder`,
`data-tools`, `data-variant="plain"`, `data-read-only`, `data-show-count="false"`,
`data-name`, `data-title`, `data-template`, and `data-zoom="false"`. Edits fire
`hakiui:change` with `detail.value`, and the element's `hakiDocumentEditor`
property is the controller.

Use template mode for fixed-layout documents such as rendered Word (`.docx`)
templates, audit working papers, or table-based forms where tables, merged
cells, headers, and page geometry must stay intact while designated regions
remain directly editable (`contenteditable="true"` or a custom
`editableSelector`):

- **React**: pass `template={{ content, actions, toolbarLabel, editableSelector, zoomLevels }}`.
- **Svelte**: pass `template` (or `template={{ ... }}`) and put the layout in the default slot (and optional extra controls in `slot="actions"`).
- **HTML**: add `data-template` to `[data-haki-document-editor]`.

In template mode, HakiUI provides the full sticky document toolbar (undo, redo,
text style, font size, bold, italic, underline, strikethrough, inline code,
link, lists, quote, code block, alignment, image, divider, clear formatting, and
print by default, customizable via `tools`), active-state synchronization,
keyboard shortcuts, roving-tabindex toolbar navigation, optional zoom selector
(`zoomLevels`), single-paragraph Enter line breaks, and plain-text paste.
Setting `readOnly` hides the formatting tools while keeping optional actions or
zoom.

Use `plainText` in React, Svelte, or `data-plain-text` in HTML when the document
stores strings. The editor preserves line breaks and offers undo and redo.
Its value, change events, and form field carry plain text.
