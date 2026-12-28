import { Children, isValidElement, type CSSProperties, type ReactNode } from "react";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export interface TableProps {
  children: ReactNode;
  radius?: Radius;
  variant?: "default" | "rounded";
  /** `compact` sets 36px rows for work screens with many records. */
  density?: "default" | "compact";
  maxHeight?: number | string;
  className?: string;
  style?: CSSProperties;
}

export const Table = ({
  children,
  radius,
  variant = "default",
  density = "default",
  maxHeight,
  className,
  style,
}: TableProps) => {
  const hasMaxHeight = maxHeight !== undefined;
  const mergedStyle: CSSProperties | undefined =
    radius || hasMaxHeight || style
      ? {
          ...(radius ? getRadiusStyle(radius, "card") : undefined),
          ...(hasMaxHeight
            ? ({
                "--haki-table-max-height":
                  typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
              } as CSSProperties)
            : undefined),
          ...style,
        }
      : undefined;

  return (
    <div
      className={`haki-table w-full${variant === "rounded" ? " haki-table--rounded" : ""}${density === "compact" ? " haki-table--compact" : ""}${hasMaxHeight ? " haki-table--scrollable" : ""}${className ? ` ${className}` : ""}`}
      style={mergedStyle}
    >
      <table className="w-full text-left">{children}</table>
    </div>
  );
};

export interface TableCellProps {
  children?: ReactNode;
  /** Right-aligns numbers and gives every digit the same width. Set it on the column too. */
  numeric?: boolean;
}

export const TableColumn = ({ children, numeric }: TableCellProps) => (
  <th className="font-medium font-sans" data-numeric={numeric || undefined}>{children}</th>
);

export const TableCell = ({ children, numeric }: TableCellProps) => <td data-numeric={numeric || undefined}>{children}</td>;

export const TableRow = ({ children }: { children: ReactNode }) => <tr>{children}</tr>;

const isHeaderRow = (child: ReactNode) => isValidElement(child) && child.type === TableRow;

export const TableHeader = ({ children }: { children: ReactNode }) => {
  const items = Children.toArray(children);
  const alreadyRows = items.length > 0 && items.every(isHeaderRow);
  return (
    <thead className="text-(--text-muted)">
      {alreadyRows ? children : <tr>{children}</tr>}
    </thead>
  );
};

export const TableBody = ({ children }: { children: ReactNode }) => (
  <tbody className="text-(--text)">{children}</tbody>
);
