import React from "react";

export default function StatCard({ label, value, sub, tone = "neutral" }) {
  const styles = {
    up: {
      background: "linear-gradient(145deg, #ecfdf5 0%, #d1fae5 100%)",
      border: "1px solid #86efac",
      value: "#047857",
      accent: "#10b981",
    },
    down: {
      background: "linear-gradient(145deg, #fff1f2 0%, #ffe4e6 100%)",
      border: "1px solid #fda4af",
      value: "#be123c",
      accent: "#f43f5e",
    },
    neutral: {
      background: "linear-gradient(145deg, #ffffff 0%, #f0fdfa 100%)",
      border: "1px solid #99f6e4",
      value: "#0b1f1e",
      accent: "#0d9488",
    },
  };

  const active = styles[tone] || styles.neutral;

  return (
    <div
      className="rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5"
      style={{
        background: active.background,
        border: active.border,
        boxShadow: "0 10px 28px rgba(15, 61, 58, 0.08)",
      }}
    >
      <div className="flex items-center gap-2">
        <span
          className="inline-block h-2 w-2 rounded-sm"
          style={{ background: active.accent }}
        />
        <div
          className="text-xs font-bold uppercase tracking-[0.14em]"
          style={{ color: "#64748b" }}
        >
          {label}
        </div>
      </div>
      <div
        className="mt-2.5 font-display text-3xl tracking-tight"
        style={{ color: active.value }}
      >
        {value}
      </div>
      {sub ? (
        <div className="mt-2 text-sm leading-snug" style={{ color: "#475569" }}>
          {sub}
        </div>
      ) : null}
    </div>
  );
}
