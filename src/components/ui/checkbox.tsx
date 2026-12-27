import { type ReactNode } from "react";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export const Checkbox = ({ checked, onChange, children, radius }: {
  checked: boolean; onChange: (val: boolean) => void; children?: ReactNode; radius?: Radius;
}) => (
  <label className="haki-checkbox">
    <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
    <span className="haki-checkbox__box" style={radius ? getRadiusStyle(radius) : undefined} aria-hidden />
    {children && <span>{children}</span>}
  </label>
);
