import React, { useMemo } from "react";
import { Line, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const moodScore = {
  happy: 3,
  neutral: 2,
  sad: 1,
  angry: 0,
};

const moodLabel = {
  happy: "Happy",
  neutral: "Neutral",
  sad: "Sad",
  angry: "Angry",
};

function formatDay(d) {
  // Use local time label.
  return d.toLocaleDateString(undefined, { weekday: "short" });
}

export default function MoodGraph({ history, days = 7 }) {
  const chartData = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - (days - 1));
    start.setHours(0, 0, 0, 0);

    const byDate = new Map();
    for (const item of history || []) {
      const dt = new Date(item.date);
      dt.setHours(0, 0, 0, 0);
      byDate.set(dt.getTime(), item.mood);
    }

    const rows = [];
    for (let i = 0; i < days; i++) {
      const dt = new Date(start);
      dt.setDate(start.getDate() + i);
      const key = dt.getTime();
      const mood = byDate.get(key);
      rows.push({
        t: key,
        label: formatDay(dt),
        mood: mood ?? "neutral",
        score: moodScore[mood] ?? 2,
      });
    }
    return rows;
  }, [history, days]);

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" />
          <XAxis dataKey="label" stroke="var(--chart-axis-color)" axisLine={{ stroke: "var(--chart-axis-color)", strokeWidth: 1 }} tickLine={{ stroke: "var(--chart-axis-color)", strokeWidth: 1 }} />
          <YAxis domain={[0, 3]} ticks={[0, 1, 2, 3]} stroke="var(--chart-axis-color)" axisLine={{ stroke: "var(--chart-axis-color)", strokeWidth: 1 }} tickLine={{ stroke: "var(--chart-axis-color)", strokeWidth: 1 }} />
          <Tooltip
            contentStyle={{
              background: "rgba(15, 23, 42, 0.9)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
            }}
            formatter={(value, name, props) => [
              value,
              `${props?.payload?.label} (${moodLabel[props?.payload?.mood] || "Neutral"})`,
            ]}
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="rgba(99,102,241,0.95)"
            strokeWidth={2}
            dot={{ r: 4, fill: "rgba(99,102,241,0.95)" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

