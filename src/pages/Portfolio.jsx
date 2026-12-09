import React, { useEffect, useState } from "react";
import { loadHoldings, addHolding, removeHolding } from "../utils/portfolioStore";
import { monthsSince, fmtNPR, sipFutureValue, lumpSumFutureValue, clampNum } from "../utils/sipCalc";
import AddHoldingForm from "../components/AddHoldingForm";
import Disclaimer from "../components/Disclaimer";
import ExternalLink from "../components/ExternalLink";
import useFundData from "../hooks/useFundData";
import { TAX_NOTES, TAX_SOURCES, TAX_NOTES_CHECKED_ON } from "../data/taxInfo";

const HORIZONS = [5, 10, 20];

function Metric({ label, value, tone }) {
  const color = tone === "up" ? "#047857" : tone === "down" ? "#b91c1c" : "#0b1f1e";
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide muted">{label}</div>
      <div className="mt-0.5 font-bold tabular" style={{ color }}>{value}</div>
    </div>
  );
}

export default function Portfolio() {
  const [holdings, setHoldings] = useState([]);
  const [rate, setRate] = useState(8);
  const { funds, loading } = useFundData();

  useEffect(() => setHoldings(loadHoldings()), []);

  const r = clampNum(rate, 0, 30, 0);
  const byId = new Map(funds.map((f) => [f.id, f]));

  const rows = holdings.map((h) => {
    const fund = byId.get(h.fundId) || byId.get(String(h.fundId).toLowerCase()) || null;
    const months = monthsSince(h.startDate);
    // Instalments paid so far, counting the first one on the start date.
    const invested = Number(h.monthlyAmount) * (months + 1);
    const value = fund ? Number(h.units) * fund.nav : null;
    return { ...h, fund, months, invested, value, gain: value == null ? null : value - invested };
  });

  const valued = rows.filter((x) => x.value != null);
  const totalInvested = valued.reduce((s, x) => s + x.invested, 0);
  const totalValue = valued.reduce((s, x) => s + x.value, 0);
  const totalMonthly = valued.reduce((s, x) => s + Number(x.monthlyAmount), 0);

  return (
    <div className="page max-w-5xl">
      <header>
        <p className="eyebrow">Tracker</p>
        <h1 className="h1 mt-1">My SIPs</h1>
        <p className="lead mt-2">
          Keep all your SIPs in one place. Value = your units × the latest NAV we have. Saved only in
          this browser: nothing is sent to any server.
        </p>
      </header>

      {valued.length ? (
        <section className="grid gap-3 sm:grid-cols-3" aria-label="Totals">
          <div className="stat">
            <div className="stat-label">Estimated amount put in</div>
            <div className="stat-value">{fmtNPR(totalInvested)}</div>
            <div className="stat-sub">Monthly amount × instalments since start</div>
          </div>
          <div className="stat">
            <div className="stat-label">Value at latest NAV</div>
            <div className="stat-value">{fmtNPR(totalValue)}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Gain / loss</div>
            <div className="stat-value" style={{ color: totalValue - totalInvested >= 0 ? "#047857" : "#b91c1c" }}>
              {fmtNPR(totalValue - totalInvested)}
            </div>
            <div className="stat-sub">Before exit load and tax</div>
          </div>
        </section>
      ) : null}

      <AddHoldingForm onAdd={(h) => setHoldings(addHolding(h))} funds={funds} />

      {loading ? <p className="muted" role="status">Loading latest NAVs…</p> : null}

      {rows.length === 0 ? (
        <div className="card text-center">
          <p className="font-semibold">No SIPs added yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm muted">
            Add a fund, your monthly amount, start date and units held to see its value today.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3" aria-label="Your SIPs">
          {rows.map((x) => (
            <li key={x.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{x.fund ? x.fund.name : `Unknown fund (${x.fundId})`}</p>
                  <p className="text-xs muted">
                    {fmtNPR(x.monthlyAmount)}/month · since {x.startDate} ({x.months} months) · {x.units} units
                    {x.fund ? ` · NAV Rs. ${x.fund.nav.toFixed(2)} as of ${x.fund.navAsOf || "unknown date"}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setHoldings(removeHolding(x.id))}
                  className="btn-secondary !min-h-0 !py-1.5 text-xs"
                  aria-label={`Remove ${x.fund ? x.fund.name : "this SIP"}`}
                >
                  Remove
                </button>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                <Metric label="Put in (est.)" value={fmtNPR(x.invested)} />
                <Metric label="Value now" value={x.value == null ? "—" : fmtNPR(x.value)} />
                <Metric
                  label="Gain / loss"
                  value={x.gain == null ? "—" : fmtNPR(x.gain)}
                  tone={x.gain == null ? null : x.gain >= 0 ? "up" : "down"}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {valued.length ? (
        <section className="card" aria-labelledby="cont-title">
          <h2 id="cont-title" className="h2">If you keep going</h2>
          <p className="mt-1 text-sm muted">
            Today’s value plus your current monthly SIPs ({fmtNPR(totalMonthly)}), grown at a steady rate
            you choose. An illustration, not a forecast.
          </p>
          <label className="mt-4 block max-w-xs">
            <span className="field-label">Assumed yearly return (%)</span>
            <input type="number" inputMode="decimal" min="0" max="30" step="0.5" value={rate} onChange={(e) => setRate(e.target.value)} className="input" />
          </label>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {HORIZONS.map((y) => {
              const months = y * 12;
              const projected = lumpSumFutureValue(totalValue, r, months) + sipFutureValue(totalMonthly, r, months);
              return (
                <div key={y} className="stat">
                  <div className="stat-label">In {y} years</div>
                  <div className="stat-value">{fmtNPR(projected)}</div>
                  <div className="stat-sub">You would add {fmtNPR(totalMonthly * months)}</div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="card" aria-labelledby="tax-title">
        <h2 id="tax-title" className="h2">Tax and charges when you sell</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm muted">
          {TAX_NOTES.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs muted">
          Checked {TAX_NOTES_CHECKED_ON}. Sources:{" "}
          {TAX_SOURCES.map((s, i) => (
            <span key={s.url}>
              {i ? "; " : ""}
              <ExternalLink href={s.url}>{s.name}</ExternalLink>
            </span>
          ))}
          .
        </p>
      </section>

      <Disclaimer />
    </div>
  );
}
