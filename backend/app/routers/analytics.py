from datetime import datetime, timedelta, timezone
from typing import Annotated

from bson import ObjectId
from fastapi import APIRouter, Depends, Query

from ..auth import get_current_user_id
from ..database import get_db
from ..schemas.analytics import (
    DashboardStats,
    AnalyticsData,
    DayStat,
    HabitStat,
)

router = APIRouter(prefix="/api", tags=["analytics"])


def _start_of_day(d: datetime) -> datetime:
    return d.replace(hour=0, minute=0, second=0, microsecond=0, tzinfo=timezone.utc)


def _sub_days(d: datetime, days: int) -> datetime:
    return d - timedelta(days=days)


@router.get("/analytics")
async def get_analytics(
    user_id: Annotated[str, Depends(get_current_user_id)],
    scope: str | None = Query(None),
):
    db = get_db()
    uid = ObjectId(user_id)
    habits = await db.habits.find({"userId": uid}).to_list(length=None)
    today = _start_of_day(datetime.now(timezone.utc))

    if scope == "dashboard":
        today_logs = await db.habitlogs.count_documents(
            {"userId": uid, "date": today, "completed": True}
        )
        tomorrow = _sub_days(today, -1)
        tasks_due_today = await db.tasks.count_documents(
            {"userId": uid, "completed": False, "dueDate": {"$gte": today, "$lt": tomorrow}}
        )
        last7 = []
        for i in range(6, -1, -1):
            d = _sub_days(today, i)
            day_start = _start_of_day(d)
            count = await db.habitlogs.count_documents(
                {"userId": uid, "date": day_start, "completed": True}
            )
            last7.append(
                DayStat(date=day_start.isoformat(), completed=count, total=len(habits))
            )
        return DashboardStats(
            habitsTotal=len(habits),
            habitsCompletedToday=today_logs,
            tasksDueToday=tasks_due_today,
            last7Days=last7,
        )

    logs = await db.habitlogs.find({"userId": uid, "completed": True}).to_list(length=None)
    logs_by_habit: dict[str, list[datetime]] = {}
    for log in logs:
        hid = str(log["habitId"])
        if hid not in logs_by_habit:
            logs_by_habit[hid] = []
        logs_by_habit[hid].append(log["date"])
    today_start_30 = _sub_days(today, 30)
    habit_stats = []
    for h in habits:
        hid = str(h["_id"])
        dates = logs_by_habit.get(hid, [])
        last_30 = len([d for d in dates if _start_of_day(d) >= today_start_30])
        habit_stats.append(
            HabitStat(
                habitId=hid,
                name=h["name"],
                totalCompletions=len(dates),
                last30Days=last_30,
            )
        )

    tasks = await db.tasks.find({"userId": uid}).to_list(length=None)
    completed_tasks = sum(1 for t in tasks if t.get("completed"))

    last7 = []
    for i in range(6, -1, -1):
        d = _sub_days(today, i)
        day_start = _start_of_day(d)
        count = await db.habitlogs.count_documents(
            {"userId": uid, "date": day_start, "completed": True}
        )
        last7.append(DayStat(date=day_start.isoformat(), completed=count, total=len(habits)))

    last30 = []
    for i in range(29, -1, -1):
        d = _sub_days(today, i)
        day_start = _start_of_day(d)
        count = await db.habitlogs.count_documents(
            {"userId": uid, "date": day_start, "completed": True}
        )
        last30.append(DayStat(date=day_start.isoformat(), completed=count, total=len(habits)))

    total_30 = sum(h.last30Days for h in habit_stats)
    consistency = (
        round(total_30 / (len(habits) * 30) * 100) if habits else 0
    )

    return AnalyticsData(
        habitStats=habit_stats,
        totalTasks=len(tasks),
        completedTasks=completed_tasks,
        last7Days=last7,
        last30Days=last30,
        consistencyScore=consistency,
    )
