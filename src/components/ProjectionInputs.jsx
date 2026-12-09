import React from "react";

/**
 * Shared inputs for SIP projections. The return rate is always the user's own
 * assumption: the site never picks a "expected return" for a fund.
 */
export default function ProjectionInputs({
  stacked = false, monthly, setMonthly, years, setYears, rate, setRate, monthlyLabel = "Monthly amount (Rs.)" }) {
  return (
    <div className={stacked ? "grid gap-5" : "grid gap-4 sm:grid-cols-3"}>
      <label>
        <span className="field-label">{monthlyLabel}</span>
        <input
          type="number"
          inputMode="numeric"
          min="100"
          step="100"
          value={monthly}
          onChange={(e) => setMonthly(e.target.value)}
          className="input"
        />
      </label>
      <label>
        <span className="field-label">Years: {years}</span>
        <input type="range" min="1" max="30" value={years} onChange={(e) => setYears(Number(e.target.value))} />
      </label>
      <label>
        <span className="field-label">Assumed yearly return (%)</span>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          max="30"
          step="0.5"
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          className="input"
        />
        <span className="field-hint">Your assumption, not a forecast. Try a few values.</span>
      </label>
    </div>
  );
}
