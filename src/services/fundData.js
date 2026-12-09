import { fundMetaByTicker, DATA_SOURCES, ongoingFeePct, RISK_BY_TYPE } from "../data/fundMeta.js";
import {
  buildDividendHistory,
  latestSeasonDividend,
  averageDividend,
  formatFyLabel,
  getDividendSeasonFyStart,
  setDividendOverlay,
} from "../data/verifiedFundStats.js";

/**
 * Data loading order:
 *  1. /funds.json — snapshot built by the daily "Refresh fund data" workflow
 *     and deployed with the site (same origin, so no third party can alter it).
 *  2. yonepse mirror — only if the snapshot is missing or older than 3 days.
 *  3. Last good copy in localStorage.
 */
const CACHE_KEY = "sip-info-hub.funds.v13";
const SNAPSHOT_URL = "/funds.json";
const DIVIDENDS_URL = "/dividends.json";
const STALE_SNAPSHOT_MS = 3 * 24 * 60 * 60 * 1000;
export const NAV_STALE_DAYS = 7;

const TICKER_ALIASES = { GSYM: "GSYA", NMBSBFE: "NMBSBF" };
const canonicalTicker = (s) => {
  const t = String(s || "").toUpperCase();
  return TICKER_ALIASES[t] || t;
};

function num(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return null;
}

function cleanDate(value) {
  if (!value || value === "0000-00-00") return null;
  return String(value).slice(0, 10);
}

/** Whole days between an ISO date (YYYY-MM-DD) and now, or null. */
export function daysOld(isoDate, now = new Date()) {
  if (!isoDate) return null;
  const t = Date.parse(isoDate);
  if (Number.isNaN(t)) return null;
  return Math.floor((now - t) / 86400000);
}

export function normalizeFund(raw) {
  const ticker = canonicalTicker(raw.ticker || raw.symbol);
  const meta = fundMetaByTicker[ticker] || {};
  const type = meta.type || raw.type || "Equity";
  const nav = num(raw.nav ?? raw.daily_nav);
  const navAsOf = cleanDate(raw.navAsOf ?? raw.daily_nav_date);
  const weeklyNav = num(raw.weeklyNav ?? raw.weekly_nav);
  const weeklyNavAsOf = cleanDate(raw.weeklyNavAsOf ?? raw.weekly_nav_date);
  const avg = averageDividend(ticker);

  return {
    id: ticker.toLowerCase(),
    ticker,
    name: String(raw.name || raw.fund_name || ticker).slice(0, 120),
    amc: meta.amc || "Fund manager not recorded",
    type: String(type),
    risk: RISK_BY_TYPE[type] || "—",
    nav,
    navAsOf,
    weeklyNav,
    weeklyNavAsOf,
    monthlyNav: num(raw.monthlyNav ?? raw.monthly_nav),
    fundSize: num(raw.fundSize ?? raw.fund_size),
    parValue: 10,
    minSip: typeof meta.minSip === "number" ? meta.minSip : null,
    fees: meta.fees || null,
    ongoingFee: ongoingFeePct(meta),
    exitLoad: meta.exitLoad || null,
    officialUrl: meta.officialUrl || null,
    checked: meta.checked || [],
    checkedOn: meta.checkedOn || null,
    launchedBsFyStart: meta.launchedBsFyStart ?? null,
    seasonFy: formatFyLabel(getDividendSeasonFyStart()),
    lastDividend: latestSeasonDividend(ticker),
    avgDividend: avg.avg,
    avgDividendYears: avg.years,
    dividendHistory: buildDividendHistory(ticker),
    navPoints: [
      weeklyNav != null ? { date: weeklyNavAsOf || "weekly", nav: weeklyNav } : null,
      nav != null ? { date: navAsOf || "latest", nav } : null,
    ].filter(Boolean),
  };
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { Accept: "application/json" }, cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function loadDividendOverlay() {
  try {
    const payload = await fetchJson(`${DIVIDENDS_URL}?t=${Date.now()}`);
    if (payload?.byTicker) setDividendOverlay(payload.byTicker, payload.sources, payload.updatedAt);
  } catch {
    // Seed in verifiedFundStats.js stays in use.
  }
}

async function loadSnapshot() {
  const payload = await fetchJson(`${SNAPSHOT_URL}?t=${Date.now()}`);
  const rows = Array.isArray(payload?.funds) ? payload.funds : [];
  if (!rows.length) throw new Error("funds.json is empty");
  return {
    rows,
    fetchedAt: payload.fetchedAt || null,
    sourceLabel: payload.source || DATA_SOURCES.primaryName,
  };
}

async function loadMirror() {
  const payload = await fetchJson(DATA_SOURCES.mirrorUrl);
  const rows = Array.isArray(payload) ? payload : payload?.records;
  if (!Array.isArray(rows) || !rows.length) throw new Error("mirror feed is empty");
  return {
    rows,
    fetchedAt: payload?.scraped_at ? new Date(payload.scraped_at).toISOString() : null,
    sourceLabel: DATA_SOURCES.mirrorName,
  };
}

function readCache() {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCache(value) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(value));
  } catch {
    // Quota or private mode: ignore.
  }
}

function newestNavDate(funds) {
  return funds.map((f) => f.navAsOf).filter(Boolean).sort().at(-1) || null;
}

function finish(result) {
  const funds = result.rows
    .map(normalizeFund)
    .filter((f) => f.nav != null)
    .sort((a, b) => a.name.localeCompare(b.name));
  return {
    funds,
    fetchedAt: result.fetchedAt,
    sourceLabel: result.sourceLabel,
    sourceUrl: DATA_SOURCES.primaryUrl,
    latestNavDate: newestNavDate(funds),
  };
}

export async function loadFundData() {
  await loadDividendOverlay();

  let snapshot = null;
  try {
    snapshot = await loadSnapshot();
  } catch {
    snapshot = null;
  }

  const snapshotFresh =
    snapshot?.fetchedAt && Date.now() - Date.parse(snapshot.fetchedAt) < STALE_SNAPSHOT_MS;

  let chosen = snapshot;
  if (!snapshotFresh) {
    try {
      chosen = await loadMirror();
    } catch {
      chosen = snapshot;
    }
  }

  if (chosen) {
    writeCache({ rows: chosen.rows, fetchedAt: chosen.fetchedAt, sourceLabel: chosen.sourceLabel });
    return finish(chosen);
  }

  const cached = readCache();
  if (cached?.rows?.length) {
    return { ...finish(cached), error: "Showing the last saved copy: live data could not be loaded." };
  }
  return {
    funds: [],
    fetchedAt: null,
    sourceLabel: DATA_SOURCES.primaryName,
    sourceUrl: DATA_SOURCES.primaryUrl,
    latestNavDate: null,
    error: "Fund data could not be loaded. Please try again later.",
  };
}

export { DATA_SOURCES };
