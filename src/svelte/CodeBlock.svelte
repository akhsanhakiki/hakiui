<script lang="ts">
  export let filename = "file.txt";
  export let code = "";
  export let language = "";
  export let added: number | undefined = undefined;
  export let removed: number | undefined = undefined;
  export let className = "";

  $: lines = code.replace(/\n$/, "").split("\n");
</script>

<figure class={`haki-code-block ${className}`.trim()}>
  <figcaption class="haki-code-block__bar">
    <span class="min-w-0 truncate">{filename}</span>
    <span class="haki-code-block__stats">
      {#if language}<span>{language}</span>{/if}
      {#if added != null}<span class="haki-code-block__add">+{added}</span>{/if}
      {#if removed != null}<span class="haki-code-block__del">−{removed}</span>{/if}
    </span>
  </figcaption>
  <pre aria-label={filename}><code
    >{#each lines as line, index (index)}<span class="haki-code-block__line"><span class="haki-code-block__no" aria-hidden="true">{index + 1}</span><span>{line || " "}</span></span>{/each}</code
  ></pre>
</figure>
