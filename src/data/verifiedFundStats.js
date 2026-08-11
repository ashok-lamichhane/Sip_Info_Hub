/**
 * Verified cash-dividend overlay for Nepal open-end SIP funds.
 * NAV still comes from the live ShareSansar feed.
 *
 * Dividend % = cash dividend of par (including tax where announced).
 * null = current FY not declared yet (N/A)
 * 0 = year completed with verified no dividend
 * Missing year keys are NEVER invented as 0 — they show N/A until verified.
 *
 * Runtime overlay is loaded from /dividends.json (refreshed with fund data).
 */

/** Fallback seed used before /dividends.json loads */
export const verifiedDividendsByTicker = {
  NIBLSF: { 2076: 8.25, 2077: 50, 2078: 7.2, 2079: 4, 2080: 0, 2081: 7, 2082: null },
  // SSIS — Siddhartha Capital official:
  // FAQ allotment 07 Shrawan 2078; annual report nil dividends through Ashadh 2082;
  // AMC notices: 8% (2081/82), 3% (2082/83). Never show pre-launch years.
  SSIS: { 2078: 0, 2079: 0, 2080: 0, 2081: 8, 2082: 3 },
  KSLY: { 2079: 6, 2080: 10.5, 2081: 8.88, 2082: 4.7 },
  NADDF: { 2077: 10, 2078: 6, 2079: 10, 2080: 10, 2081: 5.55, 2082: null },
  NFCF: { 2079: 0, 2080: 5, 2081: 9, 2082: null },
  NMBSBF: { 2076: 0, 2077: 0, 2078: 0, 2079: 12.5, 2080: 13, 2081: 4.27, 2082: 5.25 },
  SLK: { 2077: 0, 2078: 0, 2079: 10.5, 2080: 7.5, 2081: 16, 2082: null },
  NI31: { 2078: 0, 2079: 0, 2080: 0, 2081: 0, 2082: null },
  ELIS: { 2080: 0, 2081: 0, 2082: null },
  PSIS: { 2081: 0, 2082: null },
  CSBY: { 2081: 0, 2082: null },
  SFF: { 2080: 0, 2081: 0, 2082: null },
  MSIP: { 2082: null },
  GSYA: { 2081: 0, 2082: null },
};

let runtimeDividendsByTicker = null;

export const verifiedExpenseByTicker = {
  SSIS: 1.7,
  NADDF: 1.7,
  NIBLSF: 1.47,
  KSLY: 1.72,
  NFCF: 1.7,
  NMBSBF: 2.12,
  SLK: 1.64,
  PSIS: 2.0,
  SFF: 1.82,
  CSBY: 2.0,
  ELIS: 2.0,
  MSIP: 2.0,
  GSYA: 2.0,
  NI31: 2.0,
};

export function getDividendSeasonFyStart(date = new Date()) {
  const adYear = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const afterFyTurn = month > 6 || (month === 6 && day >= 16);
  return afterFyTurn ? adYear + 56 : adYear + 55;
}

export function formatFyLabel(startBs) {
  const endShort = String((Number(startBs) + 1) % 100).padStart(2, "0");
  return `${startBs}/${endShort}`;
}

function normalizeDividendMap(rawMap) {
  const out = {};
  if (!rawMap || typeof rawMap !== "object") return out;
  for (const [key, value] of Object.entries(rawMap)) {
    const fy = Number(key);
    if (!Number.isFinite(fy)) continue;
    if (value == null || value === "") {
      out[fy] = null;
      continue;
    }
    const n = Number(value);
    out[fy] = Number.isFinite(n) ? n : null;
  }
  return out;
}

/** Apply overlay from /dividends.json (daily refresh path). */
export function setDividendOverlay(byTicker) {
  if (!byTicker || typeof byTicker !== "object") {
    runtimeDividendsByTicker = null;
    return;
  }
  const next = {};
  for (const [ticker, map] of Object.entries(byTicker)) {
    next[String(ticker).toUpperCase()] = normalizeDividendMap(map);
  }
  runtimeDividendsByTicker = next;
}

export function getDividendMap(ticker) {
  const symbol = String(ticker || "").toUpperCase();
  return (
    runtimeDividendsByTicker?.[symbol] ||
    verifiedDividendsByTicker[symbol] ||
    {}
  );
}

function resolveLaunchFyStart(ticker, explicitLaunchFy) {
  if (typeof explicitLaunchFy === "number" && Number.isFinite(explicitLaunchFy)) {
    return explicitLaunchFy;
  }
  const map = getDividendMap(ticker);
  const keys = Object.keys(map).map(Number).filter(Number.isFinite);
  return keys.length ? Math.min(...keys) : getDividendSeasonFyStart();
}

/**
 * All-time dividend rows from fund establishment through current dividend season.
 * Years before the SIP/fund was formed are omitted (never show pre-launch FYs).
 * Unverified years show N/A — never invent 0%.
 */
export function buildDividendHistory(ticker, date = new Date(), launchedBsFyStart) {
  const symbol = String(ticker || "").toUpperCase();
  const map = getDividendMap(symbol);
  const seasonStart = getDividendSeasonFyStart(date);
  const launchStart = Math.min(resolveLaunchFyStart(symbol, launchedBsFyStart), seasonStart);

  const years = [];
  for (let fyStart = seasonStart; fyStart >= launchStart; fyStart -= 1) {
    // Hard guard: never emit a row before the SIP was formed.
    if (fyStart < launchStart) continue;
    years.push(fyStart);
  }

  return years.map((fyStart) => {
    // Ignore any stale pre-launch keys that may exist in overlay data.
    if (fyStart < launchStart) {
      return null;
    }
    const hasKey = Object.prototype.hasOwnProperty.call(map, fyStart);
    const raw = hasKey ? map[fyStart] : null;

    if (raw == null) {
      return {
        year: fyStart,
        fyLabel: formatFyLabel(fyStart),
        dividendPct: null,
        dividend: null,
        status: "pending",
        type: fyStart === seasonStart ? "Not declared yet" : "Unverified",
      };
    }

    if (raw === 0) {
      return {
        year: fyStart,
        fyLabel: formatFyLabel(fyStart),
        dividendPct: 0,
        dividend: 0,
        status: "none",
        type: "No dividend",
      };
    }

    return {
      year: fyStart,
      fyLabel: formatFyLabel(fyStart),
      dividendPct: raw,
      dividend: raw / 10,
      status: "declared",
      type: "Cash dividend",
    };
  }).filter(Boolean);
}

export function latestSeasonReturn(ticker, date = new Date()) {
  const seasonStart = getDividendSeasonFyStart(date);
  const map = getDividendMap(ticker);
  if (!Object.prototype.hasOwnProperty.call(map, seasonStart)) return null;
  return map[seasonStart];
}

/**
 * Total average dividend % from fund/SIP start through the current season.
 * N/A (undeclared) years count as 0. Optional fromFyStart clamps the window
 * (e.g. investor SIP start FY).
 */
export function totalDividendAverage(
  ticker,
  { date = new Date(), launchedBsFyStart, fromFyStart } = {}
) {
  const symbol = String(ticker || "").toUpperCase();
  const map = getDividendMap(symbol);
  const seasonStart = getDividendSeasonFyStart(date);
  const mapKeys = Object.keys(map).map(Number).filter(Number.isFinite);
  const earliestKnown = mapKeys.length ? Math.min(...mapKeys) : seasonStart;
  const launch =
    typeof launchedBsFyStart === "number" && Number.isFinite(launchedBsFyStart)
      ? launchedBsFyStart
      : earliestKnown;
  const start = Math.max(
    launch,
    typeof fromFyStart === "number" && Number.isFinite(fromFyStart) ? fromFyStart : launch
  );
  if (start > seasonStart) return 0;

  const values = [];
  for (let fy = start; fy <= seasonStart; fy += 1) {
    const raw = Object.prototype.hasOwnProperty.call(map, fy) ? map[fy] : 0;
    values.push(raw == null ? 0 : Number(raw));
  }
  if (!values.length) return 0;
  const avg = values.reduce((sum, n) => sum + n, 0) / values.length;
  return Math.round(avg * 100) / 100;
}

/** @deprecated Use totalDividendAverage — kept for older call sites. */
export function threeYearDividendAverage(ticker, date = new Date()) {
  return totalDividendAverage(ticker, { date });
}
