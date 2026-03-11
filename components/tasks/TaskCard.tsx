"use client";

import { format } from "date-fns";
import { Check, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

export type Priority = "low" | "medium" | "high";

const priorityStyles: Record<Priority, string> = {
  high: "border-l-red-500 bg-red-500/5",
  medium: "border-l-amber-500 bg-amber-500/5",
  low: "border-l-emerald-500 bg-emerald-500/5",
};

interface TaskCardProps {
  id: string;
  title: string;
  description?: string | null;
  priority: Priority;
  dueDate: string | null;
  completed: boolean;
  onToggle: (id: string, completed: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function TaskCard({
  id,
  title,
  description,
  priority,
  dueDate,
  completed,
  onToggle,
  onEdit,
  onDelete,
}: TaskCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-700/50 border-l-4 p-4 transition-all",
        priorityStyles[priority],
        completed && "opacity-70"
      )}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onToggle(id, !completed)}
          className={cn(
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors",
            completed
              ? "border-emerald-500 bg-emerald-500/20 text-emerald-400"
              : "border-slate-500 bg-slate-800/50 text-transparent hover:border-slate-400"
          )}
          aria-label={completed ? "Mark incomplete" : "Mark complete"}
        >
          {completed && <Check className="h-3 w-3" />}
        </button>
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "font-medium text-white",
              completed && "line-through text-slate-400"
            )}
          >
            {title}
          </p>
          {description && (
            <p className="mt-1 text-sm text-slate-400 line-clamp-2">
              {description}
            </p>
          )}
          {dueDate && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="h-3.5 w-3.5" />
              {format(new Date(dueDate), "MMM d, yyyy")}
            </p>
          )}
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
    </div>
  );
}
