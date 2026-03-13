from datetime import date, datetime, timedelta, timezone
from typing import Sequence


def _start_of_day(d: datetime | date) -> date:
    if isinstance(d, datetime):
        return d.date() if d.tzinfo else d.replace(tzinfo=timezone.utc).date()
    return d


def _diff_days(a: date, b: date) -> int:
    return (a - b).days


def compute_streaks(
    sorted_dates: Sequence[datetime | date],
    today: datetime | date | None = None,
) -> tuple[int, int]:
    """Returns (current_streak, best_streak). Port of lib/streaks.ts computeStreaks."""
    today_val = _start_of_day(today) if today else date.today()
    unique_days = sorted(
        {_start_of_day(d) for d in sorted_dates},
        reverse=True,
    )
    if not unique_days:
        return 0, 0

    best = 0
    run = 1
    for i in range(len(unique_days)):
        d = unique_days[i]
        if i + 1 < len(unique_days):
            nxt = unique_days[i + 1]
            gap = _diff_days(d, nxt)
            if gap == 1:
                run += 1
            else:
                best = max(best, run)
                run = 1
        else:
            best = max(best, run)

    current = 0
    most_recent = unique_days[0]
    days_since = _diff_days(today_val, most_recent)
    if days_since in (0, 1):
        current = 1
        for i in range(len(unique_days) - 1):
            d = unique_days[i]
            nxt = unique_days[i + 1]
            if _diff_days(d, nxt) == 1:
                current += 1
            else:
                break

    return current, max(best, current)
