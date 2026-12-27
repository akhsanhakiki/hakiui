Components that extend a native element (Button, Input, …) also accept that element's normal attributes and event handlers. Props below are the HakiUI-specific ones.

Conventions: every `size` is `"sm" | "md" | "lg"` unless stated; default
`"md"`. `className` on components that extend native elements lands on the
INNER native element, not the wrapper — do not use it to add borders,
backgrounds or focus rings; the component already draws those.
