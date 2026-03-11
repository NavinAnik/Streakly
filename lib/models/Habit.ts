import mongoose from "mongoose";

const HabitSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    icon: { type: String, default: "check" },
    color: { type: String, default: "#8b5cf6" },
    frequency: { type: String, enum: ["daily", "weekly"], default: "daily" },
  },
  { timestamps: true }
);

export default mongoose.models.Habit || mongoose.model("Habit", HabitSchema);
