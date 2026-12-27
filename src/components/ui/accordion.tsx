import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export const Accordion = ({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div className={`haki-disclosures flex flex-col gap-2 w-full ${className}`}>{children}</div>
);

export const AccordionItem = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const id = useId();
  return (
    <div
      className="haki-disclosure-item overflow-hidden"
      style={{ borderBottom: "1px solid var(--border)" }}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={id}
        className="haki-disclosure-trigger haki-focus flex w-full items-center justify-between py-4 text-left transition-colors duration-(--haki-duration-fast)"
      >
        <span className="font-medium text-(--text)">{title}</span>
        <ChevronDown
          size={18}
          className={`text-(--text-muted) transition-transform duration-(--haki-duration-base) ease-(--haki-ease-out) ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <div id={id} role="region" className="haki-collapse" data-state={isOpen ? "open" : "closed"} inert={!isOpen || undefined}>
        <div>
          <div className="pb-4 text-sm text-(--text-muted)">{children}</div>
        </div>
      </div>
    </div>
  );
};
