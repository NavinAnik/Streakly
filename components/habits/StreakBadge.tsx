import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakBadgeProps {
  current: number;
  best?: number;
  className?: string;
}

export function StreakBadge({ current, best = 0, className }: StreakBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-medium text-amber-400",
        className
      )}
    >
      <Flame className="h-3.5 w-3.5" />
      <span>{current}</span>
      {best > 0 && best !== current && (
        <span className="text-slate-500">/ {best}</span>
      )}
    </div>
  );
}
