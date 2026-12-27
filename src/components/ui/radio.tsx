import { type ReactNode } from "react";

export const Radio = ({ checked, onChange, children }: {
  checked: boolean; onChange: () => void; children?: ReactNode;
}) => (
  <label className="haki-radio">
    <input type="radio" checked={checked} onChange={onChange} />
    <span className="haki-radio__dot" aria-hidden />
    {children && <span>{children}</span>}
  </label>
);
