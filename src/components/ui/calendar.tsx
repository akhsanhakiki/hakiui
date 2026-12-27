import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getRadiusStyle, type Radius } from "../../lib/radius";

export const Calendar = ({ radius }: { radius?: Radius }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [dir, setDir] = useState<"next" | "prev" | null>(null);

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0,
  ).getDate();
  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1,
  ).getDay();

  const prevMonth = () => {
    setDir("prev");
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );
  };
  const nextMonth = () => {
    setDir("next");
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div
      className="haki-calendar w-[280px] select-none p-4"
      style={{
        ...getRadiusStyle(radius, "card"),
        background: "var(--haki-style-surface-bg, var(--surface))",
        border: "var(--haki-style-surface-border, 1px solid var(--border))",
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={prevMonth}
          aria-label="Previous month"
          className="haki-focus haki-press rounded-md p-1 text-(--text) transition-[background-color,transform] duration-(--haki-duration-fast) hover:bg-(--hover)"
        >
          <ChevronLeft size={16} />
        </button>
        <span key={`${currentDate.getFullYear()}-${currentDate.getMonth()}`} aria-live="polite" className={`text-sm font-medium text-(--text) ${dir ? "haki-fade" : ""}`}>
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          aria-label="Next month"
          className="haki-focus haki-press rounded-md p-1 text-(--text) transition-[background-color,transform] duration-(--haki-duration-fast) hover:bg-(--hover)"
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {days.map((d) => (
          <div key={d} className="text-xs font-medium text-(--text-muted)">
            {d}
          </div>
        ))}
      </div>
      <div
        key={`${currentDate.getFullYear()}-${currentDate.getMonth()}`}
        className={`grid grid-cols-7 gap-1 text-center ${dir === "next" ? "haki-page-next" : dir === "prev" ? "haki-page-prev" : ""}`}
      >
        {[...Array(firstDayOfMonth)].map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {[...Array(daysInMonth)].map((_, i) => {
          const date = i + 1;
          const isSelected =
            selectedDate?.getDate() === date &&
            selectedDate?.getMonth() === currentDate.getMonth() &&
            selectedDate?.getFullYear() === currentDate.getFullYear();
          return (
            <button
              type="button"
              key={date}
              onClick={() =>
                setSelectedDate(
                  new Date(
                    currentDate.getFullYear(),
                    currentDate.getMonth(),
                    date,
                  ),
                )
              }
              className={`haki-focus haki-press mx-auto flex h-8 w-8 items-center justify-center text-sm transition-[background-color,color,transform] duration-(--haki-duration-fast) ease-(--haki-ease-standard) ${isSelected ? "font-medium text-(--ui-on-primary,#fff)" : "text-(--text) hover:bg-(--hover)"}`}
              style={{
                ...getRadiusStyle(radius),
                ...(isSelected ? { background: "var(--ui-primary-bg)" } : {}),
              }}
            >
              {date}
            </button>
          );
        })}
      </div>
    </div>
  );
};
