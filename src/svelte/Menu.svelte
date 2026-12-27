<script lang="ts">
  import Base from "./_Base.svelte";
  export let className = "";
  export let as = "div";
  /** Where the menu opens: bottom, above, left, or right. */
  export let placement: "bottom" | "above" | "left" | "right" | "bottom-start" | "bottom-end" | "top-start" | "top-end" | undefined = undefined;
  $: menuClass = [placement ? `haki-menu--${placement}` : "", className].filter(Boolean).join(" ");
</script>

<Base component="menu" {as} className={menuClass} {...$$restProps}><slot /></Base>
