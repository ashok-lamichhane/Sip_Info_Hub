import React, { useEffect, useRef, useState } from "react";
import { funds as seedFunds } from "../data/funds";

function pickBestNavFundId(funds) {
  let best = null;
  for (const fund of funds) {
    if (fund.nav == null || !Number.isFinite(Number(fund.nav))) continue;
    if (!best || Number(fund.nav) > Number(best.nav)) best = fund;
  }
  return best?.id ?? funds[0]?.id ?? "";
}

export default function AddHoldingForm({ onAdd, funds = seedFunds }) {
  const availableFunds = funds.length ? funds : seedFunds;
  const userPickedFund = useRef(false);
  const [fundId, setFundId] = useState(() => pickBestNavFundId(availableFunds));
  const [monthlyAmount, setMonthlyAmount] = useState(1000);
  const [units, setUnits] = useState("");
  const [startDate, setStartDate] = useState("2026-01-01");

  function handleSubmit(e) {
    e.preventDefault();
    if (!fundId) return;
    const parsedUnits = Number(units);
    if (units === "" || !Number.isFinite(parsedUnits) || parsedUnits <= 0) {
      window.alert("Please enter units held (any positive number, e.g. 82.4 or 100).");
      return;
    }
    onAdd({
      fundId,
      monthlyAmount: Number(monthlyAmount),
      units: parsedUnits,
      startDate,
    });
    setUnits("");
  }

  useEffect(() => {
    const bestId = pickBestNavFundId(availableFunds);
    if (!availableFunds.some((fund) => fund.id === fundId)) {
      userPickedFund.current = false;
      setFundId(bestId);
      return;
    }
    if (!userPickedFund.current && bestId && fundId !== bestId) {
      setFundId(bestId);
    }
  }, [availableFunds, fundId]);

  return (
    <form onSubmit={handleSubmit} className="surface-card space-y-5 p-6">
      <div>
        <h2 className="font-display text-xl text-ink-950">Add an active SIP</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          <span className="section-label mb-1.5 block">Fund</span>
          <select
            value={fundId}
            onChange={(e) => {
              userPickedFund.current = true;
              setFundId(e.target.value);
            }}
            className="input-field"
            disabled={!availableFunds.length}
          >
            {availableFunds.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} {f.nav != null ? `(NAV ${Number(f.nav).toFixed(2)})` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="section-label mb-1.5 block">Monthly amount (Rs.)</span>
          <input
            type="number"
            min="1"
            step="any"
            value={monthlyAmount}
            onChange={(e) => setMonthlyAmount(e.target.value)}
            className="input-field font-mono"
            required
          />
        </label>
        <label className="text-sm">
          <span className="section-label mb-1.5 block">Units held (required)</span>
          <input
            type="number"
            min="0"
            step="any"
            value={units}
            onChange={(e) => setUnits(e.target.value)}
            placeholder="e.g. 82.4 or 1500"
            className="input-field font-mono"
            required
          />
        </label>
        <label className="text-sm">
          <span className="section-label mb-1.5 block">SIP start date</span>
          <input
            type="date"
            value={startDate}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setStartDate(e.target.value)}
            className="input-field font-mono"
            required
          />
        </label>
      </div>
      <button type="submit" className="btn-primary">
        Add to portfolio
      </button>
    </form>
  );
}
