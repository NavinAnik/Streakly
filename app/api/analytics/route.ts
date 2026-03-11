import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Habit from "@/lib/models/Habit";
import HabitLog from "@/lib/models/HabitLog";
import Task from "@/lib/models/Task";
import { startOfDay, subDays } from "date-fns";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope"); // dashboard | full

    await dbConnect();

    const habits = await Habit.find({ userId });
    const today = startOfDay(new Date());

    if (scope === "dashboard") {
      const todayLogs = await HabitLog.countDocuments({
        userId,
        date: today,
        completed: true,
      });
      const tasksDueToday = await Task.countDocuments({
        userId,
        completed: false,
        dueDate: { $gte: today, $lt: subDays(today, -1) },
      });
      const last7: { date: string; completed: number; total: number }[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = subDays(today, i);
        const dayStart = startOfDay(d);
        const count = await HabitLog.countDocuments({
          userId,
          date: dayStart,
          completed: true,
        });
        last7.push({
          date: dayStart.toISOString(),
          completed: count,
          total: habits.length,
        });
      }
      return NextResponse.json({
        habitsTotal: habits.length,
        habitsCompletedToday: todayLogs,
        tasksDueToday,
        last7Days: last7,
      });
    }

    const logs = await HabitLog.find({
      userId,
      completed: true,
    });
    const logsByHabit = new Map<string, Date[]>();
    for (const log of logs) {
      const id = (log.habitId as unknown as { toString?: () => string }).toString?.() ?? String(log.habitId);
      if (!logsByHabit.has(id)) logsByHabit.set(id, []);
      logsByHabit.get(id)!.push(new Date(log.date));
    }
    const habitStats = habits.map((h) => {
      const id = h._id.toString();
      const dates = logsByHabit.get(id) ?? [];
      const total = dates.length;
      const last30 = dates.filter(
        (d) => startOfDay(d).getTime() >= subDays(today, 30).getTime()
      ).length;
      return {
        habitId: id,
        name: h.name,
        totalCompletions: total,
        last30Days: last30,
      };
    });

    const tasks = await Task.find({ userId });
    const completedTasks = tasks.filter((t) => t.completed).length;

    const last7: { date: string; completed: number; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = subDays(today, i);
      const dayStart = startOfDay(d);
      const count = await HabitLog.countDocuments({
        userId,
        date: dayStart,
        completed: true,
      });
      last7.push({
        date: dayStart.toISOString(),
        completed: count,
        total: habits.length,
      });
    }
    const last30: { date: string; completed: number; total: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = subDays(today, i);
      const dayStart = startOfDay(d);
      const count = await HabitLog.countDocuments({
        userId,
        date: dayStart,
        completed: true,
      });
      last30.push({
        date: dayStart.toISOString(),
        completed: count,
        total: habits.length,
      });
    }

    return NextResponse.json({
      habitStats,
      totalTasks: tasks.length,
      completedTasks,
      last7Days: last7,
      last30Days: last30,
      consistencyScore:
        habits.length === 0
          ? 0
          : Math.round(
              (habitStats.reduce((s, h) => s + h.last30Days, 0) /
                (habits.length * 30)) *
                100
            ),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
