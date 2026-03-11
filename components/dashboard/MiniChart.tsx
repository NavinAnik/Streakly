"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { format } from "date-fns";

interface DayData {
  date: string;
  completed: number;
  total: number;
  label?: string;
}

interface MiniChartProps {
  data: DayData[];
  className?: string;
}

export function MiniChart({ data, className }: MiniChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    label: format(new Date(d.date), "EEE"),
    pct: d.total > 0 ? Math.round((d.completed / d.total) * 100) : 0,
  }));

  return (
    <div className={className}>
      <h3 className="text-sm font-medium text-slate-300 mb-3">Last 7 days</h3>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <XAxis
              dataKey="label"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}%`}
              domain={[0, 100]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #334155",
                borderRadius: "8px",
              }}
              labelFormatter={(_, payload) =>
                payload[0]?.payload?.date
                  ? format(new Date(payload[0].payload.date), "MMM d")
                  : ""
              }
              formatter={(value: unknown) => [value != null ? `${Number(value)}%` : "—", "Completion"]}
            />
            <Bar
              dataKey="pct"
              fill="#8b5cf6"
              radius={[4, 4, 0, 0]}
              name="Completion"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
