from datetime import datetime, timezone
from typing import Annotated

from bson import ObjectId
from pymongo import ReturnDocument
from fastapi import APIRouter, Depends, HTTPException, Query

from ..auth import get_current_user_id
from ..database import get_db
from ..schemas.habit_log import HabitLogCreate, HabitLogResponse, HabitLogGetByDateResponse, HabitLogGetByRangeResponse

router = APIRouter(prefix="/api", tags=["habit_logs"])


def _start_of_day(d: datetime) -> datetime:
    return d.replace(hour=0, minute=0, second=0, microsecond=0, tzinfo=timezone.utc)


@router.post("/habits/log", response_model=HabitLogResponse)
async def log_habit(
    data: HabitLogCreate,
    user_id: Annotated[str, Depends(get_current_user_id)],
):
    if not data.habitId:
        raise HTTPException(status_code=400, detail="habitId is required")
    day = _start_of_day(data.date) if data.date else _start_of_day(datetime.now(timezone.utc))
    db = get_db()
    habit = await db.habits.find_one({"_id": ObjectId(data.habitId), "userId": ObjectId(user_id)})
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    completed = data.completed if data.completed is not None else True
    oid_habit = ObjectId(data.habitId)
    now = datetime.now(timezone.utc)
    doc = await db.habitlogs.find_one_and_update(
        {"habitId": oid_habit, "userId": ObjectId(user_id), "date": day},
        {
            "$set": {
                "completed": completed,
                "updatedAt": now,
            },
            "$setOnInsert": {
                "habitId": oid_habit,
                "userId": ObjectId(user_id),
                "date": day,
                "createdAt": now,
            },
        },
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )
    return HabitLogResponse(habitId=data.habitId, date=doc["date"], completed=doc["completed"])


@router.get("/habits/log")
async def get_habit_logs(
    user_id: Annotated[str, Depends(get_current_user_id)],
    date: str | None = Query(None, alias="date"),
    from_date: str | None = Query(None, alias="from"),
    to_date: str | None = Query(None, alias="to"),
):
    db = get_db()
    if from_date and to_date:
        from_dt = _start_of_day(datetime.fromisoformat(from_date.replace("Z", "+00:00")))
        to_dt = _start_of_day(datetime.fromisoformat(to_date.replace("Z", "+00:00")))
        logs = await db.habitlogs.find(
            {"userId": ObjectId(user_id), "date": {"$gte": from_dt, "$lte": to_dt}, "completed": True}
        ).to_list(length=None)
        dates = list({_start_of_day(log["date"]).isoformat() for log in logs})
        return HabitLogGetByRangeResponse(dates=dates)
    day = (
        _start_of_day(datetime.fromisoformat(date.replace("Z", "+00:00")))
        if date
        else _start_of_day(datetime.now(timezone.utc))
    )
    logs = await db.habitlogs.find(
        {"userId": ObjectId(user_id), "date": day, "completed": True}
    ).to_list(length=None)
    habit_ids = []
    for log in logs:
        hid = log["habitId"]
        habit_ids.append(str(hid) if isinstance(hid, ObjectId) else str(hid.get("_id", hid)))
    return HabitLogGetByDateResponse(date=day.isoformat(), habitIds=habit_ids)
