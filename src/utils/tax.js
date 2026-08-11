// Nepal Income Tax Act 2058 — capital gains & dividend tax on mutual fund
// units. Rates as commonly published by AMCs; verify against the current
// Finance Act / your fund's KIM before relying on this for filing.

export function capitalGainsTax(gainAmount, holdingMonths) {
  if (gainAmount <= 0) return 0;
  const rate = holdingMonths >= 12 ? 0.05 : 0.10;
  return gainAmount * rate;
}

export function dividendTax(dividendAmount) {
  return dividendAmount * 0.05;
}

export function capitalGainsRateLabel(holdingMonths) {
  return holdingMonths >= 12 ? "5% (held over 1 year)" : "10% (held under 1 year)";
}
