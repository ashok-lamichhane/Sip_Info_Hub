import React from "react";
import { Link } from "react-router-dom";
import { fmtNPR, fmtPct } from "../utils/sipCalc";
import { daysOld, NAV_STALE_DAYS } from "../services/fundData";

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

export default function FundTable({ funds, sortBy, sortDir, onSort, seasonFy }) {
  if (!funds.length) {
    return (
      <div className="card text-center muted">No funds match your search. Try another name or type.</div>
    );
  }

  return (
    <>
      {/* Mobile: cards */}
      <ul className="grid gap-3 md:hidden" aria-label="Funds">
        {funds.map((f) => (
          <li key={f.id}>
            <Link
              to={`/fund/${f.id}`}
              className="card block !p-4 transition hover:border-teal-400"
              aria-label={`${f.name}, view details`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold leading-snug" style={{ color: "#0b1f1e" }}>
                    {f.name}
                  </p>
                  <p className="text-xs muted">{f.amc}</p>
                </div>
                <TypeBadge type={f.type} />
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
                <div>
                  <dt className="text-xs muted">NAV</dt>
                  <dd className="tabular">
                    <NavCell fund={f} />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs muted">Dividend {seasonFy}</dt>
                  <dd className="font-bold tabular">{f.lastDividend == null ? "N/A" : fmtPct(f.lastDividend)}</dd>
                </div>
                <div>
                  <dt className="text-xs muted">Yearly fee</dt>
                  <dd className="font-bold tabular">{f.ongoingFee == null ? "—" : fmtPct(f.ongoingFee)}</dd>
                </div>
              </dl>
            </Link>
          </li>
        ))}
      </ul>

      {/* Tablet / desktop: table */}
      <div className="card hidden overflow-x-auto !p-0 md:block">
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
