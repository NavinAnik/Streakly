import { startOfDay, differenceInDays } from "date-fns";

export function computeStreaks(
  sortedDates: Date[],
  today: Date = new Date()
): { current: number; best: number } {
  const todayStart = startOfDay(today);
  const uniqueDays = Array.from(
    new Set(sortedDates.map((d) => startOfDay(new Date(d)).getTime()))
  )
    .map((t) => new Date(t))
    .sort((a, b) => b.getTime() - a.getTime());

  if (uniqueDays.length === 0) return { current: 0, best: 0 };

  let best = 0;
  let run = 1;
  for (let i = 0; i < uniqueDays.length; i++) {
    const d = uniqueDays[i];
    const next = uniqueDays[i + 1];
    if (next) {
      const gap = differenceInDays(d, next);
      if (gap === 1) run++;
      else {
        best = Math.max(best, run);
        run = 1;
      }
    } else {
      best = Math.max(best, run);
    }
  }

  let current = 0;
  const mostRecent = uniqueDays[0];
  const daysSinceRecent = differenceInDays(todayStart, mostRecent);
  if (daysSinceRecent === 0 || daysSinceRecent === 1) {
    current = 1;
    for (let i = 0; i < uniqueDays.length - 1; i++) {
      const d = uniqueDays[i];
      const next = uniqueDays[i + 1];
      if (differenceInDays(d, next) === 1) current++;
      else break;
    }
  }

  return { current, best: Math.max(best, current) };
}
