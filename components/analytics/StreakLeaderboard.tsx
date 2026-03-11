import { Flame } from "lucide-react";

interface HabitStreak {
  id: string;
  name: string;
  currentStreak: number;
  bestStreak: number;
}

interface StreakLeaderboardProps {
  habits: HabitStreak[];
}

export function StreakLeaderboard({ habits }: StreakLeaderboardProps) {
  const sorted = [...habits].sort((a, b) => b.bestStreak - a.bestStreak);

  if (sorted.length === 0) {
    return (
      <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 p-6 text-center text-slate-400">
        No habits yet. Add habits to see streaks.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 overflow-hidden">
      <div className="p-4 border-b border-slate-700/50">
        <h3 className="font-semibold text-white">Best streaks</h3>
        <p className="text-sm text-slate-400">Ranked by longest streak</p>
      </div>
      <ul className="divide-y divide-slate-700/50">
        {sorted.map((habit, i) => (
          <li
            key={habit.id}
            className="flex items-center gap-4 p-4 hover:bg-slate-800/50"
          >
            <span className="text-lg font-bold text-slate-500 w-6">
              {i + 1}
            </span>
            <Flame className="h-5 w-5 text-amber-500 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-white truncate">{habit.name}</p>
              <p className="text-sm text-slate-400">
                Best: {habit.bestStreak} days
                {habit.currentStreak > 0 && (
                  <span className="ml-2 text-amber-400">
                    · Current: {habit.currentStreak}
                  </span>
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
