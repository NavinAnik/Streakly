"use client";

import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "./ThemeToggle";
import { LogOut } from "lucide-react";

export function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-700/50 bg-slate-900/80 backdrop-blur px-4 md:px-6">
      <span className="text-sm font-medium text-slate-400 md:hidden">
        {user?.name ?? "Habit Tracker"}
      </span>
      <div className="flex items-center gap-2 ml-auto">
        <ThemeToggle />
        <button
          type="button"
          onClick={logout}
          className="md:hidden rounded-lg p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800"
          aria-label="Log out"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
