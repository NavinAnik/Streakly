from datetime import datetime
from pydantic import BaseModel


class HabitLogCreate(BaseModel):
    habitId: str
    date: datetime | None = None
    completed: bool = True


class HabitLogResponse(BaseModel):
    habitId: str
    date: datetime
    completed: bool


class HabitLogGetByDateResponse(BaseModel):
    date: str
    habitIds: list[str]


class HabitLogGetByRangeResponse(BaseModel):
    dates: list[str]
