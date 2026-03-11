"use client";

import {
  LineChart,
  Line,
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
  pct?: number;
}

interface MonthlyChartProps {
  data: DayData[];
  className?: string;
}

export function MonthlyChart({ data, className }: MonthlyChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    label: format(new Date(d.date), "MMM d"),
    pct: d.total > 0 ? Math.round((d.completed / d.total) * 100) : 0,
  }));

  return (
    <div className={className}>
      <h3 className="text-sm font-medium text-slate-300 mb-3">
        Last 30 days trend
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 4, right: 4, bottom: 0, left: -20 }}
          >
            <XAxis
              dataKey="label"
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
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
              formatter={(value: unknown) => [value != null ? `${Number(value)}%` : "—", "Completion"]}
              labelFormatter={(_, payload) =>
                payload[0]?.payload?.date
                  ? format(new Date(payload[0].payload.date), "MMM d, yyyy")
                  : ""
              }
            />
            <Line
              type="monotone"
              dataKey="pct"
              stroke="#8b5cf6"
              strokeWidth={2}
              dot={{ fill: "#8b5cf6", r: 2 }}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
