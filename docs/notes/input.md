- Owns its filled field shell, label, adornments and helper. Use `label` and `description` rather than adding a second field shell.
- Default heights: `sm` 32px, `md` 36px, `lg` 40px. All use 14/20px text, 10px corners and a neutral inset hover/focus ring.
- `isInvalid` or `aria-invalid="true"` applies the error surface. `errorMessage` replaces `description` while invalid. Native `required` and browser validation remain unchanged.
- Labels, descriptions and errors are associated automatically. Supplied `id` and `aria-describedby` values are preserved.
- `type="password"` includes an accessible Show/Hide password button. Disabling the field also disables the toggle.
- `className` still targets the inner input. Use theme tokens and `radius` to customize the shell.
- Svelte provides named `startContent` and `endContent` slots for adornments.
```tsx
<Input label="Email" type="email" required description="Use your work email." />
<Input label="Email" isInvalid errorMessage="Enter a valid email." />
<Input label="Password" type="password" description="At least 8 characters" />
```
There is no `Textarea` component. For multiline text use a native textarea styled with `haki-input` and an explicit height.


### Money

Use `variant="money"` for amounts such as `1,250.50`. The amount uses commas for thousands and a period for decimals. Editing and form submission use the formatted amount string. Remove the commas when storing a decimal string. Currency selection keeps the amount as entered.

```tsx
<Input variant="money" label="Amount" name="amount" defaultValue="1250.50"
  currencies={["USD", "IDR", "EUR"]} defaultCurrency="IDR" currencyName="currency" />
```

In React, use `currency` with `onCurrencyChange` to control the selector. In Svelte, use `bind:currency` and `bind:value` to read and update both fields. The default currency options are USD, IDR, EUR, GBP, JPY, and SGD. The first option is selected by default.

For plain HTML, use a text input with `data-haki-input-money` and Dropdown markup with the `haki-input__currency` class. Add a hidden field with `data-haki-dropdown-input` to submit the selected currency. Load `hakiui.js` for formatting and menu interaction.
