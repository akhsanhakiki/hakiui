import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  attachTemplateDocumentEditor,
  DOCUMENT_EDITOR_TEMPLATE_TOOLS,
  DOCUMENT_EDITOR_TOOLS,
  DOCUMENT_EDITOR_ZOOM_LEVELS,
  mountDocumentEditor,
  readFileAsDataUrl,
  type DocumentEditorController,
  type DocumentEditorTemplateOptions,
  type DocumentEditorTool,
  type DocumentEditorVariant,
} from "../../lib/document-editor";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export {
  DOCUMENT_EDITOR_TEMPLATE_TOOLS,
  DOCUMENT_EDITOR_TOOLS,
  DOCUMENT_EDITOR_ZOOM_LEVELS,
  type DocumentEditorController,
  type DocumentEditorTemplateOptions,
  type DocumentEditorTool,
  type DocumentEditorVariant,
};

export interface DocumentEditorTemplate extends Omit<DocumentEditorTemplateOptions, "tools" | "readOnly" | "documentTitle"> {
  /** Fixed-layout document markup or rendered pages (for example, a Word template or structured form). */
  content: ReactNode;
  /** Optional extra toolbar controls placed after the formatting tools. */
  actions?: ReactNode;
}

export interface DocumentEditorProps {
  /** Controlled HTML or plain text. Pair with `onChange`. */
  value?: string;
  /** Initial HTML or plain text when uncontrolled. */
  defaultValue?: string;
  /** Called with sanitized HTML or plain text after each edit. */
  onChange?: (html: string) => void;
  /** Edits text with undo and redo. Values and changes are plain text. */
  plainText?: boolean;
  placeholder?: string;
  /** Toolbar layout; `"|"` draws a separator. Defaults to every essential tool (or inline formatting tools in `template` mode). */
  tools?: readonly DocumentEditorTool[];
  /** `page` sets a paper sheet on a soft canvas; `plain` is a bordered field for forms. */
  variant?: DocumentEditorVariant;
  /** Hides the formatting toolbar and locks editing. */
  readOnly?: boolean;
  /** Word and character count under the document. */
  showCount?: boolean;
  /** Accessible name for the editing surface. */
  label?: string;
  /** Adds a hidden input carrying the HTML, for native form posts. */
  name?: string;
  /** Title of the printed or PDF-saved document. */
  documentTitle?: string;
  /** Store an inserted, pasted or dropped image and return its URL. Defaults to an inline data URL. */
  onImageUpload?: (file: File) => Promise<string> | string;
  autoFocus?: boolean;
  /** Minimum height of the writing area, e.g. 320 or "60vh". */
  minHeight?: number | string;
  /** Renders a fixed-layout template (such as a Word document or structured form) with HakiUI's formatting toolbar, zoom, and editable-region support. */
  template?: DocumentEditorTemplate;
  radius?: Radius;
  className?: string;
  style?: CSSProperties;
}

/**
 * A lightweight rich-text document editor: a sticky toolbar, a paper page and
 * a live word count. Output is sanitized HTML. Pass `template` to edit fixed-layout
 * documents (like rendered Word forms or table-based working papers) while keeping
 * their exact page structure. The ref exposes the editor controller (`getHTML`,
 * `getText`, `setHTML`, `focus`, `run`, `print`).
 */
export const DocumentEditor = forwardRef<DocumentEditorController | null, DocumentEditorProps>(function DocumentEditor(
  {
    value,
    defaultValue,
    onChange,
    plainText = false,
    placeholder = "Start writing…",
    tools,
    variant = "page",
    readOnly = false,
    showCount = true,
    label = "Document",
    name,
    documentTitle,
    onImageUpload,
    autoFocus = false,
    minHeight,
    template,
    radius,
    className = "",
    style,
  },
  ref,
) {
  const templateMode = template !== undefined;
  const zoomLevels =
    template?.zoomLevels === true
      ? DOCUMENT_EDITOR_ZOOM_LEVELS
      : Array.isArray(template?.zoomLevels)
        ? template.zoomLevels
        : false;
  const [zoom, setZoom] = useState(template?.defaultZoom ?? 100);
  const host = useRef<HTMLDivElement>(null);
  const templateRoot = useRef<HTMLElement>(null);
  const templateToolbar = useRef<HTMLDivElement>(null);
  const templateToolsHost = useRef<HTMLDivElement>(null);
  const templateContent = useRef<HTMLDivElement>(null);
  const editor = useRef<DocumentEditorController | null>(null);
  const callbacks = useRef({ onChange, onImageUpload });
  callbacks.current = { onChange, onImageUpload };

  // A stable handle that always reaches the live instance, including across StrictMode remounts.
  useImperativeHandle(
    ref,
    (): DocumentEditorController => ({
      getHTML: () => editor.current?.getHTML() ?? "",
      setHTML: (html) => editor.current?.setHTML(html),
      getText: () => editor.current?.getText() ?? "",
      focus: () => editor.current?.focus(),
      run: (tool, value) => editor.current?.run(tool, value),
      print: () => editor.current?.print(),
      update: (options) => editor.current?.update(options),
      destroy: () => editor.current?.destroy(),
    }),
    [],
  );

  useLayoutEffect(() => {
    if (templateMode) {
      if (!templateRoot.current || !templateToolbar.current || !templateToolsHost.current || !templateContent.current) return;
      const instance = attachTemplateDocumentEditor(
        {
          root: templateRoot.current,
          toolbar: templateToolbar.current,
          toolsHost: templateToolsHost.current,
          content: templateContent.current,
        },
        {
          tools,
          readOnly,
          toolbarLabel: template?.toolbarLabel,
          editableSelector: template?.editableSelector,
          singleParagraphEnter: template?.singleParagraphEnter,
          plainTextPaste: template?.plainTextPaste,
          documentTitle,
          onImageUpload: (file) => (callbacks.current.onImageUpload ?? readFileAsDataUrl)(file),
        },
      );
      editor.current = instance;
      return () => {
        instance.destroy();
        editor.current = null;
      };
    }
    if (!host.current) return;
    const instance = mountDocumentEditor(host.current, {
      value: value ?? defaultValue ?? "",
      plainText,
      placeholder,
      tools,
      variant,
      readOnly,
      showCount,
      label,
      name,
      documentTitle,
      autoFocus,
      onChange: (html) => callbacks.current.onChange?.(html),
      onImageUpload: (file) => (callbacks.current.onImageUpload ?? readFileAsDataUrl)(file),
    });
    editor.current = instance;
    return () => {
      instance.destroy();
      editor.current = null;
    };
    // Mount once per mode; later prop changes flow through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateMode, plainText]);

  const templateToolbarLabel = template?.toolbarLabel;
  const templateEditableSelector = template?.editableSelector;
  const templateSingleParagraphEnter = template?.singleParagraphEnter;
  const templatePlainTextPaste = template?.plainTextPaste;

  useLayoutEffect(() => {
    if (templateMode) {
      editor.current?.update({
        tools,
        readOnly,
        toolbarLabel: templateToolbarLabel,
        editableSelector: templateEditableSelector,
        singleParagraphEnter: templateSingleParagraphEnter,
        plainTextPaste: templatePlainTextPaste,
        documentTitle,
      });
      return;
    }
    editor.current?.update({ value, placeholder, tools, variant, readOnly, showCount, label, name, documentTitle });
  }, [
    templateMode,
    value,
    placeholder,
    tools?.join(","),
    variant,
    readOnly,
    showCount,
    label,
    name,
    documentTitle,
    templateToolbarLabel,
    templateEditableSelector,
    templateSingleParagraphEnter,
    templatePlainTextPaste,
  ]);

  const height = typeof minHeight === "number" ? `${minHeight}px` : minHeight;
  const rootClass = `haki-document-editor ${className}`.trim();
  const rootStyle = {
    ...getRadiusStyle(radius, "card"),
    ...(height ? ({ "--haki-document-editor-min-height": height } as CSSProperties) : null),
    ...style,
  };

  if (template) {
    const resolvedTools = readOnly ? [] : (tools ?? DOCUMENT_EDITOR_TOOLS);
    const showTools = resolvedTools.length > 0;
    const hideToolbar = !showTools && !template.actions && zoomLevels === false;
    return (
      <section
        ref={templateRoot}
        className={rootClass}
        style={rootStyle}
        data-variant={variant}
        data-mode="template"
        data-readonly={readOnly ? "" : undefined}
        aria-label={label}
      >
        <div
          ref={templateToolbar}
          className="haki-document-editor__toolbar"
          role="toolbar"
          aria-label={template.toolbarLabel ?? (readOnly ? "Document controls" : "Formatting")}
          hidden={hideToolbar}
        >
          <div ref={templateToolsHost} className="haki-document-editor__tools" hidden={!showTools} />
          {template.actions ? <div className="haki-document-editor__actions">{template.actions}</div> : null}
          {zoomLevels ? (
            <>
              <span className="haki-document-editor__spacer" />
              <label className="haki-document-editor__block haki-document-editor__zoom">
                <select
                  aria-label="Document zoom"
                  value={zoom}
                  onChange={(event) => setZoom(Number(event.target.value))}
                >
                  {zoomLevels.map((level) => (
                    <option key={level} value={level}>{level}%</option>
                  ))}
                </select>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </label>
            </>
          ) : null}
        </div>
        <div className="haki-document-editor__canvas" tabIndex={0}>
          <div ref={templateContent} className="haki-document-editor__template" style={{ zoom: zoom / 100 }}>
            {template.content}
          </div>
        </div>
      </section>
    );
  }

  return <div ref={host} className={rootClass} style={rootStyle} />;
});
