// Core SIP maths used across the app.
// Formula: M = P * ( ((1+r)^n - 1) / r ) * (1+r)
// where P = monthly investment, r = monthly rate, n = number of months.

export function sipMaturity(monthlyAmount, annualRatePct, months) {
  const r = annualRatePct / 100 / 12;
  if (r === 0) return monthlyAmount * months;
  const maturity = monthlyAmount * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
  return maturity;
}

export function sipInvestedTotal(monthlyAmount, months) {
  return monthlyAmount * months;
}

// Year-wise growth breakdown, useful for a chart.
export function sipYearlyBreakdown(monthlyAmount, annualRatePct, years) {
  const rows = [];
  for (let y = 1; y <= years; y++) {
    const months = y * 12;
    const invested = sipInvestedTotal(monthlyAmount, months);
    const value = sipMaturity(monthlyAmount, annualRatePct, months);
    rows.push({
      year: y,
      invested: Math.round(invested),
      value: Math.round(value),
      gain: Math.round(value - invested),
    });
  }
  return rows;
}

// Months elapsed between an ISO start date and today — used by the
// portfolio tracker to estimate current holding value from logged units.
export function monthsSince(isoDate) {
  const start = new Date(isoDate);
  const now = new Date();
  return Math.max(
    0,
    (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth())
  );
}

export function fmtNPR(amount) {
  return "Rs. " + Math.round(amount).toLocaleString("en-IN");
}

/**
 * Project portfolio if the investor keeps the same monthly SIP going.
 * Grows the current NAV-based value at the assumed annual rate, then adds
 * the future SIP contributions.
 */
export function continueSipProjection({
  currentValue,
  monthlyAmount,
  annualRatePct,
  years,
}) {
  const months = Math.max(0, Math.round(Number(years) * 12));
  const rate = Number(annualRatePct);
  const safeRate = Number.isFinite(rate) ? rate : 0;
  const corpus = Number(currentValue) > 0 ? Number(currentValue) : 0;
  const monthly = Number(monthlyAmount) > 0 ? Number(monthlyAmount) : 0;
  const monthlyRate = safeRate / 100 / 12;

  const grownCorpus =
    monthlyRate === 0 ? corpus : corpus * Math.pow(1 + monthlyRate, months);
  const futureSipValue = sipMaturity(monthly, safeRate, months);
  const projectedValue = grownCorpus + futureSipValue;
  const futureInvested = monthly * months;

  return {
    years,
    months,
    projectedValue,
    futureInvested,
    projectedGainFromNow: projectedValue - corpus - futureInvested,
  };
}
