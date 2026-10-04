import React from "react";
import { Link } from "react-router-dom";
import { fmtNPR } from "../utils/sipCalc";
import { totalAverageReturn } from "../utils/nepaliFiscal";

const typeStyles = {
  Equity: { background: "#fffbeb", color: "#92400e", border: "#fcd34d" },
  Debt: { background: "#f0f9ff", color: "#075985", border: "#7dd3fc" },
  Balanced: { background: "#f0fdfa", color: "#115e59", border: "#5eead4" },
};

function formatReturn(value) {
  if (value == null || Number.isNaN(Number(value))) return "N/A";
  const num = Number(value);
  return `${num.toFixed(2)}%`;
}

export default function FundTable({ funds, sortBy = "nav", sortDir = "desc", onSortChange }) {
  if (!funds.length) {
    return (
      <div className="surface-card p-10 text-center text-sm" style={{ color: "#475569" }}>
        No funds match your filters. Try another search or fund type.
      </div>
    );
  }

  const headers = [
    { key: "fund", label: "Fund", align: "left" },
    { key: "type", label: "Type", align: "left" },
    { key: "nav", label: "NAV (Rs.)", align: "right", sortable: true },
    { key: "1y", label: "Return", align: "right", sortable: true },
    { key: "total", label: "Total Average", align: "right", sortable: true },
    { key: "expense", label: "Expense Ratio", align: "right", sortable: true },
    { key: "sip", label: "Min. SIP", align: "right", sortable: true },
    { key: "risk", label: "Risk", align: "left", sortable: true },
  ];

  return (
    <div className="overflow-x-auto surface-card">
      <table className="w-full text-sm">
        <thead>
          <tr style={{ background: "linear-gradient(90deg, #f0fdfa, #ffffff 50%, #fffbeb)" }}>
            {headers.map((heading) => {
              const active = heading.sortable && sortBy === heading.key;
              return (
                <th
                  key={heading.key}
                  className={
                    "px-4 py-3.5 text-xs font-bold uppercase tracking-[0.12em] " +
                    (heading.align === "right" ? "text-right" : "text-left")
                  }
                  style={{
                    color: active ? "#0b1f1e" : "#0f766e",
                    borderBottom: active ? "2px solid #0d9488" : "1px solid #ccfbf1",
                    background: active ? "rgba(13, 148, 136, 0.08)" : "transparent",
                    cursor: heading.sortable ? "pointer" : "default",
                  }}
                  onClick={
                    heading.sortable && onSortChange
                      ? () => onSortChange(heading.key)
                      : undefined
                  }
                  title={heading.sortable ? `Sort by ${heading.label}` : undefined}
                >
                  {heading.label}
                  {active ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {funds.map((f) => {
            const oneYear = f.returns?.["1y"];
            const totalAvg = totalAverageReturn(f);
            const fyLabel = f.returns?.seasonFy || "";
            const onePositive = oneYear == null ? null : oneYear >= 0;
            const totalPositive = totalAvg == null ? null : totalAvg >= 0;
            const typeStyle = typeStyles[f.type] || {
              background: "#f8fafc",
              color: "#334155",
              border: "#cbd5e1",
            };
            return (
              <tr key={f.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td className="px-4 py-3.5">
                  <Link
                    to={`/fund/${f.id}`}
                    className="font-semibold"
                    style={{ color: "#0b1f1e" }}
                  >
                    {f.name}
                  </Link>
                  <div className="mt-0.5 text-xs" style={{ color: "#64748b" }}>
                    {f.amc}
                    {f.navAsOf ? ` · NAV as of ${f.navAsOf}` : ""}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className="rounded-lg px-2 py-0.5 text-xs font-semibold"
                    style={{
                      background: typeStyle.background,
                      color: typeStyle.color,
                      border: `1px solid ${typeStyle.border}`,
                    }}
                  >
                    {f.type}
                  </span>
                </td>
                <td
                  className="px-4 py-3.5 text-right font-mono tabular font-bold"
                  style={{
                    color: "#0b1f1e",
                    background: sortBy === "nav" ? "rgba(13, 148, 136, 0.05)" : "transparent",
                  }}
                >
                  {f.nav == null ? "—" : Number(f.nav).toFixed(2)}
                </td>
                <td
                  className="px-4 py-3.5 text-right font-mono text-sm font-bold tabular"
                  style={{
                    color:
                      onePositive == null ? "#64748b" : onePositive ? "#059669" : "#dc2626",
                    background: sortBy === "1y" ? "rgba(13, 148, 136, 0.05)" : "transparent",
                  }}
                >
                  <span>
                    {formatReturn(oneYear)}
                    {fyLabel ? (
                      <span
                        className="mt-0.5 block text-[11px] font-semibold"
                        style={{ color: "#0f766e" }}
                      >
                        ({fyLabel})
                      </span>
                    ) : null}
                  </span>
                </td>
                <td
                  className="px-4 py-3.5 text-right font-mono text-sm font-bold tabular"
                  style={{
                    color:
                      totalPositive == null ? "#64748b" : totalPositive ? "#059669" : "#dc2626",
                    background:
                      sortBy === "total" || sortBy === "3y"
                        ? "rgba(13, 148, 136, 0.05)"
                        : "transparent",
                  }}
                >
                  {formatReturn(totalAvg)}
                </td>
                <td
                  className="px-4 py-3.5 text-right font-mono tabular"
                  style={{
                    color: "#334155",
                    background: sortBy === "expense" ? "rgba(13, 148, 136, 0.05)" : "transparent",
                  }}
                >
                  {f.expenseRatio == null ? "—" : `${Number(f.expenseRatio).toFixed(2)}%`}
                </td>
                <td
                  className="px-4 py-3.5 text-right font-mono tabular"
                  style={{
                    color: "#334155",
                    background: sortBy === "sip" ? "rgba(13, 148, 136, 0.05)" : "transparent",
                  }}
                >
                  {fmtNPR(f.minSip)}
                </td>
                <td
                  className="px-4 py-3.5 text-xs font-medium"
                  style={{
                    color: "#475569",
                    background: sortBy === "risk" ? "rgba(13, 148, 136, 0.05)" : "transparent",
                  }}
                >
                  {f.riskLevel}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
