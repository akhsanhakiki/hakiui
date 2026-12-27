import React, { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { getRadiusStyle, type Radius } from "../../lib/radius";
import { defaultCurrencies, formatMoneyEdit, formatMoneyInput, moneyInputPattern } from "../../lib/money-input";
import { Dropdown } from "./dropdown";

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Formats an amount with comma grouping and adds a currency selector. */
  variant?: "text" | "money";
  /** Currency codes to display in the money selector. */
  currencies?: readonly string[];
  /** Selected currency code for a controlled selector. */
  currency?: string;
  /** Initial currency code. Defaults to the first option. */
  defaultCurrency?: string;
  /** Called with the selected currency code. */
  onCurrencyChange?: (currency: string) => void;
  /** Form field name for the selected currency. */
  currencyName?: string;
  /** Accessible name of the currency selector. */
  currencyLabel?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
  labelPlacement?: "top" | "left" | "inside" | "border";
  description?: ReactNode;
  startContent?: ReactNode;
  endContent?: ReactNode;
  radius?: Radius;
  /** Applies the invalid visual state without changing native form validation. */
  isInvalid?: boolean;
  /** Replaces the description while invalid. */
  errorMessage?: ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", size = "md", label, labelPlacement = "top", description,
    startContent, endContent, radius, type, id: suppliedId, disabled,
    isInvalid = false, errorMessage, "aria-invalid": ariaInvalid,
    "aria-describedby": describedBy, variant, currencies = defaultCurrencies, currency,
    defaultCurrency, onCurrencyChange, currencyName, currencyLabel = "Currency",
    value, defaultValue, onChange, inputMode, pattern, ...props }, ref) => {
    const generatedId = useId();
    const id = suppliedId ?? generatedId;
    const [showPassword, setShowPassword] = useState(false);
    const [internalCurrency, setInternalCurrency] = useState(defaultCurrency);
    const currencyField = useRef<HTMLInputElement>(null);
    const isMoney = variant === "money";
    const isPassword = !isMoney && type === "password";
    const currencyOptions = currencies.length ? currencies : defaultCurrencies;
    const resolveCurrency = (code: string | undefined) =>
      code && currencyOptions.includes(code) ? code : currencyOptions[0];
    const selectedCurrency = resolveCurrency(currency ?? internalCurrency);
    useEffect(() => {
      const form = currencyField.current?.form;
      if (!form || currency !== undefined) return;
      const reset = (event: Event) => {
        queueMicrotask(() => {
          if (!event.defaultPrevented) setInternalCurrency(defaultCurrency);
        });
      };
      form.addEventListener("reset", reset);
      return () => form.removeEventListener("reset", reset);
    }, [isMoney, props.form, currency, defaultCurrency]);
    const formatValue = (amount: InputProps["value"]) =>
      isMoney && (typeof amount === "string" || typeof amount === "number") ? formatMoneyInput(amount) : amount;
    const invalid = isInvalid || ariaInvalid === true || ariaInvalid === "true";
    const help = invalid && errorMessage != null ? errorMessage : description;
    const helpId = help != null ? `${id}-description` : undefined;
    const inputContainer = (
      <div className="haki-field__control">
        <div className={`haki-input-shell haki-input--${size}${label && labelPlacement === "border" ? " haki-input-shell--border-label" : ""}`} data-invalid={invalid || undefined}
          data-disabled={disabled || undefined} style={radius ? getRadiusStyle(radius) : undefined}>
          {startContent != null && <span className="haki-input__adornment">{startContent}</span>}
          {label && labelPlacement === "border" && <label htmlFor={id} className="haki-label haki-label--border">{label}{props.required && <span className="haki-label__required" aria-hidden>*</span>}</label>}
          {label && labelPlacement === "inside" && <label htmlFor={id} className="haki-label haki-label--inside">{label}{props.required && <span className="haki-label__required" aria-hidden>*</span>}</label>}
          <input {...props} ref={ref} id={id} disabled={disabled}
            type={isMoney ? "text" : isPassword ? (showPassword ? "text" : "password") : type}
            inputMode={inputMode ?? (isMoney ? "decimal" : undefined)}
            pattern={pattern ?? (isMoney ? moneyInputPattern : undefined)}
            value={formatValue(value)} defaultValue={formatValue(defaultValue)}
            onChange={isMoney ? event => {
              formatMoneyEdit(event.currentTarget, event.nativeEvent);
              onChange?.(event);
            } : onChange}
            aria-invalid={invalid ? true : ariaInvalid}
            aria-describedby={[describedBy, helpId].filter(Boolean).join(" ") || undefined}
            className={`haki-input__value ${className}`} />
          {isMoney && (
            <>
              <Dropdown
                className="haki-input__currency" size={size} align="end" aria-label={currencyLabel}
                options={currencyOptions.map(code => ({ label: code, value: code }))}
                value={selectedCurrency} disabled={disabled || props.readOnly}
                onChange={code => {
                  if (currency === undefined) setInternalCurrency(code);
                  onCurrencyChange?.(code);
                }}
              />
              <input ref={currencyField} type="hidden" name={currencyName} form={props.form}
                value={selectedCurrency} disabled={disabled || props.readOnly} />
            </>
          )}
          {isPassword ? (
            <button type="button" disabled={disabled} onClick={() => setShowPassword(v => !v)}
              className="haki-input__toggle haki-focus haki-press" aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}>
              {showPassword ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
            </button>
          ) : endContent != null ? <span className="haki-input__adornment">{endContent}</span> : null}
        </div>
        {help != null && <span id={helpId} className="haki-help" data-invalid={invalid || undefined}>{help}</span>}
      </div>
    );
    return <div className={`haki-field ${labelPlacement === "left" ? "haki-field--left" : ""}`}>
      {label && labelPlacement !== "inside" && labelPlacement !== "border" && <label htmlFor={id} className="haki-label">{label}{props.required && <span className="haki-label__required" aria-hidden>*</span>}</label>}
      {inputContainer}
    </div>;
  },
);
Input.displayName = "Input";
