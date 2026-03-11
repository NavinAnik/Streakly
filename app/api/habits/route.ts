import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Habit from "@/lib/models/Habit";
import HabitLog from "@/lib/models/HabitLog";
import { computeStreaks } from "@/lib/streaks";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    await dbConnect();
    const habits = await Habit.find({ userId: session.user.id }).sort({
      createdAt: 1,
    });
    const logs = await HabitLog.find({
      userId: session.user.id,
      completed: true,
    });
    const logsByHabit = new Map<string, Date[]>();
    for (const log of logs) {
      const id = (log.habitId as unknown as { _id?: unknown }).toString?.() ?? String(log.habitId);
      if (!logsByHabit.has(id)) logsByHabit.set(id, []);
      logsByHabit.get(id)!.push(new Date(log.date));
    }
    const withStreaks = habits.map((h) => {
      const id = h._id.toString();
      const dates = logsByHabit.get(id) ?? [];
      const { current, best } = computeStreaks(dates);
      return {
        id: h._id.toString(),
        name: h.name,
        icon: h.icon,
        color: h.color,
        frequency: h.frequency,
        createdAt: h.createdAt,
        currentStreak: current,
        bestStreak: best,
      };
    });
    return NextResponse.json(withStreaks);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to fetch habits" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await request.json();
    const { name, icon, color, frequency } = body;
    if (!name || typeof name !== "string") {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }
    await dbConnect();
    const habit = await Habit.create({
      userId: session.user.id,
      name: name.trim(),
      icon: icon ?? "check",
      color: color ?? "#8b5cf6",
      frequency: frequency === "weekly" ? "weekly" : "daily",
    });
    return NextResponse.json({
      id: habit._id.toString(),
      name: habit.name,
      icon: habit.icon,
      color: habit.color,
      frequency: habit.frequency,
      createdAt: habit.createdAt,
      currentStreak: 0,
      bestStreak: 0,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create habit" }, { status: 500 });
  }
}
