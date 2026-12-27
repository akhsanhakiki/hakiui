<script lang="ts">export let size: "sm" | "md" | "lg" = "md"; export let label = "Loading"; export let done = false; export let className = "";</script>
<span class={`haki-spinner ${size === "md" ? "" : `haki-spinner--${size}`} ${done ? "haki-spinner--done" : ""} ${className}`.trim()} role="status" aria-label={done ? "Done" : label} {...$$restProps}></span>
