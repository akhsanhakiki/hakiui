import React, { useState } from "react";
import { Search, X } from "lucide-react";
import { Input, type InputProps } from "./input";

export interface SearchFieldProps extends Omit<InputProps,
  "type" | "startContent" | "endContent" | "variant" | "currencies" | "currency" |
  "defaultCurrency" | "onCurrencyChange" | "currencyName" | "currencyLabel"
> {
  /** Called after the field is cleared. */
  onClear?: () => void;
  /** Content shown at the end when the search is empty. */
  endContent?: React.ReactNode;
}

export const SearchField = React.forwardRef<HTMLInputElement, SearchFieldProps>(
  ({ value, defaultValue, onChange, onClear, endContent, disabled, className = "", ...props }, ref) => {
    const [internal, setInternal] = useState(defaultValue ?? "");
    const current = value !== undefined ? String(value) : String(internal);
    const clear = () => {
      if (value === undefined) setInternal("");
      onChange?.({ target: { value: "" }, currentTarget: { value: "" } } as React.ChangeEvent<HTMLInputElement>);
      onClear?.();
    };
    return (
      <div className="haki-search-field" data-haki-search="">
        <Input
          {...props}
          ref={ref}
          className={className}
          type="search"
          disabled={disabled}
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          onChange={(event) => {
            if (value === undefined) setInternal(event.target.value);
            onChange?.(event);
          }}
          startContent={<Search aria-hidden />}
          endContent={
            current ? (
              <button type="button" data-haki-search-clear="" className="haki-input__toggle haki-focus haki-press" aria-label="Clear search" disabled={disabled} onClick={clear}>
                <X size={16} aria-hidden />
              </button>
            ) : endContent
          }
        />
      </div>
    );
  },
);
SearchField.displayName = "SearchField";
