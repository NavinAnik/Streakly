from datetime import datetime, timezone
from typing import Annotated

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status

from ..auth import get_current_user_id
from ..database import get_db
from ..schemas.task import TaskCreate, TaskUpdate, TaskResponse

router = APIRouter(prefix="/api", tags=["tasks"])


def _task_doc_to_response(doc: dict) -> TaskResponse:
    return TaskResponse(
        id=str(doc["_id"]),
        title=doc["title"],
        description=doc.get("description", ""),
        priority=doc.get("priority", "medium"),
        dueDate=doc["dueDate"].isoformat() if doc.get("dueDate") else None,
        completed=doc.get("completed", False),
        createdAt=doc.get("createdAt", datetime.now(timezone.utc)),
    )


@router.get("/tasks", response_model=list[TaskResponse])
async def list_tasks(
    user_id: Annotated[str, Depends(get_current_user_id)],
    status: str | None = None,
):
    db = get_db()
    filter_q: dict = {"userId": ObjectId(user_id)}
    if status == "active":
        filter_q["completed"] = False
    elif status == "completed":
        filter_q["completed"] = True
    cursor = db.tasks.find(filter_q).sort("createdAt", -1)
    return [_task_doc_to_response(doc) for doc in await cursor.to_list(length=None)]


@router.post("/tasks", response_model=TaskResponse)
async def create_task(
    data: TaskCreate,
    user_id: Annotated[str, Depends(get_current_user_id)],
):
    if not data.title or not isinstance(data.title, str):
        raise HTTPException(status_code=400, detail="Title is required")
    db = get_db()
    now = datetime.now(timezone.utc)
    doc = {
        "userId": ObjectId(user_id),
        "title": data.title.strip(),
        "description": (data.description or "").strip(),
        "priority": data.priority if data.priority in ("high", "low") else "medium",
        "dueDate": data.dueDate if data.dueDate else None,
        "completed": False,
        "createdAt": now,
        "updatedAt": now,
    }
    result = await db.tasks.insert_one(doc)
    doc["_id"] = result.inserted_id
    return _task_doc_to_response(doc)


@router.get("/tasks/{task_id}", response_model=TaskResponse)
async def get_task(
    task_id: str,
    user_id: Annotated[str, Depends(get_current_user_id)],
):
    try:
        oid = ObjectId(task_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Task not found")
    db = get_db()
    doc = await db.tasks.find_one({"_id": oid, "userId": ObjectId(user_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Task not found")
    return _task_doc_to_response(doc)


def _parse_due_date(v) -> datetime | None:
    if v is None:
        return None
    if isinstance(v, datetime):
        return v
    s = str(v).replace("Z", "+00:00")
    return datetime.fromisoformat(s) if s else None


@router.put("/tasks/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: str,
    data: TaskUpdate,
    user_id: Annotated[str, Depends(get_current_user_id)],
):
    try:
        oid = ObjectId(task_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Task not found")
    body = data.model_dump(exclude_unset=True)
    updates: dict = {}
    if "title" in body and body["title"] is not None:
        updates["title"] = str(body["title"]).strip()
    if "description" in body:
        updates["description"] = str(body["description"]).strip()
    if "priority" in body:
        p = body["priority"]
        updates["priority"] = p if p in ("high", "low") else "medium"
    if "dueDate" in body:
        updates["dueDate"] = _parse_due_date(body["dueDate"])
    if "completed" in body:
        updates["completed"] = bool(body["completed"])
    if not updates:
        doc = await get_db().tasks.find_one({"_id": oid, "userId": ObjectId(user_id)})
        if not doc:
            raise HTTPException(status_code=404, detail="Task not found")
        return _task_doc_to_response(doc)
    updates["updatedAt"] = datetime.now(timezone.utc)
    doc = await get_db().tasks.find_one_and_update(
        {"_id": oid, "userId": ObjectId(user_id)},
        {"$set": updates},
        return_document=True,
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Task not found")
    return _task_doc_to_response(doc)


@router.delete("/tasks/{task_id}")
async def delete_task(
    task_id: str,
    user_id: Annotated[str, Depends(get_current_user_id)],
):
    try:
        oid = ObjectId(task_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Task not found")
    db = get_db()
    result = await db.tasks.delete_one({"_id": oid, "userId": ObjectId(user_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"ok": True}
