import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { frDate } from "@/lib/aurea/format";

export function RatingsChart({ series }: { series: { day: string; ratings: number }[] }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <div className="h-56 rounded-lg bg-paper" />;
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series}>
          <XAxis
            dataKey="day"
            tickFormatter={(day: string) => day.slice(8)}
            tick={{ fill: "var(--aurea-subtle)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            allowDecimals={false}
            width={28}
            tick={{ fill: "var(--aurea-subtle)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ fill: "var(--aurea-paper)" }}
            formatter={(value) => [String(value ?? 0), "Avis"]}
            labelFormatter={(label) => frDate(String(label))}
          />
          <Bar dataKey="ratings" fill="var(--aurea-navy)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
