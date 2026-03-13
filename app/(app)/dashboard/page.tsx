"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckSquare, ListTodo, Flame, Target } from "lucide-react";
import { TodayHabits } from "@/components/dashboard/TodayHabits";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { MiniChart } from "@/components/dashboard/MiniChart";
import { startOfDay } from "date-fns";
import { apiFetch } from "@/lib/api";

interface DashboardStats {
  habitsTotal: number;
  habitsCompletedToday: number;
  tasksDueToday: number;
  last7Days: { date: string; completed: number; total: number }[];
}

interface HabitWithStreaks {
  id: string;
  name: string;
  color: string;
  currentStreak: number;
  bestStreak: number;
}

export default function DashboardPage() {
  const [habits, setHabits] = useState<HabitWithStreaks[]>([]);
  const [completedToday, setCompletedToday] = useState<Set<string>>(new Set());
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchHabits = useCallback(async () => {
    const res = await apiFetch("/api/habits");
    if (res.ok) {
      const data = await res.json();
      setHabits(data);
    }
  }, []);

  const fetchTodayLogs = useCallback(async () => {
    const today = startOfDay(new Date()).toISOString();
    const res = await apiFetch(`/api/habits/log?date=${today}`);
    if (res.ok) {
      const data = await res.json();
      setCompletedToday(new Set(data.habitIds ?? []));
    }
  }, []);

  const fetchStats = useCallback(async () => {
    const res = await apiFetch("/api/analytics?scope=dashboard");
    if (res.ok) {
      const data = await res.json();
      setStats(data);
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([fetchHabits(), fetchTodayLogs(), fetchStats()]);
      setLoading(false);
    })();
  }, [fetchHabits, fetchTodayLogs, fetchStats]);

  async function handleToggle(habitId: string, completed: boolean) {
    const res = await apiFetch("/api/habits/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ habitId, completed }),
    });
    if (res.ok) {
      setCompletedToday((prev) => {
        const next = new Set(prev);
        if (completed) next.add(habitId);
        else next.delete(habitId);
        return next;
      });
      await fetchStats();
    }
  }

  const todayHabits = habits.map((h) => ({
    ...h,
    completedToday: completedToday.has(h.id),
  }));

  const dailyScore =
    stats && stats.habitsTotal > 0
      ? Math.round((stats.habitsCompletedToday / stats.habitsTotal) * 100)
      : 0;
  const weeklyTotal =
    stats?.last7Days?.reduce((s, d) => s + d.completed, 0) ?? 0;
  const weeklyMax =
    stats && stats.last7Days.length > 0
      ? stats.habitsTotal * stats.last7Days.length
      : 1;
  const weeklyPct = Math.round((weeklyTotal / weeklyMax) * 100);

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white mb-4">Dashboard</h1>
        <p className="text-slate-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          label="Total habits"
          value={stats?.habitsTotal ?? 0}
          icon={<CheckSquare className="h-5 w-5" />}
        />
        <StatsCard
          label="Completed today"
          value={stats?.habitsCompletedToday ?? 0}
          icon={<Flame className="h-5 w-5" />}
        />
        <StatsCard
          label="Tasks due today"
          value={stats?.tasksDueToday ?? 0}
          icon={<ListTodo className="h-5 w-5" />}
        />
        <StatsCard
          label="Daily score"
          value={`${dailyScore}%`}
          icon={<Target className="h-5 w-5" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TodayHabits habits={todayHabits} onToggle={handleToggle} />
        </div>
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 p-4">
          <h3 className="text-sm font-medium text-slate-300 mb-2">
            Weekly progress
          </h3>
          <div className="h-3 rounded-full bg-slate-700/50 overflow-hidden">
            <div
              className="h-full rounded-full bg-violet-500 transition-all duration-500"
              style={{ width: `${weeklyPct}%` }}
            />
          </div>
          <p className="text-sm text-slate-400 mt-2">
            {weeklyTotal} / {weeklyMax} completions this week
          </p>
          <div className="mt-4">
            <MiniChart data={stats?.last7Days ?? []} />
          </div>
        </div>
      </div>
    </div>
  );
}
