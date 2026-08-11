import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fmtNPR } from "../utils/sipCalc";
import useFundData from "../hooks/useFundData";
import { totalAverageReturn } from "../utils/nepaliFiscal";

const RISK_TO_TYPE = {
  Low: ["Debt"],
  Medium: ["Balanced", "Debt"],
  High: ["Equity", "Balanced"],
};

export default function Calculator() {
  const [goalAmount, setGoalAmount] = useState(1000000);
  const [years, setYears] = useState(10);
  const [risk, setRisk] = useState("Medium");
  const { funds, loading, sourceLabel } = useFundData();

  const eligibleTypes = RISK_TO_TYPE[risk];
  const candidates = useMemo(
    () => funds.filter((f) => eligibleTypes.includes(f.type)),
    [funds, eligibleTypes]
  );

  const recommendations = useMemo(() => {
    const safeYears = Math.max(1, Math.min(50, Math.round(Number(years)) || 1));
    const months = safeYears * 12;

    return candidates
      .map((f) => {
        const rate = totalAverageReturn(f);
        if (rate == null) {
          return { fund: f, rate: null, requiredMonthly: null };
        }
        const r = rate / 100 / 12;
        const factor = r === 0 ? months : ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
        const requiredMonthly = goalAmount / factor;
        const totalInvested = requiredMonthly * months;
        return { fund: f, rate, requiredMonthly, totalInvested };
      })
      .sort((a, b) => {
        if (a.requiredMonthly == null && b.requiredMonthly == null) {
          return a.fund.name.localeCompare(b.fund.name);
        }
        if (a.requiredMonthly == null) return 1;
        if (b.requiredMonthly == null) return -1;
        return a.requiredMonthly - b.requiredMonthly;
      });
  }, [candidates, goalAmount, years]);

  const displayYears = Math.max(1, Math.min(50, Math.round(Number(years)) || 1));

  return (
    <div className="page-shell max-w-4xl animate-fadeUp">
      <div>
        <p className="section-label">Goal-based planning</p>
        <h1 className="mt-2 font-display text-3xl tracking-tight text-ink-950 sm:text-4xl">
          Goal Calculator
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          Uses each fund’s total average return till now from {sourceLabel}. Funds without a
          verified return show N/A.
        </p>
      </div>

      <div className="surface-card grid gap-5 p-5 sm:grid-cols-3 sm:p-6">
        <label className="text-sm">
          <span className="section-label mb-1.5 block">Goal amount (Rs.)</span>
          <input
            type="number"
            min="10000"
            step="1000"
            value={goalAmount}
            onChange={(e) => setGoalAmount(Number(e.target.value))}
            className="input-field font-mono"
          />
        </label>
        <label className="text-sm">
          <span className="section-label mb-1.5 block">Time horizon (years)</span>
          <input
            type="number"
            min="1"
            max="50"
            step="1"
            value={years}
            onChange={(e) => setYears(e.target.value === "" ? "" : Number(e.target.value))}
            className="input-field font-mono"
            required
          />
        </label>
        <label className="text-sm">
          <span className="section-label mb-1.5 block">Risk appetite</span>
          <select
            value={risk}
            onChange={(e) => setRisk(e.target.value)}
            className="input-field"
          >
            <option value="Low">Low — capital preservation</option>
            <option value="Medium">Medium — balanced growth</option>
            <option value="High">High — maximize growth</option>
          </select>
        </label>
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-xl text-ink-950">
          To reach {fmtNPR(goalAmount)} in {displayYears} years
        </h2>
        {loading ? (
          <div className="surface-card border-dashed p-5 text-sm text-slate-600">
            Loading verified fund data…
          </div>
        ) : null}
        {!loading && recommendations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-brand-300/60 bg-brand-50/50 p-8 text-center text-sm text-slate-600">
            No funds match this risk profile right now. Try a different risk level.
          </div>
        ) : null}
        {recommendations.map(({ fund, rate, requiredMonthly, totalInvested }, i) => (
          <div
            key={fund.id}
            className={
              "grid items-center gap-3 rounded-2xl border p-4 transition sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] sm:gap-4 sm:p-5 " +
              (i === 0 && requiredMonthly != null
                ? "border-gold-500/50 bg-gradient-to-r from-gold-400/15 via-white to-brand-50 shadow-soft ring-1 ring-gold-400/20"
                : "border-brand-900/10 bg-white/80 hover:border-brand-300 hover:shadow-soft")
            }
          >
            <div>
              {i === 0 && requiredMonthly != null && (
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-600">
                  Lowest monthly SIP
                </div>
              )}
              <Link
                to={`/fund/${fund.id}`}
                className="font-semibold text-ink-950 transition hover:text-brand-700"
              >
                {fund.name}
              </Link>
              <div className="mt-0.5 text-xs text-slate-500">
                {fund.type} ·{" "}
                {rate == null ? "return N/A" : `total average ${rate}% p.a.`} · min SIP{" "}
                {fmtNPR(fund.minSip)}
                {fund.nav != null ? ` · NAV ${Number(fund.nav).toFixed(2)}` : ""}
              </div>
            </div>
            <div className="sm:text-center">
              <div className="font-mono text-lg font-semibold text-ink-950">
                {totalInvested == null ? "N/A" : fmtNPR(totalInvested)}
              </div>
              <div className="text-xs font-medium text-slate-500">total invested</div>
            </div>
            <div className="text-right">
              <div className="font-mono text-xl font-semibold text-ink-950">
                {requiredMonthly == null ? "N/A" : fmtNPR(requiredMonthly)}
              </div>
              <div className="text-xs font-medium text-slate-500">
                {requiredMonthly == null ? "no verified return" : "per month"}
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs leading-relaxed text-slate-500">
        Monthly amounts use each fund’s total average return till now. These are estimates, not
        guarantees.
      </p>
    </div>
  );
}
