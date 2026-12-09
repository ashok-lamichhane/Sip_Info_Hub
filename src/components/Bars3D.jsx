import React from "react";
import { fmtNPR } from "../utils/sipCalc";

/**
 * CSS-only 3D stacked bar chart: money put in (teal) + growth (gold).
 * rows: [{ label, invested, value }]. A text table is provided for screen readers.
 */
export default function Bars3D({ rows, height = 220, caption, dark = false }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <figure className="m-0">
      <div className="bars3d" style={{ "--chart-h": `${height}px`, "--bar-gap": rows.length > 8 ? "10px" : "16px" }} aria-hidden="true">
        {rows.map((r, i) => {
          const growth = Math.max(0, r.value - r.invested);
          const ih = (r.invested / max) * 100;
          const gh = (growth / max) * 100;
          return (
            <div className="bar3d" key={r.label} title={`${r.label}: ${fmtNPR(r.invested)} in, ${fmtNPR(r.value)} total`}>
              <div className={"cube cube-teal" + (gh < 0.5 ? " has-top" : "")} style={{ height: `${ih}%`, "--delay": `${i * 0.05}s` }} />
              {gh >= 0.5 ? (
                <div className="cube cube-gold has-top" style={{ height: `${gh}%`, "--delay": `${i * 0.05 + 0.15}s` }} />
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-[var(--bar-gap,16px)] pr-[14px] text-center text-[11px] font-semibold" style={{ color: dark ? "#9fe0d6" : "#475569", gap: rows.length > 8 ? "10px" : "16px" }} aria-hidden="true">
        {rows.map((r) => (
          <span key={r.label} className="flex-1 truncate">{rows.length > 8 ? r.label.replace(/^Yr /, "") : r.label}</span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead>
          <tr><th>Period</th><th>Put in</th><th>Total value</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}><td>{r.label}</td><td>{fmtNPR(r.invested)}</td><td>{fmtNPR(r.value)}</td></tr>
          ))}
        </tbody>
      </table>
      {caption ? (
        <figcaption className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs" style={{ color: dark ? "#cdeee8" : "#475569" }}>
          <span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm" style={{ background: "#14b8a6" }} />Money put in</span>
          <span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm" style={{ background: "#e8b84a" }} />Growth</span>
          <span>{caption}</span>
        </figcaption>
      ) : null}
    </figure>
  );
}
