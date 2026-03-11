"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { StreakBadge } from "./StreakBadge";

interface HabitCardProps {
  id: string;
  name: string;
  icon?: string;
  color: string;
  currentStreak: number;
  bestStreak: number;
  completedToday?: boolean;
  onToggle: (habitId: string, completed: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function HabitCard({
  id,
  name,
  color,
  currentStreak,
  bestStreak,
  completedToday,
  onToggle,
  onEdit,
  onDelete,
}: HabitCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-700/50 bg-slate-900/80 p-4 flex items-center gap-4 transition-colors",
        completedToday && "ring-1 ring-emerald-500/50 bg-emerald-950/20"
      )}
    >
      <button
        type="button"
        onClick={() => onToggle(id, !completedToday)}
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 active:scale-95",
          completedToday
            ? "border-emerald-500 bg-emerald-500/20 text-emerald-400 scale-100"
            : "border-slate-600 bg-slate-800/50 text-slate-500 hover:border-slate-500"
        )}
        style={{ borderColor: completedToday ? undefined : color }}
        aria-label={completedToday ? "Mark incomplete" : "Mark complete"}
      >
        {completedToday ? <Check className="h-5 w-5" /> : null}
      </button>
      <div
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-white truncate">{name}</p>
        <StreakBadge current={currentStreak} best={bestStreak} />
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onEdit}
          className="rounded-lg px-2 py-1.5 text-sm text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="rounded-lg px-2 py-1.5 text-sm text-slate-400 hover:bg-red-500/20 hover:text-red-400"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
