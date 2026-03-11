interface HabitStat {
  habitId: string;
  name: string;
  totalCompletions: number;
  last30Days: number;
}

interface HabitBreakdownProps {
  stats: HabitStat[];
  maxLast30?: number;
}

export function HabitBreakdown({ stats, maxLast30 = 30 }: HabitBreakdownProps) {
  if (stats.length === 0) {
    return (
      <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 p-6 text-center text-slate-400">
        No habit data yet.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 overflow-hidden">
      <div className="p-4 border-b border-slate-700/50">
        <h3 className="font-semibold text-white">Habit breakdown (last 30 days)</h3>
        <p className="text-sm text-slate-400">Completions per habit</p>
      </div>
      <ul className="p-4 space-y-4">
        {stats.map((s) => (
          <li key={s.habitId}>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium text-white truncate mr-2">
                {s.name}
              </span>
              <span className="text-slate-400 shrink-0">
                {s.last30Days} / {maxLast30}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-700/50 overflow-hidden">
              <div
                className="h-full rounded-full bg-violet-500 transition-all"
                style={{ width: `${Math.min(100, (s.last30Days / maxLast30) * 100)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
