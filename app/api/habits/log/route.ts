import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Habit from "@/lib/models/Habit";
import HabitLog from "@/lib/models/HabitLog";
import { startOfDay } from "date-fns";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await request.json();
    const { habitId, date, completed } = body;
    if (!habitId) {
      return NextResponse.json(
        { error: "habitId is required" },
        { status: 400 }
      );
    }
    const day = date ? startOfDay(new Date(date)) : startOfDay(new Date());
    await dbConnect();
    const habit = await Habit.findOne({
      _id: habitId,
      userId: session.user.id,
    });
    if (!habit) {
      return NextResponse.json({ error: "Habit not found" }, { status: 404 });
    }
    const log = await HabitLog.findOneAndUpdate(
      { habitId, userId: session.user.id, date: day },
      { completed: completed !== false },
      { upsert: true, new: true }
    );
    return NextResponse.json({
      habitId,
      date: log.date,
      completed: log.completed,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to log habit" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");
    if (fromParam && toParam) {
      const from = startOfDay(new Date(fromParam));
      const to = startOfDay(new Date(toParam));
      await dbConnect();
      const logs = await HabitLog.find({
        userId: session.user.id,
        date: { $gte: from, $lte: to },
        completed: true,
      });
      const dates = Array.from(new Set(logs.map((l) => startOfDay(new Date(l.date)).toISOString())));
      return NextResponse.json({ dates });
    }
    const dateParam = searchParams.get("date");
    const date = dateParam
      ? startOfDay(new Date(dateParam))
      : startOfDay(new Date());
    await dbConnect();
    const logs = await HabitLog.find({
      userId: session.user.id,
      date,
      completed: true,
    }).populate("habitId");
    const habitIds = logs.map((l) => {
      const id = l.habitId;
      if (typeof id === "object" && id !== null && "_id" in id) {
        return String((id as { _id: unknown })._id);
      }
      return String(id);
    });
    return NextResponse.json({ date, habitIds });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to fetch logs" }, { status: 500 });
  }
}
