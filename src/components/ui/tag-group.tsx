import { useState } from "react";
import { Chip } from "./chip";

export interface TagOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface TagGroupProps {
  label?: string;
  options: TagOption[];
  /** Selected values. One entry in single mode. */
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  selectionMode?: "single" | "multiple";
  className?: string;
}

/** A row of selectable tags. Single mode keeps one pressed; multiple toggles each. */
export const TagGroup = ({ label, options, value, defaultValue = [], onChange, selectionMode = "multiple", className = "" }: TagGroupProps) => {
  const [internal, setInternal] = useState(defaultValue);
  const selected = value ?? internal;

  const commit = (next: string[]) => {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const toggle = (optionValue: string) => {
    const on = selected.includes(optionValue);
    if (selectionMode === "single") commit(on ? [] : [optionValue]);
    else commit(on ? selected.filter((item) => item !== optionValue) : [...selected, optionValue]);
  };

  return (
    <div className={`haki-tag-group ${className}`.trim()} role={selectionMode === "single" ? "radiogroup" : "group"} aria-label={label}>
      {label && <span className="haki-label">{label}</span>}
      <div className="haki-tag-group__list">
        {options.map((option) => (
          <Chip key={option.value} selected={selected.includes(option.value)} disabled={option.disabled} onClick={() => toggle(option.value)}>
            {option.label}
          </Chip>
        ))}
      </div>
    </div>
  );
};
