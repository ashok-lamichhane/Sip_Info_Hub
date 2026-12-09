// SIP maths. All projections assume a constant yearly return, compounded
// monthly, with each instalment paid at the start of the month (annuity due):
//   FV = P × [((1 + r)^n − 1) / r] × (1 + r)
// where P = monthly instalment, r = yearly rate ÷ 12, n = months.
// Real funds do not grow at a constant rate; these are illustrations only.

export function sipFutureValue(monthlyAmount, annualRatePct, months) {
  const r = annualRatePct / 100 / 12;
  if (r === 0) return monthlyAmount * months;
  return monthlyAmount * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
}

/** Monthly instalment needed to reach `goal` in `months` at `annualRatePct`. */
export function sipRequiredMonthly(goal, annualRatePct, months) {
  const factor = sipFutureValue(1, annualRatePct, months);
  return factor > 0 ? goal / factor : null;
}

/** Value after `years` of a lump sum growing at `annualRatePct`, compounded monthly. */
export function lumpSumFutureValue(amount, annualRatePct, months) {
  const r = annualRatePct / 100 / 12;
  return amount * Math.pow(1 + r, months);
}

export function sipYearlyBreakdown(monthlyAmount, annualRatePct, years) {
  const rows = [];
  for (let y = 1; y <= years; y++) {
    const invested = monthlyAmount * y * 12;
    const value = sipFutureValue(monthlyAmount, annualRatePct, y * 12);
    rows.push({ year: y, invested, value, gain: value - invested });
  }
  return rows;
}

/** Whole months from an ISO date to today (0 if in the future). */
export function monthsSince(isoDate, now = new Date()) {
  const start = new Date(isoDate);
  if (Number.isNaN(start.getTime())) return 0;
  return Math.max(0, (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth()));
}

export function fmtNPR(amount) {
  if (amount == null || !Number.isFinite(Number(amount))) return "—";
  return "Rs. " + Math.round(Number(amount)).toLocaleString("en-IN");
}

export function fmtPct(value, digits = 2) {
  if (value == null || !Number.isFinite(Number(value))) return "—";
  return `${Number(value).toFixed(digits)}%`;
}

/** Clamp a user-entered number into [min, max], falling back to `fallback`. */
export function clampNum(value, min, max, fallback) {
  const n = Number(value);
  if (value === "" || !Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
