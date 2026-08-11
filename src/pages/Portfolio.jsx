import React, { useEffect, useMemo, useState } from "react";
import { loadHoldings, addHolding, removeHolding } from "../utils/portfolioStore";
import {
  sipInvestedTotal,
  monthsSince,
  fmtNPR,
  continueSipProjection,
} from "../utils/sipCalc";
import { capitalGainsTax, capitalGainsRateLabel } from "../utils/tax";
import AddHoldingForm from "../components/AddHoldingForm";
import StatCard from "../components/StatCard";
import useFundData from "../hooks/useFundData";
import { totalAverageReturn } from "../utils/nepaliFiscal";

const CONTINUE_HORIZONS = [5, 10, 20, 25];

export default function Portfolio() {
  const [holdings, setHoldings] = useState([]);
  const { funds, loading, sourceLabel } = useFundData();

  useEffect(() => {
    setHoldings(loadHoldings());
  }, []);

  function handleAdd(holding) {
    setHoldings(addHolding(holding));
  }

  function handleRemove(id) {
    setHoldings(removeHolding(id));
  }

  const fundLookup = useMemo(() => {
    const byId = new Map();
    const byTicker = new Map();
    funds.forEach((fund) => {
      byId.set(fund.id, fund);
      if (fund.ticker) byTicker.set(fund.ticker.toUpperCase(), fund);
    });
    return { byId, byTicker };
  }, [funds]);

  const rows = holdings
    .map((h) => {
      const fund =
        fundLookup.byId.get(h.fundId) ||
        fundLookup.byTicker.get(String(h.fundId || "").toUpperCase()) ||
        null;
      if (!fund) return null;

      const heldMonths = monthsSince(h.startDate);
      const invested = sipInvestedTotal(h.monthlyAmount, heldMonths);
      const hasUnits = h.units != null && Number(h.units) > 0 && fund.nav != null;
      const currentValue = hasUnits ? Number(h.units) * fund.nav : null;
      const gain = currentValue == null ? null : currentValue - invested;
      const tax = gain == null ? null : capitalGainsTax(gain, heldMonths);
      // Same fund-level total average as Dashboard / Fund Detail (all years since fund start).
      const rate = totalAverageReturn(fund);
      const projections =
        currentValue == null
          ? null
          : CONTINUE_HORIZONS.map((years) =>
              continueSipProjection({
                currentValue,
                monthlyAmount: h.monthlyAmount,
                annualRatePct: rate ?? 0,
                years,
              })
            );

      return {
        ...h,
        fund,
        heldMonths,
        invested,
        currentValue,
        gain,
        tax,
        rate,
        hasUnits,
        projections,
      };
    })
    .filter(Boolean);

  const valuedRows = rows.filter((r) => r.currentValue != null);
  const totals = valuedRows.reduce(
    (acc, r) => ({
      invested: acc.invested + r.invested,
      currentValue: acc.currentValue + r.currentValue,
    }),
    { invested: 0, currentValue: 0 }
  );
  const totalGain =
    valuedRows.length > 0 ? totals.currentValue - totals.invested : null;

  const portfolioProjections =
    valuedRows.length === 0
      ? null
      : CONTINUE_HORIZONS.map((years) => {
          const combined = valuedRows.reduce(
            (acc, row) => {
              const p = continueSipProjection({
                currentValue: row.currentValue,
                monthlyAmount: row.monthlyAmount,
                annualRatePct: row.rate ?? 0,
                years,
              });
              return {
                projectedValue: acc.projectedValue + p.projectedValue,
                futureInvested: acc.futureInvested + p.futureInvested,
                projectedGainFromNow: acc.projectedGainFromNow + p.projectedGainFromNow,
              };
            },
            { projectedValue: 0, futureInvested: 0, projectedGainFromNow: 0 }
          );
          return { years, ...combined };
        });

  return (
    <div className="page-shell max-w-5xl animate-fadeUp">
      <div>
        <p className="section-label">Unified tracker</p>
        <h1 className="mt-2 font-display text-3xl tracking-tight text-ink-950 sm:text-4xl">
          My Portfolio
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          See what you have earned so far from units × live NAV ({sourceLabel}), then estimate what
          continuing the same SIP could grow to in 5, 10, 20, or 25 years.
        </p>
      </div>

      {rows.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard
            label="Total invested"
            value={fmtNPR(rows.reduce((s, r) => s + r.invested, 0))}
            sub="Monthly SIP × months held"
          />
          <StatCard
            label="Current value"
            value={valuedRows.length ? fmtNPR(totals.currentValue) : "N/A"}
            tone={totalGain == null ? "neutral" : totalGain >= 0 ? "up" : "down"}
            sub={
              totalGain == null
                ? "Add units for accurate value"
                : `Earned till now: ${fmtNPR(totalGain)}`
            }
          />
        </div>
      )}

      {portfolioProjections ? (
        <div className="surface-card p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="font-display text-xl text-ink-950">If you continue investing</h2>
            <p className="mt-1 text-sm text-slate-600">
              Grows today’s NAV value, then adds your ongoing monthly SIPs. Uses each fund’s total
              average return till now (same figure as the dashboard).
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            {portfolioProjections.map((p) => (
              <div
                key={p.years}
                className="rounded-xl border border-brand-100 bg-brand-50/40 px-4 py-3"
              >
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-brand-800/70">
                  {p.years} years
                </div>
                <div className="mt-1 font-mono text-lg font-semibold text-ink-950">
                  {fmtNPR(p.projectedValue)}
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  Extra gain vs now:{" "}
                  <span className={p.projectedGainFromNow >= 0 ? "text-rupee-up" : "text-rupee-down"}>
                    {fmtNPR(p.projectedGainFromNow)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {loading ? (
        <div className="surface-card border-dashed p-5 text-sm text-slate-600">
          Loading verified fund NAVs for your portfolio…
        </div>
      ) : null}

      <AddHoldingForm onAdd={handleAdd} funds={funds} />

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-brand-300/60 bg-brand-50/50 p-10 text-center">
          <p className="font-display text-lg text-ink-900">No SIPs logged yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Add a SIP with fund, monthly amount, start date, and units held to see earnings till now
            and continue projections.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((r) => (
            <div key={r.id} className="surface-card p-5 transition hover:shadow-lift sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-display text-lg text-ink-950">{r.fund.name}</div>
                  <div className="mt-1 text-xs font-medium text-slate-500">
                    {fmtNPR(r.monthlyAmount)}/mo · started {r.startDate} · {r.heldMonths} months held
                    {r.hasUnits
                      ? ` · ${r.units} units · NAV Rs. ${Number(r.fund.nav).toFixed(2)}`
                      : " · units missing (value N/A)"}
                    {r.rate != null
                      ? ` · total average till now ${r.rate}%`
                      : " · total average till now 0%"}
                  </div>
                </div>
                <button
                  onClick={() => handleRemove(r.id)}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400 transition hover:bg-rose-50 hover:text-rupee-down"
                >
                  Remove
                </button>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-5">
                <Metric label="Invested till now" value={fmtNPR(r.invested)} />
                <Metric
                  label="Current value"
                  value={r.currentValue == null ? "N/A" : fmtNPR(r.currentValue)}
                />
                <Metric
                  label="Earned till now"
                  value={r.gain == null ? "N/A" : fmtNPR(r.gain)}
                  className={
                    r.gain == null ? "" : r.gain >= 0 ? "text-rupee-up" : "text-rupee-down"
                  }
                />
                <Metric
                  label="Total average till now"
                  value={`${Number(r.rate ?? 0).toFixed(2)}%`}
                  className="text-brand-700"
                />
                <div>
                  <Metric
                    label="Est. tax on gain"
                    value={r.tax == null ? "N/A" : fmtNPR(r.tax)}
                  />
                  {r.tax != null ? (
                    <div className="mt-0.5 text-[10px] font-medium text-slate-400">
                      {capitalGainsRateLabel(r.heldMonths)}
                    </div>
                  ) : null}
                </div>
              </div>

              {r.projections ? (
                <div className="mt-5">
                  <div className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                    If you continue this SIP
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-brand-100 text-left text-xs font-semibold uppercase tracking-[0.12em] text-brand-800/70">
                          <th className="px-2 py-2">Horizon</th>
                          <th className="px-2 py-2 text-right">Projected value</th>
                          <th className="px-2 py-2 text-right">Extra invested</th>
                          <th className="px-2 py-2 text-right">Extra gain vs now</th>
                        </tr>
                      </thead>
                      <tbody>
                        {r.projections.map((p) => (
                          <tr key={p.years} className="border-b border-slate-100 last:border-b-0">
                            <td className="px-2 py-2 font-semibold text-ink-900">{p.years} years</td>
                            <td className="px-2 py-2 text-right font-mono tabular text-brand-700">
                              {fmtNPR(p.projectedValue)}
                            </td>
                            <td className="px-2 py-2 text-right font-mono tabular text-slate-600">
                              {fmtNPR(p.futureInvested)}
                            </td>
                            <td
                              className={
                                "px-2 py-2 text-right font-mono tabular " +
                                (p.projectedGainFromNow >= 0 ? "text-rupee-up" : "text-rupee-down")
                              }
                            >
                              {fmtNPR(p.projectedGainFromNow)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}

      <p className="text-xs leading-relaxed text-slate-500">
        Stored only in this browser (localStorage). Current earnings use live NAV from {sourceLabel}.
        Continuations are estimates, not guarantees. Clearing browser data resets this list.
      </p>
    </div>
  );
}

function Metric({ label, value, className = "" }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</div>
      <div className={`mt-1 font-mono text-sm tabular ${className}`}>{value}</div>
    </div>
  );
}
