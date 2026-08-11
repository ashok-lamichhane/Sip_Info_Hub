import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

export default function NavChart({ history, parValue }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={history} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(13,148,136,0.12)" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fontFamily: "IBM Plex Mono", fill: "#2A5C59" }}
            interval={3}
            axisLine={{ stroke: "rgba(13,148,136,0.2)" }}
            tickLine={false}
          />
          <YAxis
            domain={["dataMin - 1", "dataMax + 1"]}
            tick={{ fontSize: 11, fontFamily: "IBM Plex Mono", fill: "#2A5C59" }}
            width={40}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              fontFamily: "Plus Jakarta Sans",
              fontSize: 12,
              borderRadius: 12,
              border: "1px solid rgba(13,148,136,0.2)",
              boxShadow: "0 10px 30px rgba(15, 61, 58, 0.08)",
            }}
            formatter={(v) => [`Rs. ${v}`, "NAV"]}
          />
          {parValue != null ? (
            <ReferenceLine
              y={parValue}
              stroke="#C48A12"
              strokeDasharray="4 4"
              strokeWidth={1}
            />
          ) : null}
          <Line
            type="monotone"
            dataKey="nav"
            stroke="#0D9488"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4, fill: "#E0A82A", stroke: "#0D9488", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
