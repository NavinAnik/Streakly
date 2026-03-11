"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { StreakBadge } from "@/components/habits/StreakBadge";

interface HabitEntry {
  id: string;
  name: string;
  color: string;
  currentStreak: number;
  bestStreak: number;
  completedToday: boolean;
}

interface TodayHabitsProps {
  habits: HabitEntry[];
  onToggle: (habitId: string, completed: boolean) => void;
}

export function TodayHabits({ habits, onToggle }: TodayHabitsProps) {
  if (habits.length === 0) {
    return (
      <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 p-6 text-center text-slate-400">
        No habits yet. Add habits on the Habits page.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 overflow-hidden">
      <div className="p-4 border-b border-slate-700/50">
        <h2 className="text-lg font-semibold text-white">Today&apos;s habits</h2>
        <p className="text-sm text-slate-400">Check off as you complete them</p>
      </div>
      <ul className="divide-y divide-slate-700/50">
        {habits.map((habit) => (
          <li key={habit.id} className="flex items-center gap-4 p-4">
            <button
              type="button"
              onClick={() => onToggle(habit.id, !habit.completedToday)}
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all",
                habit.completedToday
                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-400"
                  : "border-slate-600 bg-slate-800/50 text-slate-500 hover:border-slate-500"
              )}
              style={habit.completedToday ? undefined : { borderColor: habit.color }}
              aria-label={habit.completedToday ? "Mark incomplete" : "Mark complete"}
            >
              {habit.completedToday && <Check className="h-5 w-5" />}
            </button>
            <div
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: habit.color }}
            />
            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  "font-medium text-white",
                  habit.completedToday && "text-slate-400 line-through"
                )}
              >
                {habit.name}
              </p>
              <StreakBadge
                current={habit.currentStreak}
                best={habit.bestStreak}
                className="mt-1"
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
