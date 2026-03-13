from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class HabitCreate(BaseModel):
    name: str
    icon: str = "check"
    color: str = "#8b5cf6"
    frequency: Literal["daily", "weekly"] = "daily"


class HabitUpdate(BaseModel):
    name: str | None = None
    icon: str | None = None
    color: str | None = None
    frequency: Literal["daily", "weekly"] | None = None


class HabitResponse(BaseModel):
    id: str
    name: str
    icon: str
    color: str
    frequency: str
    createdAt: datetime
    currentStreak: int
    bestStreak: int
