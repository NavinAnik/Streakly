from datetime import datetime, timezone
from typing import Annotated

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException

from ..auth import get_current_user_id
from ..database import get_db
from ..schemas.habit import HabitCreate, HabitUpdate, HabitResponse
from ..services.streaks import compute_streaks

router = APIRouter(prefix="/api", tags=["habits"])


async def _get_log_dates_by_habit(user_id: str, habit_ids: list[str]) -> dict[str, list[datetime]]:
    db = get_db()
    logs = await db.habitlogs.find(
        {"userId": ObjectId(user_id), "habitId": {"$in": [ObjectId(h) for h in habit_ids]}, "completed": True}
    ).to_list(length=None)
    out: dict[str, list[datetime]] = {h: [] for h in habit_ids}
    for log in logs:
        hid = str(log["habitId"])
        if hid in out:
            d = log["date"]
            if hasattr(d, "datetime"):
                d = d.datetime if hasattr(d, "replace") else d
            out[hid].append(d)
    return out


def _habit_doc_to_response(doc: dict, current: int, best: int) -> HabitResponse:
    return HabitResponse(
        id=str(doc["_id"]),
        name=doc["name"],
        icon=doc.get("icon", "check"),
        color=doc.get("color", "#8b5cf6"),
        frequency=doc.get("frequency", "daily"),
        createdAt=doc.get("createdAt", datetime.now(timezone.utc)),
        currentStreak=current,
        bestStreak=best,
    )


@router.get("/habits", response_model=list[HabitResponse])
async def list_habits(user_id: Annotated[str, Depends(get_current_user_id)]):
    db = get_db()
    habits = await db.habits.find({"userId": ObjectId(user_id)}).sort("createdAt", 1).to_list(length=None)
    habit_ids = [str(h["_id"]) for h in habits]
    logs_map = await _get_log_dates_by_habit(user_id, habit_ids)
    result = []
    for h in habits:
        hid = str(h["_id"])
        dates = logs_map.get(hid, [])
        cur, best = compute_streaks(dates)
        result.append(_habit_doc_to_response(h, cur, best))
    return result


@router.post("/habits", response_model=HabitResponse)
async def create_habit(
    data: HabitCreate,
    user_id: Annotated[str, Depends(get_current_user_id)],
):
    if not data.name or not isinstance(data.name, str):
        raise HTTPException(status_code=400, detail="Name is required")
    db = get_db()
    now = datetime.now(timezone.utc)
    doc = {
        "userId": ObjectId(user_id),
        "name": data.name.strip(),
        "icon": data.icon or "check",
        "color": data.color or "#8b5cf6",
        "frequency": "weekly" if data.frequency == "weekly" else "daily",
        "createdAt": now,
        "updatedAt": now,
    }
    result = await db.habits.insert_one(doc)
    doc["_id"] = result.inserted_id
    return _habit_doc_to_response(doc, 0, 0)


@router.get("/habits/{habit_id}", response_model=HabitResponse)
async def get_habit(
    habit_id: str,
    user_id: Annotated[str, Depends(get_current_user_id)],
):
    try:
        oid = ObjectId(habit_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Habit not found")
    db = get_db()
    doc = await db.habits.find_one({"_id": oid, "userId": ObjectId(user_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Habit not found")
    logs_map = await _get_log_dates_by_habit(user_id, [habit_id])
    dates = logs_map.get(habit_id, [])
    cur, best = compute_streaks(dates)
    return _habit_doc_to_response(doc, cur, best)


@router.put("/habits/{habit_id}", response_model=HabitResponse)
async def update_habit(
    habit_id: str,
    data: HabitUpdate,
    user_id: Annotated[str, Depends(get_current_user_id)],
):
    try:
        oid = ObjectId(habit_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Habit not found")
    body = data.model_dump(exclude_unset=True)
    updates: dict = {}
    if "name" in body and body["name"] is not None:
        updates["name"] = str(body["name"]).strip()
    if "icon" in body:
        updates["icon"] = str(body["icon"])
    if "color" in body:
        updates["color"] = str(body["color"])
    if "frequency" in body:
        updates["frequency"] = "weekly" if body["frequency"] == "weekly" else "daily"
    if updates:
        updates["updatedAt"] = datetime.now(timezone.utc)
        doc = await get_db().habits.find_one_and_update(
            {"_id": oid, "userId": ObjectId(user_id)},
            {"$set": updates},
            return_document=True,
        )
    else:
        doc = await get_db().habits.find_one({"_id": oid, "userId": ObjectId(user_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Habit not found")
    logs_map = await _get_log_dates_by_habit(user_id, [habit_id])
    dates = logs_map.get(habit_id, [])
    cur, best = compute_streaks(dates)
    return _habit_doc_to_response(doc, cur, best)


@router.delete("/habits/{habit_id}")
async def delete_habit(
    habit_id: str,
    user_id: Annotated[str, Depends(get_current_user_id)],
):
    try:
        oid = ObjectId(habit_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Habit not found")
    db = get_db()
    habit = await db.habits.find_one_and_delete({"_id": oid, "userId": ObjectId(user_id)})
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    await db.habitlogs.delete_many({"habitId": oid, "userId": ObjectId(user_id)})
    return {"ok": True}
