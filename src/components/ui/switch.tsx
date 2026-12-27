const Sun = () => (
  <svg className="haki-switch__icon haki-switch__sun" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const Moon = () => (
  <svg className="haki-switch__icon haki-switch__moon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Switch = ({
  checked,
  onChange,
  size = "md",
  variant = "default",
  "aria-label": ariaLabel,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  size?: "sm" | "md" | "lg";
  /** `appearance` puts a sun and moon in the thumb for a light/dark control. */
  variant?: "default" | "appearance";
  "aria-label"?: string;
}) => (
  <label className={`haki-switch haki-switch--${size}${variant === "appearance" ? " haki-switch--appearance" : ""}`}>
    <input type="checkbox" role="switch" aria-label={ariaLabel} checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span className="haki-switch__track">
      <span className="haki-switch__thumb">
        {variant === "appearance" && (
          <>
            <Sun />
            <Moon />
          </>
        )}
      </span>
    </span>
  </label>
);
