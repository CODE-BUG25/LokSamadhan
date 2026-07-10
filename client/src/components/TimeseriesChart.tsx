import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";
import type { Reading, Prediction } from "../lib/api";

export function TimeseriesChart({ readings, predictions }: { readings: Reading[]; predictions: Prediction[] }) {
  const history = readings.map((r) => ({ date: r.date, historical: r.value }));
  const forecast = predictions.map((p) => ({
    date: p.date,
    predicted: p.value,
    band: [p.lower, p.upper],
  }));
  const data = [...history, ...forecast];
  const todayIndex = history.length > 0 ? history[history.length - 1].date : undefined;

  return (
    <div>
      <ResponsiveContainer width="100%" height={340}>
        <ComposedChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e6e9f6" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "#5b73d1" }}
            tickFormatter={(d: string) => d.slice(0, 7)}
            interval={Math.ceil(data.length / 8)}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#5b73d1" }}
            label={{ value: "Depletion index (m below ground)", angle: -90, position: "insideLeft", fontSize: 11, fill: "#5b73d1" }}
          />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: "1px solid #d6dcf3", fontSize: 12 }}
            labelStyle={{ fontWeight: 600, color: "#1f2a6b" }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {todayIndex && <ReferenceLine x={todayIndex} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: "Today", fontSize: 10, fill: "#f59e0b" }} />}
          <Area
            dataKey="band"
            name="Confidence band"
            stroke="none"
            fill="#f59e0b"
            fillOpacity={0.18}
            connectNulls
          />
          <Line type="monotone" dataKey="historical" name="Historical readings" stroke="#1f2a6b" strokeWidth={2.5} dot={false} connectNulls />
          <Line
            type="monotone"
            dataKey="predicted"
            name="AquaSentinel forecast"
            stroke="#f59e0b"
            strokeWidth={2.5}
            strokeDasharray="6 4"
            dot={false}
            connectNulls
          />
        </ComposedChart>
      </ResponsiveContainer>
      <p className="mt-2 text-xs text-indigo-400">
        Confidence band shows model uncertainty; wider bands mean less certainty.
      </p>
    </div>
  );
}
