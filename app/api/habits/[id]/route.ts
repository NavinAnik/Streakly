import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Habit from "@/lib/models/Habit";
import HabitLog from "@/lib/models/HabitLog";
import { computeStreaks } from "@/lib/streaks";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    await dbConnect();
    const habit = await Habit.findOne({
      _id: id,
      userId: session.user.id,
    });
    if (!habit) {
      return NextResponse.json({ error: "Habit not found" }, { status: 404 });
    }
    const logs = await HabitLog.find({
      habitId: id,
      userId: session.user.id,
      completed: true,
    });
    const dates = logs.map((l) => new Date(l.date));
    const { current, best } = computeStreaks(dates);
    return NextResponse.json({
      id: habit._id.toString(),
      name: habit.name,
      icon: habit.icon,
      color: habit.color,
      frequency: habit.frequency,
      createdAt: habit.createdAt,
      currentStreak: current,
      bestStreak: best,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to fetch habit" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    const body = await request.json();
    const { name, icon, color, frequency } = body;
    await dbConnect();
    const habit = await Habit.findOneAndUpdate(
      { _id: id, userId: session.user.id },
      {
        ...(name != null && { name: String(name).trim() }),
        ...(icon != null && { icon: String(icon) }),
        ...(color != null && { color: String(color) }),
        ...(frequency != null && { frequency: frequency === "weekly" ? "weekly" : "daily" }),
      },
      { new: true }
    );
    if (!habit) {
      return NextResponse.json({ error: "Habit not found" }, { status: 404 });
    }
    const logs = await HabitLog.find({
      habitId: id,
      userId: session.user.id,
      completed: true,
    });
    const dates = logs.map((l) => new Date(l.date));
    const { current, best } = computeStreaks(dates);
    return NextResponse.json({
      id: habit._id.toString(),
      name: habit.name,
      icon: habit.icon,
      color: habit.color,
      frequency: habit.frequency,
      createdAt: habit.createdAt,
      currentStreak: current,
      bestStreak: best,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update habit" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    await dbConnect();
    const habit = await Habit.findOneAndDelete({
      _id: id,
      userId: session.user.id,
    });
    if (!habit) {
      return NextResponse.json({ error: "Habit not found" }, { status: 404 });
    }
    await HabitLog.deleteMany({ habitId: id, userId: session.user.id });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to delete habit" }, { status: 500 });
  }
}
