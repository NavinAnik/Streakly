import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Task from "@/lib/models/Task";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status"); // all | active | completed
    await dbConnect();
    const filter: { userId: string; completed?: boolean } = {
      userId: session.user.id,
    };
    if (status === "active") filter.completed = false;
    if (status === "completed") filter.completed = true;
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    return NextResponse.json(
      tasks.map((t) => ({
        id: t._id.toString(),
        title: t.title,
        description: t.description,
        priority: t.priority,
        dueDate: t.dueDate ? new Date(t.dueDate).toISOString() : null,
        completed: t.completed,
        createdAt: t.createdAt,
      }))
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await request.json();
    const { title, description, priority, dueDate } = body;
    if (!title || typeof title !== "string") {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }
    await dbConnect();
    const task = await Task.create({
      userId: session.user.id,
      title: title.trim(),
      description: (description ?? "").trim(),
      priority: priority === "high" || priority === "low" ? priority : "medium",
      dueDate: dueDate ? new Date(dueDate) : null,
      completed: false,
    });
    return NextResponse.json({
      id: task._id.toString(),
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString() : null,
      completed: task.completed,
      createdAt: task.createdAt,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 });
  }
}
