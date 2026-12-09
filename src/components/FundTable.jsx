import React from "react";
import { Link } from "react-router-dom";
import { fmtNPR, fmtPct } from "../utils/sipCalc";
import { daysOld, NAV_STALE_DAYS } from "../services/fundData";
import Tilt from "./Tilt";

const typeAccent = { Equity: "#e8b84a", Balanced: "#14b8a6", Debt: "#38bdf8" };

/** Mini bar strip of the fund's dividend history, oldest to newest. */
function DividendStrip({ history }) {
  const rows = [...history].reverse().slice(-7);
  const max = Math.max(1, ...rows.map((r) => r.dividendPct || 0));
  return (
    <div className="flex h-10 items-end gap-1" aria-hidden="true">
      {rows.map((r) => (
        <span
          key={r.year}
          title={`FY ${r.fyLabel}: ${r.dividendPct == null ? "N/A" : r.dividendPct + "%"}`}
          className="flex-1 rounded-t"
          style={{
            height: r.dividendPct ? `${Math.max(8, (r.dividendPct / max) * 100)}%` : "3px",
            background: r.dividendPct == null ? "#e2e8f0" : r.dividendPct === 0 ? "#cbd5e1" : "linear-gradient(180deg,#5eead4,#0f766e)",
          }}
        />
      ))}
    </div>
  );
}

export function FundCard({ fund: f, seasonFy }) {
  const age = daysOld(f.navAsOf);
  const stale = age != null && age > NAV_STALE_DAYS;
  return (
    <Tilt
      as={Link}
      to={`/fund/${f.id}`}
      max={6}
      className="card group relative block h-full overflow-hidden !p-5 hover:shadow-2xl"
      aria-label={`${f.name}, view details`}
    >
      <span className="absolute inset-x-0 top-0 h-1" style={{ background: typeAccent[f.type] || "#14b8a6" }} aria-hidden="true" />
      <div className="tilt-inner">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-lg font-semibold leading-snug" style={{ color: "#0b1f1e" }}>{f.name}</p>
            <p className="text-xs muted">{f.amc}</p>
          </div>
          <TypeBadge type={f.type} />
        </div>
        <div className="mt-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide muted">NAV</p>
            <p className="font-display text-3xl font-semibold tabular" style={{ color: "#0b1f1e" }}>
              <span className="mr-1 text-base font-sans muted">Rs.</span>{f.nav.toFixed(2)}
            </p>
            <p className="text-xs" style={{ color: stale ? "#92400e" : "#475569", fontWeight: stale ? 600 : 400 }}>
              as of {f.navAsOf || "unknown date"}
            </p>
          </div>
          <div className="w-28 shrink-0">
            <p className="mb-1 text-right text-[11px] font-semibold uppercase tracking-wide muted">Dividends</p>
            <DividendStrip history={f.dividendHistory} />
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t pt-3 text-sm" style={{ borderColor: "#edf3f2" }}>
          <div>
            <dt className="text-[11px] muted">FY {seasonFy}</dt>
            <dd className="font-bold tabular">{f.lastDividend == null ? "N/A" : fmtPct(f.lastDividend)}</dd>
          </div>
          <div>
            <dt className="text-[11px] muted">Avg. dividend</dt>
            <dd className="font-bold tabular">{f.avgDividend == null ? "N/A" : fmtPct(f.avgDividend)}</dd>
          </div>
          <div>
            <dt className="text-[11px] muted">Yearly fee</dt>
            <dd className="font-bold tabular">{f.ongoingFee == null ? "—" : fmtPct(f.ongoingFee)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-sm font-semibold" style={{ color: "#0f766e" }}>
          View details <span aria-hidden="true" className="inline-block transition group-hover:translate-x-1">→</span>
        </p>
      </div>
    </Tilt>
  );
}

const typeColors = {
  Equity: { background: "#fef3c7", color: "#78350f" },
  Balanced: { background: "#ccfbf1", color: "#134e4a" },
  Debt: { background: "#e0f2fe", color: "#0c4a6e" },
};

export function TypeBadge({ type }) {
  return (
    <span className="badge" style={typeColors[type] || { background: "#f1f5f9", color: "#334155" }}>
      {type}
    </span>
  );
}

function NavCell({ fund }) {
  const age = daysOld(fund.navAsOf);
  const stale = age != null && age > NAV_STALE_DAYS;
  return (
    <>
      <span className="font-bold tabular">{fund.nav.toFixed(2)}</span>
      <span className={"block whitespace-nowrap text-xs " + (stale ? "font-semibold" : "")} style={{ color: stale ? "#92400e" : "#475569" }}>
        {fund.navAsOf ? `as of ${fund.navAsOf}` : "date unknown"}
      </span>
    </>
  );
}

function Missing({ children }) {
  if (children) return <span className="text-xs muted">{children}</span>;
  return (
    <span className="muted" title="Not checked yet: ask the fund manager">
      —<span className="sr-only">Not checked yet</span>
    </span>
  );
}

const COLUMNS = [
  { key: "name", label: "Fund" },
  { key: "type", label: "Type" },
  { key: "nav", label: "NAV (Rs.)", numeric: true },
  { key: "lastDividend", label: "Last dividend", numeric: true },
  { key: "avgDividend", label: "Avg. dividend", numeric: true },
  { key: "ongoingFee", label: "Yearly fee", numeric: true },
  { key: "minSip", label: "Min. SIP", numeric: true },
];

export default function FundTable({ funds, sortBy, sortDir, onSort, seasonFy, view = "cards" }) {
  if (!funds.length) {
    return (
      <div className="card text-center muted">No funds match your search. Try another name or type.</div>
    );
  }

  return (
    <>
      {/* Cards: always on phones, and on larger screens when "Cards" view is chosen */}
      <ul className={"grid gap-4 sm:grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4 4xl:grid-cols-5 " + (view === "table" ? "md:hidden" : "")} aria-label="Funds">
        {funds.map((f) => (
          <li key={f.id}>
            <FundCard fund={f} seasonFy={seasonFy} />
          </li>
        ))}
      </ul>

      {/* Tablet / desktop: table */}
      <div className={"card hidden overflow-x-auto !p-0 " + (view === "table" ? "md:block" : "")}>
        <table className="table">
          <caption className="sr-only">
            Nepal open-end mutual funds offering SIPs. Select a column heading to sort.
          </caption>
          <thead>
            <tr>
              {COLUMNS.map((c) => {
                const active = sortBy === c.key;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={active ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                    className={c.numeric ? "!text-right" : ""}
                  >
                    <button
                      type="button"
                      onClick={() => onSort(c.key)}
                      className="inline-flex items-center gap-1 whitespace-nowrap font-bold uppercase"
                    >
                      {c.label}
                      <span aria-hidden="true">{active ? (sortDir === "asc" ? "↑" : "↓") : "↕"}</span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {funds.map((f) => (
              <tr key={f.id} className="hover:bg-teal-50/40">
                <td>
                  <Link to={`/fund/${f.id}`} className="font-semibold hover:underline" style={{ color: "#0b1f1e" }}>
                    {f.name}
                  </Link>
                  <span className="block text-xs muted">{f.amc}</span>
                </td>
                <td>
                  <TypeBadge type={f.type} />
                </td>
                <td className="text-right">
                  <NavCell fund={f} />
                </td>
                <td className="text-right tabular">
                  {f.lastDividend == null ? <Missing>N/A</Missing> : <span className="font-bold">{fmtPct(f.lastDividend)}</span>}
                  <span className="block text-xs muted">FY {seasonFy}</span>
                </td>
                <td className="text-right tabular">
                  {f.avgDividend == null ? (
                    <Missing>N/A</Missing>
                  ) : (
                    <>
                      <span className="font-bold">{fmtPct(f.avgDividend)}</span>
                      <span className="block text-xs muted">
                        {f.avgDividendYears} yr{f.avgDividendYears === 1 ? "" : "s"}
                      </span>
                    </>
                  )}
                </td>
                <td className="text-right tabular">{f.ongoingFee == null ? <Missing /> : fmtPct(f.ongoingFee)}</td>
                <td className="text-right tabular">{f.minSip == null ? <Missing /> : fmtNPR(f.minSip)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="border-t px-4 py-3 text-xs muted" style={{ borderColor: "#edf3f2" }}>
          — means we have not confirmed this on the fund manager’s own page yet. N/A means not
          declared or not available.
        </p>
      </div>
    </>
  );
}
