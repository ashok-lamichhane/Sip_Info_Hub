import React, { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import NavChart from "../components/NavChart";
import StatCard from "../components/StatCard";
import { sipMaturity, sipInvestedTotal, fmtNPR } from "../utils/sipCalc";
import useFundData from "../hooks/useFundData";
import { adYearToNepaliFiscalYear, getNepaliFiscalYear, totalAverageReturn } from "../utils/nepaliFiscal";

export default function FundDetail() {
  const { id } = useParams();
  const { funds, loading } = useFundData();
  const fund = useMemo(
    () =>
      funds.find((item) => item.id === id) ||
      funds.find((item) => item.ticker?.toLowerCase() === String(id).toLowerCase()),
    [funds, id]
  );
  const [monthly, setMonthly] = useState(2000);
  const [years, setYears] = useState(10);
  const [assumedRate, setAssumedRate] = useState("");

  if (loading && !fund) {
    return (
      <div className="page-shell max-w-3xl text-center">
        <p className="text-slate-600">Loading fund details…</p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-base font-bold text-brand-800 shadow-sm transition hover:border-brand-400 hover:bg-brand-50"
        >
          <span className="text-xl leading-none" aria-hidden>
            ←
          </span>
          ALL FUND
        </Link>
      </div>
    );
  }

  if (!fund) {
    return (
      <div className="page-shell max-w-3xl text-center">
        <p className="text-slate-600">Fund not found.</p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-base font-bold text-brand-800 shadow-sm transition hover:border-brand-400 hover:bg-brand-50"
        >
          <span className="text-xl leading-none" aria-hidden>
            ←
          </span>
          ALL FUND
        </Link>
      </div>
    );
  }

  const verifiedRate = totalAverageReturn(fund);
  const usingVerifiedRate =
    !(assumedRate !== "" && Number.isFinite(Number(assumedRate))) && verifiedRate != null;
  const rate =
    assumedRate !== "" && Number.isFinite(Number(assumedRate))
      ? Number(assumedRate)
      : verifiedRate;
  const canProject = rate != null && Number.isFinite(rate);
  const months = years * 12;
  const maturity = canProject ? sipMaturity(monthly, rate, months) : null;
  const invested = sipInvestedTotal(monthly, months);
  const gain = maturity == null ? null : maturity - invested;
  const abovePar = fund.nav != null && fund.nav >= fund.parValue;
  const dividendHistory = getDividendHistory(fund);
  const totalAvg = totalAverageReturn(fund);
  const fiscalYear = getNepaliFiscalYear();
  const rateLabel =
    rate == null
      ? null
      : usingVerifiedRate
        ? `${rate} (Total Average %)`
        : `${rate}%`;

  return (
    <div className="page-shell max-w-5xl animate-fadeUp">
      <Link
        to="/"
        className="mb-2 inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-base font-bold uppercase tracking-[0.08em] text-brand-800 shadow-sm transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-900"
      >
        <span className="text-xl leading-none" aria-hidden>
          ←
        </span>
        ALL FUND
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl tracking-tight text-ink-950 sm:text-4xl">
            {fund.name}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {fund.amc} · {fund.ticker} · {fund.type} fund
            {fund.navAsOf ? ` · NAV as of ${fund.navAsOf}` : ""}
          </p>
        </div>
        <span
          className={
            "rounded-xl border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] " +
            (fund.nav == null
              ? "border-slate-200 bg-slate-50 text-slate-600"
              : abovePar
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-amber-200 bg-amber-50 text-amber-800")
          }
        >
          {fund.nav == null
            ? "NAV N/A"
            : `${abovePar ? "Above par" : "Below par"} · NAV Rs. ${fund.nav.toFixed(2)}`}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard
          label={`Return (${fund.returns?.seasonFy || fiscalYear})`}
          value={fund.returns?.["1y"] != null ? `${fund.returns["1y"]}%` : "N/A"}
          tone={fund.returns?.["1y"] == null ? "neutral" : fund.returns["1y"] >= 0 ? "up" : "down"}
          sub="FY cash dividend return"
        />
        <StatCard
          label="Total Average till now"
          value={totalAvg != null ? `${totalAvg}%` : "0%"}
          sub="All years since fund start · N/A counted as 0"
        />
        <StatCard
          label="Expense Ratio"
          value={fund.expenseRatio == null ? "—" : `${fund.expenseRatio}%`}
        />
        <StatCard label="Min. SIP" value={fmtNPR(fund.minSip)} />
      </div>

      <div className="surface-card p-5 sm:p-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="font-display text-xl text-ink-950">NAV checkpoints</h2>
          <span className="section-label">Verified points only</span>
        </div>
        {fund.navHistory?.length ? (
          <NavChart history={fund.navHistory} parValue={fund.parValue} />
        ) : (
          <p className="text-sm text-slate-600">N/A — no verified NAV history points available.</p>
        )}
      </div>

      <div className="surface-card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-ink-950">Dividend history</h2>
            <p className="mt-1 text-sm text-slate-600">
              Only years after this SIP was formed. Years with no payout show 0%. Current FY shows
              N/A until the fund declares.
            </p>
          </div>
          <span className="section-label">By fiscal year</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-100 text-left text-xs font-semibold uppercase tracking-[0.14em] text-brand-800/70">
                <th className="px-3 py-2.5">Fiscal year</th>
                <th className="px-3 py-2.5 text-right">Dividend %</th>
                <th className="px-3 py-2.5 text-right">Payout type</th>
              </tr>
            </thead>
            <tbody>
              {dividendHistory.map((entry) => {
                const fyLabel = entry.fyLabel || adYearToNepaliFiscalYear(entry.year);
                const pending = entry.status === "pending" || entry.dividendPct == null;
                const none = entry.status === "none" || entry.dividendPct === 0;
                return (
                  <tr key={entry.year} className="border-b border-slate-100 last:border-b-0">
                    <td className="px-3 py-2.5 font-semibold text-ink-900">{fyLabel}</td>
                    <td className="px-3 py-2.5 text-right font-mono tabular font-semibold text-brand-700">
                      {pending ? "N/A" : `${Number(entry.dividendPct).toFixed(2)}%`}
                    </td>
                    <td className="px-3 py-2.5 text-right text-xs text-slate-600">
                      {pending
                        ? entry.type || "Not declared yet"
                        : none
                          ? "No dividend"
                          : entry.type}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dark-panel sm:p-7">
        <h2 className="font-display text-xl text-white">SIP projection for {fund.ticker}</h2>
        <p className="mt-1 text-sm" style={{ color: "#d7f5f0" }}>
          Uses the fund’s total average return till now when available. Otherwise enter your own
          assumed rate — we will not invent one.
        </p>
        <div className="mb-6 mt-5 grid gap-4 sm:grid-cols-3">
          <label className="text-sm">
            <span
              className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em]"
              style={{ color: "#9fe0d6" }}
            >
              Monthly amount (Rs.)
            </span>
            <input
              type="number"
              min={fund.minSip || 500}
              step="100"
              value={monthly}
              onChange={(e) => setMonthly(Number(e.target.value))}
              className="w-full rounded-xl px-3 py-2.5 font-mono text-white outline-none"
              style={{
                border: "1px solid rgba(255,255,255,0.25)",
                background: "rgba(0,0,0,0.22)",
              }}
            />
          </label>
          <label className="text-sm">
            <span
              className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em]"
              style={{ color: "#9fe0d6" }}
            >
              Time horizon — {years} years
            </span>
            <input
              type="range"
              min="1"
              max="20"
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="mt-3 w-full"
            />
          </label>
          <label className="text-sm">
            <span
              className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em]"
              style={{ color: "#9fe0d6" }}
            >
              Assumed annual return %
            </span>
            <input
              type="number"
              step="0.1"
              value={assumedRate}
              onChange={(e) => setAssumedRate(e.target.value)}
              placeholder={verifiedRate != null ? String(verifiedRate) : "Required (N/A verified)"}
              className="w-full rounded-xl px-3 py-2.5 font-mono text-white outline-none"
              style={{
                border: "1px solid rgba(255,255,255,0.25)",
                background: "rgba(0,0,0,0.22)",
              }}
            />
            {usingVerifiedRate ? (
              <span className="mt-1.5 block text-xs" style={{ color: "#9fe0d6" }}>
                {verifiedRate} (Total Average %)
              </span>
            ) : null}
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div
            className="rounded-xl p-4"
            style={{ border: "1px solid rgba(255,255,255,0.18)", background: "rgba(0,0,0,0.18)" }}
          >
            <div className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "#9fe0d6" }}>
              Invested
            </div>
            <div className="mt-1 font-mono text-xl text-white">{fmtNPR(invested)}</div>
          </div>
          <div
            className="rounded-xl p-4"
            style={{ border: "1px solid rgba(232,184,74,0.45)", background: "rgba(232,184,74,0.12)" }}
          >
            <div className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "#e8b84a" }}>
              Projected value
            </div>
            <div className="mt-1 font-mono text-xl" style={{ color: "#e8b84a" }}>
              {maturity == null ? "N/A" : fmtNPR(maturity)}
            </div>
          </div>
          <div
            className="rounded-xl p-4"
            style={{ border: "1px solid rgba(52,211,153,0.4)", background: "rgba(16,185,129,0.12)" }}
          >
            <div className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "#6ee7b7" }}>
              Projected gain
            </div>
            <div className="mt-1 font-mono text-xl" style={{ color: "#6ee7b7" }}>
              {gain == null ? "N/A" : fmtNPR(gain)}
            </div>
          </div>
        </div>
        <p className="mt-5 text-xs leading-relaxed" style={{ color: "#9fe0d6" }}>
          {canProject
            ? `Projection uses ${rateLabel} annual return. This is an estimate, not a guarantee.`
            : "Projection is N/A until a verified return exists or you enter an assumed annual return %."}
        </p>
      </div>
    </div>
  );
}

function getDividendHistory(fund) {
  if (Array.isArray(fund.dividendHistory) && fund.dividendHistory.length > 0) {
    return fund.dividendHistory;
  }
  return [];
}
