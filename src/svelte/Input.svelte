<script lang="ts">
  import { onMount } from "svelte";
  import Dropdown from "./Dropdown.svelte";
  import { defaultCurrencies, formatMoneyEdit, formatMoneyInput, moneyInputPattern } from "../lib/money-input";

  export let variant: "text" | "money" = "text";
  export let currencies: readonly string[] = defaultCurrencies;
  export let currency: string | undefined = undefined;
  export let defaultCurrency: string | undefined = undefined;
  export let onCurrencyChange: ((currency: string) => void) | undefined = undefined;
  export let currencyName: string | undefined = undefined;
  export let currencyLabel = "Currency";
  export let value = "";
  export let size: "sm" | "md" | "lg" = "md";
  export let className = "";
  export let type = "text";
  export let label = "";
  export let labelPlacement: "top" | "left" | "inside" | "border" = "top";
  export let description = "";
  export let isInvalid = false;
  export let errorMessage = "";
  export let disabled = false;
  export let required = false;
  export let id: string | undefined = undefined;
  export let radius: "none" | "sm" | "md" | "lg" | "full" | undefined = undefined;
  let generatedId: string | undefined;
  let showPassword = false;
  onMount(() => { generatedId = `haki-input-${crypto.randomUUID()}`; });
  $: currencyOptions = currencies.length ? currencies : defaultCurrencies;
  $: requestedCurrency = currency ?? defaultCurrency;
  $: currencyValue = requestedCurrency && currencyOptions.includes(requestedCurrency)
    ? requestedCurrency : currencyOptions[0];
  $: inputId = id ?? generatedId;
  $: invalid = isInvalid || $$restProps["aria-invalid"] === true || $$restProps["aria-invalid"] === "true";
  $: help = invalid && errorMessage ? errorMessage : description;
  $: helpId = help && inputId ? `${inputId}-description` : undefined;
  $: describedBy = [$$restProps["aria-describedby"], helpId].filter(Boolean).join(" ") || undefined;
  $: radiusStyle = radius === undefined ? undefined : `border-radius:${radius === "none" ? "0" : radius === "full" ? "9999px" : radius === "sm" ? "calc(var(--ui-radius) * .5)" : radius === "lg" ? "calc(var(--ui-radius) * 1.5)" : "var(--ui-radius)"}`;
  // Svelte 4 allows a dynamic type through spread attributes on a bound input.
  $: textInputAttributes = { ...$$restProps, type: type === "password" && showPassword ? "text" : type };
</script>

<div class={`haki-field ${labelPlacement === "left" ? "haki-field--left" : ""}`}>
  {#if label && labelPlacement !== "inside" && labelPlacement !== "border"}<label class="haki-label" for={inputId}>{label}{#if required}<span class="haki-label__required" aria-hidden="true">*</span>{/if}</label>{/if}
  <div class="haki-field__control">
    <div class={`haki-input-shell haki-input--${size} ${label && labelPlacement === "border" ? "haki-input-shell--border-label" : ""}`} style={radiusStyle} data-invalid={invalid || undefined} data-disabled={disabled || undefined}>
      {#if label && labelPlacement === "border"}<label class="haki-label haki-label--border" for={inputId}>{label}{#if required}<span class="haki-label__required" aria-hidden="true">*</span>{/if}</label>{/if}
      {#if $$slots.startContent}<span class="haki-input__adornment"><slot name="startContent" /></span>{/if}
      {#if label && labelPlacement === "inside"}<label class="haki-label haki-label--inside" for={inputId}>{label}{#if required}<span class="haki-label__required" aria-hidden="true">*</span>{/if}</label>{/if}
      {#if variant === "money"}
        <input {...$$restProps} value={formatMoneyInput(value)} type="text" id={inputId} {disabled} {required}
          inputmode={$$restProps.inputmode ?? "decimal"} pattern={$$restProps.pattern ?? moneyInputPattern}
          aria-invalid={invalid ? true : $$restProps["aria-invalid"]} aria-describedby={describedBy}
          class={`haki-input__value ${className}`}
          on:input={event => (value = formatMoneyEdit(event.currentTarget, event))}
          on:input on:change on:focus on:blur on:keydown on:invalid />
        <Dropdown className="haki-input__currency" aria-label={currencyLabel}
          {size} options={currencyOptions.map(code => ({ label: code, value: code }))} value={currencyValue}
          disabled={disabled || $$restProps.readonly}
          onChange={code => {
            currency = code;
            onCurrencyChange?.(code);
          }} />
        <input type="hidden" name={currencyName} form={$$restProps.form} value={currencyValue}
          disabled={disabled || $$restProps.readonly} />
      {:else}
        <input {...textInputAttributes} bind:value id={inputId} {disabled} {required}
          aria-invalid={invalid ? true : $$restProps["aria-invalid"]} aria-describedby={describedBy}
          class={`haki-input__value ${className}`} on:input on:change on:focus on:blur on:keydown on:invalid />
      {/if}
      {#if variant !== "money" && type === "password"}
        <button type="button" class="haki-input__toggle haki-focus haki-press" {disabled} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} on:click|preventDefault={() => (showPassword = !showPassword)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />{#if showPassword}<path d="m3 3 18 18" />{/if}</svg>
        </button>
      {:else if $$slots.endContent}<span class="haki-input__adornment"><slot name="endContent" /></span>{/if}
    </div>
    {#if help}<span id={helpId} class="haki-help" data-invalid={invalid || undefined}>{help}</span>{/if}
  </div>
</div>
