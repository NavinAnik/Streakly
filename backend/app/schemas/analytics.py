from pydantic import BaseModel


class DayStat(BaseModel):
    date: str
    completed: int
    total: int


class HabitStat(BaseModel):
    habitId: str
    name: str
    totalCompletions: int
    last30Days: int


class DashboardStats(BaseModel):
    habitsTotal: int
    habitsCompletedToday: int
    tasksDueToday: int
    last7Days: list[DayStat]


class AnalyticsData(BaseModel):
    habitStats: list[HabitStat]
    totalTasks: int
    completedTasks: int
    last7Days: list[DayStat]
    last30Days: list[DayStat]
    consistencyScore: int
