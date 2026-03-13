"use client";

import { useEffect, useState } from "react";
import { MiniChart } from "@/components/dashboard/MiniChart";
import { MonthlyChart } from "@/components/analytics/MonthlyChart";
import { ScoreCard } from "@/components/analytics/ScoreCard";
import { StreakLeaderboard } from "@/components/analytics/StreakLeaderboard";
import { HabitBreakdown } from "@/components/analytics/HabitBreakdown";
import { apiFetch } from "@/lib/api";

interface AnalyticsData {
  habitStats: { habitId: string; name: string; totalCompletions: number; last30Days: number }[];
  last7Days: { date: string; completed: number; total: number }[];
  last30Days: { date: string; completed: number; total: number }[];
  consistencyScore: number;
  totalTasks: number;
  completedTasks: number;
}

interface HabitWithStreaks {
  id: string;
  name: string;
  currentStreak: number;
  bestStreak: number;
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [habits, setHabits] = useState<HabitWithStreaks[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [analyticsRes, habitsRes] = await Promise.all([
        apiFetch("/api/analytics"),
        apiFetch("/api/habits"),
      ]);
      if (analyticsRes.ok) {
        const data = await analyticsRes.json();
        setAnalytics(data);
      }
      if (habitsRes.ok) {
        const data = await habitsRes.json();
        setHabits(
          data.map((h: { id: string; name: string; currentStreak: number; bestStreak: number }) => ({
            id: h.id,
            name: h.name,
            currentStreak: h.currentStreak,
            bestStreak: h.bestStreak,
          }))
        );
      }
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white mb-4">Analytics</h1>
        <p className="text-slate-400">Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Analytics</h1>

      <ScoreCard
        label="Consistency score (last 30 days)"
        score={analytics?.consistencyScore ?? 0}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 p-4">
          <MiniChart data={analytics?.last7Days ?? []} />
        </div>
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 p-4">
          <MonthlyChart data={analytics?.last30Days ?? []} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HabitBreakdown stats={analytics?.habitStats ?? []} />
        <StreakLeaderboard habits={habits} />
      </div>
    </div>
  );
}
