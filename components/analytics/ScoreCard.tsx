import { cn } from "@/lib/utils";

interface ScoreCardProps {
  label: string;
  score: number;
  className?: string;
}

export function ScoreCard({ label, score, className }: ScoreCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-700/50 bg-slate-900/80 p-6 text-center",
        className
      )}
    >
      <p className="text-4xl font-bold text-violet-400">{score}%</p>
      <p className="text-sm text-slate-400 mt-1">{label}</p>
    </div>
  );
}
