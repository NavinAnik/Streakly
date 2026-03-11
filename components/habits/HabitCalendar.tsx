"use client";

import { useMemo } from "react";
import { startOfDay, subDays, format } from "date-fns";
import { cn } from "@/lib/utils";

interface HabitCalendarProps {
  completedDates: Date[];
  days?: number;
  className?: string;
}

export function HabitCalendar({
  completedDates,
  days = 84,
  className,
}: HabitCalendarProps) {
  const today = startOfDay(new Date());

  const completedSet = useMemo(() => {
    const set = new Set<number>();
    for (const d of completedDates) {
      set.add(startOfDay(new Date(d)).getTime());
    }
    return set;
  }, [completedDates]);

  const cells = useMemo(() => {
    const out: { date: Date; completed: boolean }[] = [];
    for (let i = 0; i < days; i++) {
      const date = subDays(today, days - 1 - i);
      out.push({
        date,
        completed: completedSet.has(date.getTime()),
      });
    }
    return out;
  }, [days, today, completedSet]);

  return (
    <div className={cn("rounded-xl border border-slate-700/50 bg-slate-900/80 p-4", className)}>
      <h3 className="text-sm font-medium text-slate-300 mb-3">Last {days} days</h3>
      <div className="flex gap-1 overflow-x-auto pb-2">
        {cells.map(({ date, completed }) => (
          <div
            key={date.getTime()}
            className={cn(
              "h-4 w-4 min-w-[0.25rem] rounded-sm flex-shrink-0 transition-colors",
              completed ? "bg-emerald-500" : "bg-slate-700/50"
            )}
            title={`${format(date, "MMM d")} ${completed ? "Completed" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
