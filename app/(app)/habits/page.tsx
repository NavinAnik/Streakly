"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { HabitCard } from "@/components/habits/HabitCard";
import { HabitForm, type HabitFormData } from "@/components/habits/HabitForm";
import { HabitCalendar } from "@/components/habits/HabitCalendar";
import { startOfDay, subDays } from "date-fns";
import { apiFetch } from "@/lib/api";

export interface HabitWithStreaks {
  id: string;
  name: string;
  icon?: string;
  color: string;
  frequency: string;
  createdAt: string;
  currentStreak: number;
  bestStreak: number;
}

export default function HabitsPage() {
  const [habits, setHabits] = useState<HabitWithStreaks[]>([]);
  const [completedToday, setCompletedToday] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HabitWithStreaks | null>(null);
  const [deleting, setDeleting] = useState<HabitWithStreaks | null>(null);
  const [calendarDates, setCalendarDates] = useState<string[]>([]);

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

  const fetchCalendarLogs = useCallback(async () => {
    const to = startOfDay(new Date());
    const from = subDays(to, 83);
    const res = await apiFetch(
      `/api/habits/log?from=${from.toISOString()}&to=${to.toISOString()}`
    );
    if (res.ok) {
      const data = await res.json();
      setCalendarDates(data.dates ?? []);
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([fetchHabits(), fetchTodayLogs(), fetchCalendarLogs()]);
      setLoading(false);
    })();
  }, [fetchHabits, fetchTodayLogs, fetchCalendarLogs]);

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
      await fetchHabits();
      await fetchCalendarLogs();
    }
  }

  async function handleAdd(data: HabitFormData) {
    const res = await apiFetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const habit = await res.json();
      setHabits((prev) => [...prev, habit]);
      setModalOpen(false);
    }
  }

  async function handleEdit(data: HabitFormData) {
    if (!editing) return;
    const res = await apiFetch(`/api/habits/${editing.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const updated = await res.json();
      setHabits((prev) => prev.map((h) => (h.id === editing.id ? updated : h)));
      setEditing(null);
      setModalOpen(false);
    }
  }

  async function handleDelete(habit: HabitWithStreaks) {
    const res = await apiFetch(`/api/habits/${habit.id}`, { method: "DELETE" });
    if (res.ok) {
      setHabits((prev) => prev.filter((h) => h.id !== habit.id));
      setCompletedToday((prev) => {
        const next = new Set(prev);
        next.delete(habit.id);
        return next;
      });
      setDeleting(null);
    }
  }

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white mb-4">Habits</h1>
        <p className="text-slate-400">Loading habits...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Habits</h1>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-2 inline" />
          Add habit
        </Button>
      </div>

      <HabitCalendar
        completedDates={calendarDates.map((d) => new Date(d))}
        days={84}
        className="mb-6"
      />

      <div className="space-y-3">
        {habits.length === 0 ? (
          <div className="rounded-xl border border-slate-700/50 bg-slate-900/50 p-8 text-center text-slate-400">
            No habits yet. Add one to start tracking.
          </div>
        ) : (
          habits.map((habit) => (
            <HabitCard
              key={habit.id}
              id={habit.id}
              name={habit.name}
              icon={habit.icon}
              color={habit.color}
              currentStreak={habit.currentStreak}
              bestStreak={habit.bestStreak}
              completedToday={completedToday.has(habit.id)}
              onToggle={handleToggle}
              onEdit={() => { setEditing(habit); setModalOpen(true); }}
              onDelete={() => setDeleting(habit)}
            />
          ))
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? "Edit habit" : "Add habit"}
      >
        <HabitForm
          initial={editing ? { name: editing.name, icon: editing.icon ?? "check", color: editing.color, frequency: editing.frequency as "daily" | "weekly" } : undefined}
          onSubmit={editing ? handleEdit : handleAdd}
          onCancel={() => { setModalOpen(false); setEditing(null); }}
        />
      </Modal>

      {deleting && (
        <Modal
          open={!!deleting}
          onClose={() => setDeleting(null)}
          title="Delete habit"
        >
          <p className="text-slate-300 mb-4">
            Delete &quot;{deleting.name}&quot;? This will remove all logged history.
          </p>
          <div className="flex gap-2">
            <Button variant="danger" onClick={() => handleDelete(deleting)}>
              Delete
            </Button>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
