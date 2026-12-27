<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import {
    attachTemplateDocumentEditor,
    DOCUMENT_EDITOR_TEMPLATE_TOOLS,
    DOCUMENT_EDITOR_ZOOM_LEVELS,
    mountDocumentEditor,
    readFileAsDataUrl,
    type DocumentEditorController,
    type DocumentEditorTemplateOptions,
    type DocumentEditorTool,
    type DocumentEditorVariant,
  } from "../lib/document-editor";

  /** HTML or plain text of the document. Supports `bind:value`. */
  export let value: string | undefined = undefined;
  export let defaultValue: string | undefined = undefined;
  export let onChange: ((html: string) => void) | undefined = undefined;
  export let plainText = false;
  export let placeholder = "Start writing…";
  export let tools: readonly DocumentEditorTool[] | undefined = undefined;
  export let variant: DocumentEditorVariant = "page";
  export let readOnly = false;
  export let showCount = true;
  export let label = "Document";
  export let name: string | undefined = undefined;
  export let documentTitle: string | undefined = undefined;
  export let onImageUpload: ((file: File) => Promise<string> | string) | undefined = undefined;
  export let autoFocus = false;
  export let minHeight: number | string | undefined = undefined;
  /** Render the default slot as a fixed-layout template document with HakiUI's toolbar and zoom. */
  export let template: boolean | DocumentEditorTemplateOptions = false;
  export let className = "";
  /** The editor controller (`getHTML`, `getText`, `setHTML`, `focus`, `run`, `print`). Supports `bind:editor`. */
  export let editor: DocumentEditorController | undefined = undefined;

  let host: HTMLDivElement;
  let templateRoot: HTMLElement;
  let templateToolbar: HTMLDivElement;
  let templateToolsHost: HTMLDivElement;
  let templateContent: HTMLDivElement;

  $: templateOptions = typeof template === "object" && template !== null ? template : undefined;
  $: zoomLevels =
    templateOptions?.zoomLevels === true
      ? DOCUMENT_EDITOR_ZOOM_LEVELS
      : Array.isArray(templateOptions?.zoomLevels)
        ? templateOptions.zoomLevels
        : false;
  let zoom = typeof template === "object" && template !== null && template.defaultZoom ? template.defaultZoom : 100;

  onMount(() => {
    if (template) {
      editor = attachTemplateDocumentEditor(
        {
          root: templateRoot,
          toolbar: templateToolbar,
          toolsHost: templateToolsHost,
          content: templateContent,
        },
        {
          tools,
          readOnly,
          toolbarLabel: templateOptions?.toolbarLabel,
          editableSelector: templateOptions?.editableSelector,
          singleParagraphEnter: templateOptions?.singleParagraphEnter,
          plainTextPaste: templateOptions?.plainTextPaste,
          documentTitle,
          onImageUpload: (file) => (onImageUpload ?? readFileAsDataUrl)(file),
        },
      );
      return;
    }
    editor = mountDocumentEditor(host, {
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
      onChange(html) {
        value = html;
        onChange?.(html);
      },
      onImageUpload: (file) => (onImageUpload ?? readFileAsDataUrl)(file),
    });
  });

  onDestroy(() => editor?.destroy());

  $: if (template) {
    editor?.update({
      tools,
      readOnly,
      toolbarLabel: templateOptions?.toolbarLabel,
      editableSelector: templateOptions?.editableSelector,
      singleParagraphEnter: templateOptions?.singleParagraphEnter,
      plainTextPaste: templateOptions?.plainTextPaste,
      documentTitle,
    });
  } else {
    editor?.update({ value, placeholder, tools, variant, readOnly, showCount, label, name, documentTitle });
  }
  $: height = typeof minHeight === "number" ? `${minHeight}px` : minHeight;
  $: resolvedTemplateTools = readOnly ? [] : (tools ?? DOCUMENT_EDITOR_TEMPLATE_TOOLS);
  $: showTemplateTools = resolvedTemplateTools.length > 0;
</script>

{#if template}
  <section
    bind:this={templateRoot}
    class={`haki-document-editor ${className}`.trim()}
    style:--haki-document-editor-min-height={height}
    data-variant={variant}
    data-mode="template"
    data-readonly={readOnly ? "" : undefined}
    aria-label={label}
    {...$$restProps}
  >
    <div
      bind:this={templateToolbar}
      class="haki-document-editor__toolbar"
      role="toolbar"
      aria-label={templateOptions?.toolbarLabel ?? (readOnly ? "Document controls" : "Formatting")}
      hidden={!showTemplateTools && !$$slots.actions && zoomLevels === false}
    >
      <div bind:this={templateToolsHost} class="haki-document-editor__tools" hidden={!showTemplateTools}></div>
      {#if $$slots.actions}
        <div class="haki-document-editor__actions"><slot name="actions" /></div>
      {/if}
      {#if zoomLevels}
        <span class="haki-document-editor__spacer"></span>
        <label class="haki-document-editor__block haki-document-editor__zoom">
          <select aria-label="Document zoom" bind:value={zoom}>
            {#each zoomLevels as level}
              <option value={level}>{level}%</option>
            {/each}
          </select>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </label>
      {/if}
    </div>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="haki-document-editor__canvas" tabindex="0">
      <div bind:this={templateContent} class="haki-document-editor__template" style:zoom={zoom / 100}>
        <slot />
      </div>
    </div>
  </section>
{:else}
  <div
    bind:this={host}
    class={`haki-document-editor ${className}`.trim()}
    style:--haki-document-editor-min-height={height}
    {...$$restProps}
  ></div>
{/if}
