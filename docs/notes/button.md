- `primary` solid brand fill; label colour is `var(--ui-on-primary)` (auto near-black or white for contrast). `secondary` 12% brand tint, brand
  text. `outline` hairline border, text colour. `ghost` no border, hover fill.
- Heights: sm 32px, md 36px, lg 40px. Has press-bounce animation built in.
- There is NO `destructive`, `link`, `icon`, `default` variant and NO
  `asChild`, `isLoading`, `leftIcon` prop. For an icon button:
  `<Button variant="ghost" size="sm" aria-label="Close"><X size={16} /></Button>`.
- Loading: `<Button disabled><Spinner size="sm" color="current" /> Saving…</Button>`.
- Destructive action: keep `variant="primary"` or `outline`; do not invent red.
```tsx
<Button variant="primary">Continue</Button>
<Button variant="outline" size="sm">Cancel</Button>
<Button variant="ghost" onClick={…}><Plus size={16} /> Add</Button>
```

`variant="primary"` (the default) is the solid brand color.
`variant="gradient"` blends the theme's primary and gradient colors from top to
bottom. Set `gradientFrom`, `gradientTo`, and `gradientDirection` (degrees, or
any CSS direction such as `"to right"`) to change it. Unset values fall back
to the theme.

```tsx
<Button variant="gradient">Get started</Button>
<Button variant="gradient" gradientFrom="#7C3AED" gradientTo="#EC4899" gradientDirection={135}>
  Upgrade
</Button>
```

Every gradient button reads `--haki-btn-gradient-from`, `--haki-btn-gradient-to`,
and `--haki-btn-gradient-angle`. Set them on `:root` (or any wrapper) to retheme
all gradient buttons at once, or on one element in plain HTML:

```html
<button class="haki-btn haki-btn--gradient"
  style="--haki-btn-gradient-from:#7C3AED; --haki-btn-gradient-to:#EC4899; --haki-btn-gradient-angle:135deg">
  Upgrade
</button>
```

The label stays white. With light gradient colors, set a darker `color` for contrast.
