import React, { useId, type ReactNode } from "react";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "size"> {
  size?: "sm" | "md" | "lg";
  label?: string;
  description?: ReactNode;
  /** Applies the invalid visual state without changing native form validation. */
  isInvalid?: boolean;
  /** Replaces the description while invalid. */
  errorMessage?: ReactNode;
  radius?: Radius;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = "", size = "md", label, description, isInvalid = false, errorMessage, radius, id: suppliedId, disabled, required, "aria-invalid": ariaInvalid, "aria-describedby": describedBy, rows = 4, ...props }, ref) => {
    const generatedId = useId();
    const id = suppliedId ?? generatedId;
    const invalid = isInvalid || ariaInvalid === true || ariaInvalid === "true";
    const help = invalid && errorMessage != null ? errorMessage : description;
    const helpId = help != null ? `${id}-description` : undefined;
    return (
      <div className="haki-field">
        {label && (
          <label htmlFor={id} className="haki-label">
            {label}
            {required && <span className="haki-label__required" aria-hidden>*</span>}
          </label>
        )}
        <div className="haki-field__control">
          <div
            className={`haki-input-shell haki-textarea haki-input--${size}`}
            data-invalid={invalid || undefined}
            data-disabled={disabled || undefined}
            style={radius ? getRadiusStyle(radius) : undefined}
          >
            <textarea
              {...props}
              ref={ref}
              id={id}
              rows={rows}
              disabled={disabled}
              required={required}
              aria-invalid={invalid ? true : ariaInvalid}
              aria-describedby={[describedBy, helpId].filter(Boolean).join(" ") || undefined}
              className={`haki-input__value ${className}`}
            />
          </div>
          {help != null && (
            <span id={helpId} className="haki-help" data-invalid={invalid || undefined}>
              {help}
            </span>
          )}
        </div>
      </div>
    );
  },
);
Textarea.displayName = "Textarea";
