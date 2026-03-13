from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class TaskCreate(BaseModel):
    title: str
    description: str = ""
    priority: Literal["low", "medium", "high"] = "medium"
    dueDate: datetime | None = None


class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    priority: Literal["low", "medium", "high"] | None = None
    dueDate: datetime | None = None
    completed: bool | None = None


class TaskResponse(BaseModel):
    id: str
    title: str
    description: str
    priority: str
    dueDate: str | None
    completed: bool
    createdAt: datetime
