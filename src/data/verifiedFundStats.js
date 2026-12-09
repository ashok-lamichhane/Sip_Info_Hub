/**
 * Cash-dividend history for Nepal open-end SIP funds.
 *
 * Values are the cash dividend declared for a Nepali fiscal year (FY), as a
 * percentage of the Rs. 10 par value per unit. 7% means Rs. 0.70 per unit.
 * This is NOT the same as the fund's total return: NAV growth is separate.
 *
 *   number = declared dividend %
 *   0      = completed FY with no dividend
 *   null   = not declared yet (latest FY) or not verified
 *
 * The runtime copy is public/dividends.json (refreshed daily). This seed is
 * only used if that file fails to load.
 */
import { fundMetaByTicker } from "./fundMeta.js";

export const verifiedDividendsByTicker = {
  NIBLSF: { 2076: 8.25, 2077: 50, 2078: 7.2, 2079: 4, 2080: 0, 2081: 7, 2082: null },
  SSIS: { 2078: 0, 2079: 0, 2080: 0, 2081: 8, 2082: 3 },
  KSLY: { 2079: 6, 2080: 10.5, 2081: 8.88, 2082: 4.7 },
  NADDF: { 2077: 10, 2078: 6, 2079: 10, 2080: 10, 2081: 5.55, 2082: null },
  NFCF: { 2079: 0, 2080: 5, 2081: 9, 2082: null },
  NMBSBF: { 2076: 0, 2077: 0, 2078: 0, 2079: 12.5, 2080: 13, 2081: 4.27, 2082: 5.25 },
  SLK: { 2077: 0, 2078: 0, 2079: 10.5, 2080: 7.5, 2081: 16, 2082: null },
  NI31: { 2082: null },
  ELIS: { 2080: 0, 2081: 0, 2082: null },
  PSIS: { 2081: 0, 2082: null },
  CSBY: { 2081: 0, 2082: null },
  SFF: { 2080: 0, 2081: 0, 2082: null },
  MSIP: { 2082: null },
  GSYA: { 2081: 0, 2082: null },
};

let runtimeDividendsByTicker = null;
let runtimeDividendSources = {};
let runtimeDividendsUpdatedAt = null;

/**
 * BS start year of the most recently *completed* Nepali fiscal year, i.e. the
 * FY whose dividends are being declared now. Nepal's FY starts on 1 Shrawan
 * (about 16 July). Example: in December 2026 (Poush 2083) the current FY is
 * 2083/84 and the latest completed FY is 2082/83 → returns 2082.
 */
export function getDividendSeasonFyStart(date = new Date()) {
  const adYear = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const afterFyTurn = month > 6 || (month === 6 && day >= 16);
  return afterFyTurn ? adYear + 56 : adYear + 55;
}

/** BS start year of the fiscal year we are in today. */
export function getCurrentFyStart(date = new Date()) {
  return getDividendSeasonFyStart(date) + 1;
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

/** Apply overlay from /dividends.json. */
export function setDividendOverlay(byTicker, sources = {}, updatedAt = null) {
  if (!byTicker || typeof byTicker !== "object") {
    runtimeDividendsByTicker = null;
    return;
  }
  const next = {};
  for (const [ticker, map] of Object.entries(byTicker)) {
    next[String(ticker).toUpperCase()] = normalizeDividendMap(map);
  }
  runtimeDividendsByTicker = next;
  runtimeDividendSources = sources && typeof sources === "object" ? sources : {};
  runtimeDividendsUpdatedAt = updatedAt;
}

/** Only plain https:// links are used, so a bad data file can't inject a javascript: URL. */
function safeHttpsUrl(value) {
  try {
    const u = new URL(String(value));
    return u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

export function getDividendSource(ticker) {
  return safeHttpsUrl(runtimeDividendSources?.[String(ticker || "").toUpperCase()]);
}

export function getDividendsUpdatedAt() {
  return runtimeDividendsUpdatedAt;
}

export function getDividendMap(ticker) {
  const symbol = String(ticker || "").toUpperCase();
  return runtimeDividendsByTicker?.[symbol] || verifiedDividendsByTicker[symbol] || {};
}

function launchFyFor(symbol) {
  const fromMeta = fundMetaByTicker[symbol]?.launchedBsFyStart;
  if (typeof fromMeta === "number") return fromMeta;
  const keys = Object.keys(getDividendMap(symbol)).map(Number).filter(Number.isFinite);
  return keys.length ? Math.min(...keys) : getDividendSeasonFyStart();
}

/**
 * Rows from the fund's first FY to the latest completed FY, newest first.
 * Years before launch are never shown.
 */
export function buildDividendHistory(ticker, date = new Date()) {
  const symbol = String(ticker || "").toUpperCase();
  const map = getDividendMap(symbol);
  const seasonStart = getDividendSeasonFyStart(date);
  const launchStart = Math.min(launchFyFor(symbol), seasonStart);

  const rows = [];
  for (let fy = seasonStart; fy >= launchStart; fy -= 1) {
    const raw = Object.prototype.hasOwnProperty.call(map, fy) ? map[fy] : null;
    const base = { year: fy, fyLabel: formatFyLabel(fy) };
    if (raw == null) {
      rows.push({
        ...base,
        dividendPct: null,
        status: "pending",
        type: fy === seasonStart ? "Not declared yet" : "Not verified",
      });
    } else if (raw === 0) {
      rows.push({ ...base, dividendPct: 0, status: "none", type: "No dividend" });
    } else {
      rows.push({ ...base, dividendPct: raw, status: "declared", type: "Cash dividend" });
    }
  }
  return rows;
}

/** Dividend % declared for the latest completed FY, or null if not declared. */
export function latestSeasonDividend(ticker, date = new Date()) {
  const map = getDividendMap(ticker);
  const v = map[getDividendSeasonFyStart(date)];
  return typeof v === "number" ? v : null;
}

/**
 * Average cash dividend (% of par) over the fiscal years we actually know.
 * Years that are not declared yet or not verified are left out (not counted
 * as 0), so the average is not dragged down by missing data. Returns
 * { avg, years } or { avg: null, years: 0 }.
 */
export function averageDividend(ticker, date = new Date()) {
  const rows = buildDividendHistory(ticker, date).filter((r) => typeof r.dividendPct === "number");
  if (!rows.length) return { avg: null, years: 0 };
  const sum = rows.reduce((s, r) => s + r.dividendPct, 0);
  return { avg: Math.round((sum / rows.length) * 100) / 100, years: rows.length };
}
