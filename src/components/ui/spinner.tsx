
export interface SpinnerProps {
  size?: "sm" | "md" | "lg";
  /** "primary" uses the brand color; "current" inherits text color. */
  color?: "primary" | "current";
  label?: string;
  className?: string;
  /** Morphs the spinner into a drawn check (success state). */
  done?: boolean;
}

const SIZES = { sm: 16, md: 22, lg: 30 } as const;

export const Spinner = ({
  size = "md",
  color = "primary",
  label = "Loading",
  className = "",
  done = false,
}: SpinnerProps) => {
  const px = SIZES[size];
  const stroke = color === "primary" ? "var(--ui-primary)" : "currentColor";

  return (
    <span
      role="status"
      aria-label={done ? "Done" : label}
      className={`haki-swap ${className}`}
    >
      <svg
        data-active={!done}
        className="haki-orbit haki-spin"
        width={px}
        height={px}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke={stroke}
          strokeOpacity="0.25"
          strokeWidth="2"
        />
        <path
          d="M22 12a10 10 0 0 0-10-10"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <svg data-active={done} className="haki-draw" data-state={done ? "on" : "off"} width={px} height={px} viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
};
