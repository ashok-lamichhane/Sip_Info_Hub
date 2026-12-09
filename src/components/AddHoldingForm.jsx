import React, { useState } from "react";

const today = () => new Date().toISOString().slice(0, 10);

export default function AddHoldingForm({ onAdd, funds }) {
  const [fundId, setFundId] = useState("");
  const [monthlyAmount, setMonthlyAmount] = useState(1000);
  const [units, setUnits] = useState("");
  const [startDate, setStartDate] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const u = Number(units);
    const amt = Number(monthlyAmount);
    if (!fundId) return setError("Choose a fund.");
    if (!Number.isFinite(amt) || amt <= 0) return setError("Enter your monthly SIP amount.");
    if (!startDate || startDate > today()) return setError("Enter the date your SIP started (not in the future).");
    if (!Number.isFinite(u) || u <= 0) return setError("Enter the units you hold. You can see them in MeroShare.");
    setError("");
    onAdd({ fundId, monthlyAmount: amt, units: u, startDate });
    setUnits("");
  }

  return (
    <form onSubmit={handleSubmit} className="card flex flex-col gap-4" noValidate aria-labelledby="add-title">
      <h2 id="add-title" className="h2">Add a SIP you hold</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="field-label">Fund</span>
          <select value={fundId} onChange={(e) => setFundId(e.target.value)} className="input" disabled={!funds.length}>
            <option value="">{funds.length ? "Choose a fund" : "Loading funds…"}</option>
            {funds.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="field-label">Monthly amount (Rs.)</span>
          <input
            type="number"
            inputMode="numeric"
            min="1"
            step="any"
            value={monthlyAmount}
            onChange={(e) => setMonthlyAmount(e.target.value)}
            className="input"
          />
        </label>
        <label>
          <span className="field-label">Units you hold</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={units}
            onChange={(e) => setUnits(e.target.value)}
            placeholder="e.g. 1,250.5"
            className="input"
          />
          <span className="field-hint">Shown in MeroShare or your fund manager’s statement.</span>
        </label>
        <label>
          <span className="field-label">SIP start date</span>
          <input type="date" value={startDate} max={today()} onChange={(e) => setStartDate(e.target.value)} className="input" />
        </label>
      </div>
      {error ? (
        <p className="text-sm font-semibold" style={{ color: "#b91c1c" }} role="alert">
          {error}
        </p>
      ) : null}
      <div>
        <button type="submit" className="btn-primary">
          Add SIP
        </button>
      </div>
    </form>
  );
}
