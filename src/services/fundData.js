import { fundMetaByTicker, DATA_SOURCES } from "../data/fundMeta";
import {
  buildDividendHistory,
  latestSeasonReturn,
  totalDividendAverage,
  verifiedExpenseByTicker,
  formatFyLabel,
  getDividendSeasonFyStart,
  setDividendOverlay,
} from "../data/verifiedFundStats";

const STORAGE_KEY = "sip-info-hub.funds.v12";
const METADATA_KEY = "sip-info-hub.meta.v12";
const DATA_VERSION = 12;
const DAILY_REFRESH_HOUR = 23;
const DAILY_REFRESH_MINUTE = 0;

const YONEPSE_OMF_URL = "https://shubhamnpk.github.io/yonepse/data/market/omf.json";

// The yonepse feed sometimes renames tickers vs our metadata/dividend overlay.
const TICKER_ALIASES = {
  GSYM: "GSYA",
  NMBSBFE: "NMBSBF",
};

function canonicalTicker(symbol) {
  const t = String(symbol || "").toUpperCase();
  return TICKER_ALIASES[t] || t;
}
const LOCAL_SNAPSHOT_URL = "/funds.json";
const LOCAL_DIVIDENDS_URL = "/dividends.json";
const SHARESANSAR_PROXY_URL = "/api/sharesansar-omf";

async function loadDividendOverlay() {
  try {
    const res = await fetch(`${LOCAL_DIVIDENDS_URL}?t=${Date.now()}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`dividends HTTP ${res.status}`);
    const payload = await res.json();
    if (payload?.byTicker) setDividendOverlay(payload.byTicker);
  } catch {
    // Keep seed overlay in verifiedFundStats.js if the JSON is unavailable.
  }
}

function safeNumber(value, fallback = null) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return fallback;
}

function safeReturn(value) {
  if (value == null || value === "") return null;
  return safeNumber(value, null);
}

function buildId(ticker, name) {
  if (ticker) return String(ticker).toLowerCase();
  return String(name || "fund")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function sparseNavHistory(nav, navAsOf, weeklyNav, weeklyNavAsOf, monthlyNav) {
  const points = [];
  if (monthlyNav != null) points.push({ date: "monthly", nav: monthlyNav });
  if (weeklyNav != null) points.push({ date: weeklyNavAsOf || "weekly", nav: weeklyNav });
  if (nav != null) points.push({ date: navAsOf || "daily", nav });
  return points;
}

export function normalizeFund(raw, index = 0) {
  const ticker = String(raw.ticker || raw.symbol || "").toUpperCase();
  const name = raw.name || raw.fund_name || raw.fundName || raw.companyname || `Fund ${index + 1}`;
  const meta = fundMetaByTicker[ticker] || {};
  const returns = raw.returns || {};

  const nav = safeNumber(
    raw.nav ?? raw.daily_nav ?? raw.daily_nav_price,
    null
  );
  const weeklyNav = safeNumber(raw.weeklyNav ?? raw.weekly_nav ?? raw.weekly_nav_price, null);
  const monthlyNav = safeNumber(raw.monthlyNav ?? raw.monthly_nav ?? raw.monthly_nav_price, null);
  const navAsOf = raw.navAsOf || raw.daily_nav_date || raw.daily_date || null;
  const weeklyNavAsOf = raw.weeklyNavAsOf || raw.weekly_nav_date || raw.weekly_date || null;

  const seasonReturn = latestSeasonReturn(ticker);
  const totalAvg = totalDividendAverage(ticker, {
    launchedBsFyStart: meta.launchedBsFyStart,
  });
  const dividendHistory = buildDividendHistory(ticker, new Date(), meta.launchedBsFyStart);
  const expense =
    safeNumber(raw.expenseRatio, null) ??
    verifiedExpenseByTicker[ticker] ??
    null;

  const providedHistory = Array.isArray(raw.navHistory)
    ? raw.navHistory.filter((p) => p?.nav != null)
    : [];
  const navHistory =
    providedHistory.length > 0
      ? providedHistory
      : sparseNavHistory(nav, navAsOf, weeklyNav, weeklyNavAsOf, monthlyNav);

  const seasonFy = formatFyLabel(getDividendSeasonFyStart());

  return {
    id: raw.id || buildId(ticker, name),
    name,
    ticker: ticker || name.slice(0, 4).toUpperCase(),
    amc: raw.amc || meta.amc || "See AMC disclosure",
    type: raw.type || meta.type || "Equity",
    launched: raw.launched || null,
    launchedBsFyStart: meta.launchedBsFyStart ?? null,
    nav,
    navAsOf,
    weeklyNav,
    weeklyNavAsOf,
    monthlyNav,
    monthlyNavAsOf: raw.monthlyNavAsOf || raw.monthly_nav_date || raw.monthly_date || null,
    fundSize: safeNumber(raw.fundSize ?? raw.fund_size, null),
    parValue: safeNumber(raw.parValue, 10),
    expenseRatio: expense,
    minSip: safeNumber(raw.minSip ?? meta.minSip, 1000),
    riskLevel: raw.riskLevel || meta.riskLevel || "Medium",
    // Return columns use verified FY cash-dividend returns (Nepal unit-holder "return").
    returns: {
      "1y": seasonReturn,
      totalAvg,
      // Keep legacy key in sync so older UI/cache paths still resolve.
      "3y": totalAvg,
      "5y": safeReturn(returns["5y"] ?? returns.fiveYear ?? raw.fiveYearReturn),
      seasonFy,
    },
    navHistory,
    dividendHistory,
    source: raw.source || "ShareSansar",
    sourceUrl: raw.sourceUrl || meta.sourceUrl || DATA_SOURCES.primaryUrl,
    // Keep source in footer/dashboard only — not under the fund name on detail.
    notes: raw.notes || null,
  };
}

function mapYonepseRow(row, index) {
  return normalizeFund(
    {
      symbol: canonicalTicker(row.symbol),
      fund_name: row.fund_name,
      daily_nav: row.daily_nav,
      daily_nav_date: row.daily_nav_date,
      weekly_nav: row.weekly_nav,
      weekly_nav_date: row.weekly_nav_date,
      monthly_nav: row.monthly_nav,
      fund_size: row.fund_size,
      source: "ShareSansar via yonepse",
      sourceUrl: DATA_SOURCES.primaryUrl,
      returns: { "1y": null, "3y": null, "5y": null },
      dividendHistory: [],
      expenseRatio: null,
    },
    index
  );
}

function mapShareSansarRow(row, index) {
  return normalizeFund(
    {
      symbol: row.symbol,
      companyname: row.companyname,
      daily_nav_price: row.daily_nav_price,
      daily_date: row.daily_date,
      weekly_nav_price: row.weekly_nav_price,
      weekly_date: row.weekly_date,
      monthly_nav_price: row.monthly_nav_price,
      monthly_date: row.monthly_date,
      fund_size: row.fund_size,
      source: "ShareSansar",
      sourceUrl: DATA_SOURCES.primaryUrl,
      returns: { "1y": null, "3y": null, "5y": null },
      dividendHistory: [],
      expenseRatio: null,
    },
    index
  );
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Fetch failed ${response.status} for ${url}`);
  return response.json();
}

async function loadFromShareSansarProxy() {
  const payload = await fetchJson(SHARESANSAR_PROXY_URL);
  const rows = Array.isArray(payload?.data) ? payload.data : [];
  if (!rows.length) throw new Error("ShareSansar proxy returned no rows");
  return {
    funds: rows.map(mapShareSansarRow),
    source: "sharesansar",
    sourceLabel: DATA_SOURCES.primaryName,
    sourceUrl: DATA_SOURCES.primaryUrl,
  };
}

async function loadFromYonepse() {
  const payload = await fetchJson(YONEPSE_OMF_URL);
  // New shape: { scraped_at, records: [...] }. Accept legacy bare array too.
  const rows = Array.isArray(payload) ? payload : payload?.records;
  if (!Array.isArray(rows) || !rows.length) throw new Error("yonepse OMF feed empty");
  return {
    funds: rows.map(mapYonepseRow),
    source: "yonepse",
    sourceLabel: DATA_SOURCES.mirrorName,
    sourceUrl: DATA_SOURCES.primaryUrl,
    fetchedAt: payload?.scraped_at ? new Date(payload.scraped_at).toISOString() : null,
  };
}

async function loadFromLocalSnapshot() {
  const payload = await fetchJson(LOCAL_SNAPSHOT_URL);
  const rows = Array.isArray(payload) ? payload : payload.funds || [];
  if (!rows.length) throw new Error("Local funds.json empty");
  return {
    funds: rows.map((row, index) => normalizeFund(row, index)),
    source: "snapshot",
    sourceLabel: payload.source || "Local NAV snapshot",
    sourceUrl: payload.sourceUrl || DATA_SOURCES.primaryUrl,
    fetchedAt: payload.fetchedAt || null,
  };
}

function readCache() {
  if (typeof window === "undefined") return null;
  try {
    const rawFunds = window.localStorage.getItem(STORAGE_KEY);
    const rawMeta = window.localStorage.getItem(METADATA_KEY);
    if (!rawFunds) return null;
    return {
      funds: JSON.parse(rawFunds),
      lastUpdated: rawMeta ? JSON.parse(rawMeta).lastUpdated : null,
      version: rawMeta ? JSON.parse(rawMeta).version : null,
      sourceLabel: rawMeta ? JSON.parse(rawMeta).sourceLabel : null,
      sourceUrl: rawMeta ? JSON.parse(rawMeta).sourceUrl : null,
    };
  } catch {
    return null;
  }
}

function writeCache(funds, meta) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(funds));
    window.localStorage.setItem(METADATA_KEY, JSON.stringify({ ...meta, version: DATA_VERSION }));
  } catch {
    // Ignore quota errors.
  }
}

function shouldRefresh(lastUpdated) {
  if (!lastUpdated) return true;
  const now = new Date();
  const last = new Date(lastUpdated);
  const hoursSince = (now - last) / (1000 * 60 * 60);
  if (hoursSince >= 24) return true;

  const passedDailySlot =
    now.getHours() > DAILY_REFRESH_HOUR ||
    (now.getHours() === DAILY_REFRESH_HOUR && now.getMinutes() >= DAILY_REFRESH_MINUTE);
  const lastBeforeSlot =
    last.getHours() < DAILY_REFRESH_HOUR ||
    (last.getHours() === DAILY_REFRESH_HOUR && last.getMinutes() < DAILY_REFRESH_MINUTE);

  return passedDailySlot && lastBeforeSlot && now.toDateString() === last.toDateString()
    ? true
    : passedDailySlot && last.toDateString() !== now.toDateString();
}

async function fetchLiveFunds() {
  const errors = [];

  // Browser-safe primary: ShareSansar-sourced yonepse mirror (CORS open, refreshed daily).
  try {
    return await loadFromYonepse();
  } catch (error) {
    errors.push(error.message);
  }

  // Local snapshot written by `npm run refresh:funds` (direct ShareSansar pull).
  try {
    return await loadFromLocalSnapshot();
  } catch (error) {
    errors.push(error.message);
  }

  // Dev-only Vite proxy (may be empty without ShareSansar session cookies).
  try {
    return await loadFromShareSansarProxy();
  } catch (error) {
    errors.push(error.message);
  }

  throw new Error(errors.join(" | ") || "All fund data sources failed");
}

export async function loadFundData({ forceRefresh = false } = {}) {
  // Always reload verified dividend overlay so history stays current with /dividends.json.
  await loadDividendOverlay();

  const cached = readCache();

  if (!forceRefresh && cached?.version === DATA_VERSION && cached.funds?.length && !shouldRefresh(cached.lastUpdated)) {
    return {
      funds: cached.funds.map((fund, index) => normalizeFund(fund, index)),
      source: "cache",
      sourceLabel: cached.sourceLabel || DATA_SOURCES.primaryName,
      sourceUrl: cached.sourceUrl || DATA_SOURCES.primaryUrl,
      lastUpdated: cached.lastUpdated,
    };
  }

  try {
    const live = await fetchLiveFunds();
    const funds = live.funds.filter((fund) => fund.nav != null);
    const lastUpdated = live.fetchedAt || new Date().toISOString();
    writeCache(funds, {
      lastUpdated,
      sourceLabel: live.sourceLabel,
      sourceUrl: live.sourceUrl,
    });
    return {
      funds,
      source: live.source,
      sourceLabel: live.sourceLabel,
      sourceUrl: live.sourceUrl,
      lastUpdated,
    };
  } catch (error) {
    if (cached?.funds?.length) {
      return {
        funds: cached.funds.map((fund, index) => normalizeFund(fund, index)),
        source: "cache",
        sourceLabel: cached.sourceLabel || DATA_SOURCES.primaryName,
        sourceUrl: cached.sourceUrl || DATA_SOURCES.primaryUrl,
        lastUpdated: cached.lastUpdated,
        error: error.message,
      };
    }

    // Last resort: local snapshot only (still ShareSansar-sourced file, not invented seed returns).
    try {
      const snapshot = await loadFromLocalSnapshot();
      return {
        ...snapshot,
        lastUpdated: snapshot.fetchedAt || new Date().toISOString(),
        error: error.message,
      };
    } catch {
      return {
        funds: [],
        source: "none",
        sourceLabel: DATA_SOURCES.primaryName,
        sourceUrl: DATA_SOURCES.primaryUrl,
        lastUpdated: null,
        error: error.message,
      };
    }
  }
}

export function scheduleDailyRefresh(callback) {
  if (typeof window === "undefined") return null;

  const now = new Date();
  const nextRefresh = new Date(now);
  nextRefresh.setHours(DAILY_REFRESH_HOUR, DAILY_REFRESH_MINUTE, 0, 0);
  if (now >= nextRefresh) nextRefresh.setDate(nextRefresh.getDate() + 1);

  const delay = nextRefresh - now;
  return window.setTimeout(() => {
    callback();
    scheduleDailyRefresh(callback);
  }, delay);
}

export { DATA_SOURCES };
