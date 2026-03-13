"use client";

import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TaskCard, type Priority } from "@/components/tasks/TaskCard";
import { TaskForm, type TaskFormData } from "@/components/tasks/TaskForm";

export interface TaskItem {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  dueDate: string | null;
  completed: boolean;
  createdAt: string;
}

type SortKey = "priority" | "dueDate" | "created";
type FilterStatus = "all" | "active" | "completed";

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TaskItem | null>(null);
  const [deleting, setDeleting] = useState<TaskItem | null>(null);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [sort, setSort] = useState<SortKey>("created");

  const fetchTasks = useCallback(async () => {
    const params = new URLSearchParams();
    if (filter !== "all") params.set("status", filter);
    const res = await apiFetch(`/api/tasks?${params}`);
    if (res.ok) {
      const data = await res.json();
      setTasks(data);
    }
  }, [filter]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchTasks();
      setLoading(false);
    })();
  }, [fetchTasks]);

  const sortedTasks = [...tasks].sort((a, b) => {
    if (sort === "priority") {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a.priority] - order[b.priority];
    }
    if (sort === "dueDate") {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  async function handleToggle(id: string, completed: boolean) {
    const res = await apiFetch(`/api/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
    if (res.ok) {
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    }
  }

  async function handleAdd(data: TaskFormData) {
    const res = await apiFetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        dueDate: data.dueDate || null,
      }),
    });
    if (res.ok) {
      const task = await res.json();
      setTasks((prev) => [task, ...prev]);
      setModalOpen(false);
    }
  }

  async function handleEdit(data: TaskFormData) {
    if (!editing) return;
    const res = await apiFetch(`/api/tasks/${editing.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        dueDate: data.dueDate || null,
      }),
    });
    if (res.ok) {
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === editing.id ? updated : t)));
      setEditing(null);
      setModalOpen(false);
    }
  }

  async function handleDelete(task: TaskItem) {
    const res = await apiFetch(`/api/tasks/${task.id}`, { method: "DELETE" });
    if (res.ok) {
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      setDeleting(null);
    }
  }

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white mb-4">Tasks</h1>
        <p className="text-slate-400">Loading tasks...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-white">Tasks</h1>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-2 inline" />
          Add task
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className="text-sm text-slate-400 self-center">Filter:</span>
        {(["all", "active", "completed"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              filter === f
                ? "bg-violet-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
        <span className="text-sm text-slate-400 self-center ml-4">Sort:</span>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm text-white"
        >
          <option value="created">Newest first</option>
          <option value="priority">Priority</option>
          <option value="dueDate">Due date</option>
        </select>
      </div>

      <div className="space-y-3">
        {sortedTasks.length === 0 ? (
          <div className="rounded-xl border border-slate-700/50 bg-slate-900/50 p-8 text-center text-slate-400">
            No tasks yet. Add one to get started.
          </div>
        ) : (
          sortedTasks.map((task) => (
            <TaskCard
              key={task.id}
              id={task.id}
              title={task.title}
              description={task.description}
              priority={task.priority}
              dueDate={task.dueDate}
              completed={task.completed}
              onToggle={handleToggle}
              onEdit={() => { setEditing(task); setModalOpen(true); }}
              onDelete={() => setDeleting(task)}
            />
          ))
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? "Edit task" : "Add task"}
      >
        <TaskForm
          initial={
            editing
              ? {
                  title: editing.title,
                  description: editing.description ?? "",
                  priority: editing.priority,
                  dueDate: editing.dueDate ?? "",
                }
              : undefined
          }
          onSubmit={editing ? handleEdit : handleAdd}
          onCancel={() => { setModalOpen(false); setEditing(null); }}
        />
      </Modal>

      {deleting && (
        <Modal
          open={!!deleting}
          onClose={() => setDeleting(null)}
          title="Delete task"
        >
          <p className="text-slate-300 mb-4">
            Delete &quot;{deleting.title}&quot;?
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
