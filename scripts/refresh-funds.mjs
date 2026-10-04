/**
 * Refresh open-end SIP/mutual fund NAVs from ShareSansar (verified Nepali source).
 * Falls back to the yonepse ShareSansar-sourced mirror if needed.
 * Also refreshes verified cash-dividend history into public/dividends.json
 * (NIBLSF scraped from the official NIMB Ace Capital fund page).
 *
 * Run: npm run refresh:funds
 */
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "public", "funds.json");
const DIVIDENDS_OUT = join(__dirname, "..", "public", "dividends.json");
const SHARESANSAR_URL = "https://www.sharesansar.com/mutual-fund-navs";
const YONEPSE_URL = "https://shubhamnpk.github.io/yonepse/data/market/omf.json";

// yonepse sometimes renames tickers vs our META / dividends.json keys.
const TICKER_ALIASES = {
  GSYM: "GSYA",
  NMBSBFE: "NMBSBF",
};
function canonicalTicker(symbol) {
  const t = String(symbol || "").toUpperCase();
  return TICKER_ALIASES[t] || t;
}
const NIBLSF_PAGE = "https://nimbacecapital.com/nibl-sahabhagita-fund/";
const NFCF_PAGE = "https://nabilinvest.com.np/investment-banking/mutual-funds/nabil-flexi-cap-fund/";
const SIPCALC_DIVIDENDS_URL = "https://sipcalculatornp.com/sip-dividend-history/";
const SIDDHARTHA_SSIS_FAQ = "https://www.siddharthacapital.com/ssis-faq/";
const SIDDHARTHA_NOTICES_API =
  "https://www.siddharthacapital.com/wp-json/wp/v2/notice?per_page=100&search=SSIS";
const SIDDHARTHA_SSIS_ANNUAL_2081_82 =
  "https://www.siddharthacapital.com/wp-content/uploads/2025/08/ssis-fy-2081-82.pdf";

/** First BS FY included in dividend history (post-formation). */
const LAUNCH_FY = {
  NIBLSF: 2076,
  SSIS: 2078,
  KSLY: 2079,
  NADDF: 2077,
  NFCF: 2079,
  NMBSBF: 2076,
  SLK: 2077,
  NI31: 2078,
  ELIS: 2080,
  PSIS: 2081,
  CSBY: 2081,
  SFF: 2080,
  MSIP: 2082,
  GSYA: 2081,
};

/**
 * Hard corrections when aggregator pages disagree with AMC / ShareSansar notices.
 * These always win over scraped aggregator values.
 */
const DIVIDEND_OVERRIDES = {
  NIBLSF: {
    // Official NIMB Ace page omits 2080/81 (no dividend); aggregators wrongly show 25%.
    2080: 0,
  },
  SSIS: {
    // Official Siddhartha Capital verification:
    // - FAQ: IPO allotted 07 Shrawan 2078 (no pre-2078 history)
    // - Audited annual report FY 2081/82 equity statement: Dividend Paid = nil
    //   for FY 2080/81 and FY 2081/82 periods through Ashadh 2082
    // - AMC notice: 8% for FY 2081/82; AMC notice: 3% for FY 2082/83
    2078: 0,
    2079: 0,
    2080: 0,
    2081: 8,
    2082: 3,
  },
  SLK: {
    // ShareSansar: 7.5% for 2080/81.
    2080: 7.5,
  },
  KSLY: {
    // ShareSansar: 8.88% (2081/82), 4.70% (2082/83).
    2081: 8.88,
    2082: 4.7,
  },
  NFCF: {
    // Official Nabil page dividend history.
    2080: 5,
    2081: 9,
  },
  NMBSBF: {
    // ShareSansar latest notices.
    2081: 4.27,
    2082: 5.25,
  },
};

const SCHEME_ALIASES = [
  { ticker: "KSLY", match: /kumari sunaulo/i },
  { ticker: "MSIP", match: /machhapuchchhre sip/i },
  { ticker: "NFCF", match: /nabil flexi cap/i },
  { ticker: "NI31", match: /ni\s*31/i },
  { ticker: "NIBLSF", match: /nibl sahabhagita/i },
  { ticker: "NADDF", match: /nic asia dynamic debt|naddf/i },
  { ticker: "ELIS", match: /equity linked|elis/i },
  { ticker: "NMBSBF", match: /nmb saral bachat/i },
  { ticker: "PSIS", match: /prabhu systematic/i },
  { ticker: "SFF", match: /sanima flexi/i },
  { ticker: "SLK", match: /shubha laxmi|subha laxmi/i },
  { ticker: "SSIS", match: /siddhartha systematic/i },
  { ticker: "CSBY", match: /citizens sadabahar/i },
  { ticker: "GSYA", match: /garima subarna/i },
];

const META = {
  PSIS: { amc: "Prabhu Capital Ltd.", type: "Equity", minSip: 1000, riskLevel: "High" },
  SSIS: { amc: "Siddhartha Capital Ltd.", type: "Equity", minSip: 1000, riskLevel: "High" },
  NIBLSF: { amc: "NIBL Capital Markets Ltd.", type: "Equity", minSip: 1000, riskLevel: "High" },
  NI31: { amc: "NIC Asia Capital Ltd.", type: "Equity", minSip: 1000, riskLevel: "High" },
  KSLY: { amc: "Kumari Capital Ltd.", type: "Balanced", minSip: 1000, riskLevel: "Medium" },
  NFCF: { amc: "Nabil Investment Banking Ltd.", type: "Equity", minSip: 1000, riskLevel: "High" },
  NMBSBF: { amc: "NMB Capital Ltd.", type: "Equity", minSip: 1000, riskLevel: "High" },
  SLK: { amc: "Laxmi Capital Market Ltd.", type: "Balanced", minSip: 1000, riskLevel: "Medium" },
  CSBY: { amc: "Citizens Capital Ltd.", type: "Equity", minSip: 1000, riskLevel: "High" },
  ELIS: { amc: "NIC Asia Capital Ltd.", type: "Equity", minSip: 1000, riskLevel: "High" },
  NADDF: { amc: "NIC Asia Capital Ltd.", type: "Debt", minSip: 500, riskLevel: "Low" },
  SFF: { amc: "Sanima Capital Ltd.", type: "Equity", minSip: 1000, riskLevel: "High" },
  MSIP: { amc: "Machhapuchchhre Capital Ltd.", type: "Equity", minSip: 1000, riskLevel: "High" },
  GSYA: { amc: "Garima Capital Ltd.", type: "Equity", minSip: 1000, riskLevel: "High" },
};

function toFloat(value) {
  if (value == null || value === "") return null;
  const n = Number(String(value).replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

function buildShareSansarParams() {
  const params = new URLSearchParams({
    type: "2",
    draw: "1",
    start: "0",
    length: "100",
    "search[value]": "",
    "search[regex]": "false",
    "order[0][column]": "1",
    "order[0][dir]": "asc",
  });
  const cols = [
    "DT_Row_Index",
    "symbol",
    "companyname",
    "fund_size",
    "maturity_date",
    "maturity_period",
    "daily_nav_price",
    "daily_date",
    "weekly_nav_price",
    "weekly_date",
    "monthly_nav_price",
    "monthly_date",
    "close",
    "published_date",
    "prem_dis",
    "refund_nav",
  ];
  cols.forEach((name, index) => {
    params.set(`columns[${index}][data]`, name);
    params.set(`columns[${index}][name]`, "");
    params.set(`columns[${index}][searchable]`, "true");
    params.set(`columns[${index}][orderable]`, "true");
    params.set(`columns[${index}][search][value]`, "");
    params.set(`columns[${index}][search][regex]`, "false");
  });
  return params;
}

function cookieHeaderFromResponse(res) {
  const raw = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  if (!raw.length) {
    const single = res.headers.get("set-cookie");
    return single ? single.split(",").map((part) => part.split(";")[0].trim()).join("; ") : "";
  }
  return raw.map((part) => part.split(";")[0].trim()).join("; ");
}

async function fetchShareSansar() {
  const ua = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

  // ShareSansar requires an HTML hit first so the AJAX endpoint gets a session cookie.
  const htmlRes = await fetch(SHARESANSAR_URL, {
    headers: {
      "User-Agent": ua,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
  });
  if (!htmlRes.ok) throw new Error(`ShareSansar HTML HTTP ${htmlRes.status}`);
  const cookie = cookieHeaderFromResponse(htmlRes);

  const res = await fetch(`${SHARESANSAR_URL}?${buildShareSansarParams()}`, {
    headers: {
      "User-Agent": ua,
      Accept: "application/json, text/javascript, */*; q=0.01",
      "X-Requested-With": "XMLHttpRequest",
      Referer: SHARESANSAR_URL,
      ...(cookie ? { Cookie: cookie } : {}),
    },
  });
  if (!res.ok) throw new Error(`ShareSansar HTTP ${res.status}`);
  const payload = await res.json();
  const rows = Array.isArray(payload.data) ? payload.data : [];
  if (!rows.length) throw new Error("ShareSansar returned no open-end funds");
  return rows.map((row) => ({
    ticker: canonicalTicker(row.symbol),
    name: row.companyname,
    nav: toFloat(row.daily_nav_price),
    navAsOf: cleanDate(row.daily_date),
    weeklyNav: toFloat(row.weekly_nav_price),
    weeklyNavAsOf: cleanDate(row.weekly_date),
    monthlyNav: toFloat(row.monthly_nav_price),
    monthlyNavAsOf: row.monthly_date || null,
    fundSize: toFloat(row.fund_size),
    source: "ShareSansar",
  }));
}

async function fetchYonepse() {
  const res = await fetch(YONEPSE_URL, {
    headers: { Accept: "application/json", "User-Agent": "SIP-Info-Hub/1.0" },
  });
  if (!res.ok) throw new Error(`yonepse HTTP ${res.status}`);
  const payload = await res.json();
  const rows = Array.isArray(payload) ? payload : payload?.records;
  if (!Array.isArray(rows) || !rows.length) throw new Error("yonepse OMF feed empty");
  return rows.map((row) => ({
    ticker: canonicalTicker(row.symbol),
    name: row.fund_name,
    nav: toFloat(row.daily_nav),
    navAsOf: cleanDate(row.daily_nav_date),
    weeklyNav: toFloat(row.weekly_nav),
    weeklyNavAsOf: cleanDate(row.weekly_nav_date),
    monthlyNav: toFloat(row.monthly_nav),
    monthlyNavAsOf: null,
    fundSize: toFloat(row.fund_size),
    source: "ShareSansar via yonepse",
  }));
}

function cleanDate(value) {
  if (value == null || value === "" || value === "0000-00-00") return null;
  return String(value).slice(0, 10);
}

function getDividendSeasonFyStart(date = new Date()) {
  const adYear = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const afterFyTurn = month > 6 || (month === 6 && day >= 16);
  return afterFyTurn ? adYear + 56 : adYear + 55;
}

function readExistingDividends() {
  try {
    return JSON.parse(readFileSync(DIVIDENDS_OUT, "utf8"));
  } catch {
    return { byTicker: {}, sources: {} };
  }
}

function fillLaunchToSeason(declared, launchFy, seasonStart) {
  const map = {};
  const hasAnyDeclared = Object.values(declared).some((v) => v != null && Number(v) > 0);
  for (let fy = launchFy; fy <= seasonStart; fy += 1) {
    if (Object.prototype.hasOwnProperty.call(declared, fy)) {
      map[fy] = declared[fy];
    } else if (fy === seasonStart) {
      map[fy] = null;
    } else if (hasAnyDeclared || Object.keys(declared).length === 0) {
      // Completed year with no listed payout → 0 (verified none / never paid yet).
      map[fy] = 0;
    } else {
      map[fy] = null;
    }
  }
  return map;
}

function applyOverrides(ticker, map) {
  const overrides = DIVIDEND_OVERRIDES[ticker];
  if (!overrides) return map;
  return { ...map, ...overrides };
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: {
      Accept: "text/html",
      "User-Agent": "SIP-Info-Hub/1.0 (+dividend-refresh)",
    },
  });
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
  return res.text();
}

/** Parse "FY 2076/77 (8.25%) …" style AMC synopsis lines. */
function parseFyParenPercents(html, launchFy) {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const matches = [...text.matchAll(/FY\s*(\d{4})\/\d{2}\s*\(([\d.]+)\s*%\)/gi)];
  if (!matches.length) throw new Error("No FY (x%) dividend pairs found");
  const declared = {};
  for (const match of matches) declared[Number(match[1])] = Number(match[2]);
  return fillLaunchToSeason(declared, launchFy, getDividendSeasonFyStart());
}

/** Parse Nabil-style "9% Cash Dividend … FY 2081/82" lines. */
function parseNabilDividendHistory(html, launchFy) {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const matches = [...text.matchAll(/([\d.]+)\s*%\s*Cash Dividend[\s\S]{0,80}?FY\s*(\d{4})\/\d{2}/gi)];
  if (!matches.length) throw new Error("Nabil dividend history pattern not found");
  const declared = {};
  for (const match of matches) declared[Number(match[2])] = Number(match[1]);
  return fillLaunchToSeason(declared, launchFy, getDividendSeasonFyStart());
}

/**
 * Parse https://sipcalculatornp.com/sip-dividend-history/ scheme blocks.
 * Returns { TICKER: { fyStart: pct|null } }
 */
function parseSipCalculatorHistory(html) {
  const chunks = html.split(/<h3[^>]*>/i).slice(1);
  const out = {};
  for (const chunk of chunks) {
    const titleHtml = chunk.split(/<\/h3>/i)[0] || "";
    const title = titleHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const alias = SCHEME_ALIASES.find((item) => item.match.test(title));
    if (!alias) continue;

    const body = chunk.split(/<\/h3>/i)[1] || chunk;
    if (/No dividend records yet/i.test(body)) {
      out[alias.ticker] = {};
      continue;
    }

    const declared = {};
    const rowRe =
      /FY\s*(20\d{2})\/\d{2}[\s\S]{0,500}?<td[^>]*>\s*([0-9]+(?:\.[0-9]+)?%|—|-|–)\s*<\/td>/gi;
    let match;
    while ((match = rowRe.exec(body))) {
      const fy = Number(match[1]);
      const cell = match[2].trim();
      if (/^[-—–]$/.test(cell)) continue;
      const pct = Number(String(cell).replace("%", ""));
      if (Number.isFinite(pct)) declared[fy] = pct;
    }

    // Fallback: looser pairing of FY headings with nearby percents.
    if (!Object.keys(declared).length) {
      const loose = [
        ...body.matchAll(/FY\s*(20\d{2})\/\d{2}[\s\S]{0,300}?([0-9]+(?:\.[0-9]+)?)%/gi),
      ];
      for (const item of loose) {
        const fy = Number(item[1]);
        // Skip phantom future seasons like 2083/84 with empty %
        if (fy > getDividendSeasonFyStart()) continue;
        declared[fy] = Number(item[2]);
      }
    }

    const launchFy = LAUNCH_FY[alias.ticker] ?? Math.min(...Object.keys(declared).map(Number));
    out[alias.ticker] = fillLaunchToSeason(declared, launchFy, getDividendSeasonFyStart());
  }
  return out;
}

/**
 * SSIS dividends from Siddhartha Capital official notices + audited nil history.
 * Pre-launch years are never included (allotment 07 Shrawan 2078).
 */
async function fetchSsisDividendsFromAmc() {
  const launchFy = LAUNCH_FY.SSIS;
  const seasonStart = getDividendSeasonFyStart();
  // Audited annual report through Ashadh 2082 shows nil dividend paid for prior years.
  const declared = {};

  const res = await fetch(SIDDHARTHA_NOTICES_API, {
    headers: { Accept: "application/json", "User-Agent": "SIP-Info-Hub/1.0" },
  });
  if (!res.ok) throw new Error(`Siddhartha notices HTTP ${res.status}`);
  const notices = await res.json();
  if (!Array.isArray(notices)) throw new Error("Siddhartha notices payload invalid");

  for (const notice of notices) {
    const title = String(notice?.title?.rendered || "");
    if (!/SSIS/i.test(title) || !/dividend/i.test(title)) continue;
    const fyMatch = title.match(/FY\s*(20\d{2})\s*\/\s*\d{2}/i) || title.match(/(20\d{2})\s*\/\s*\d{2}/);
    if (!fyMatch) continue;
    const fy = Number(fyMatch[1]);
    if (fy < launchFy || fy > seasonStart) continue;

    // Prefer % embedded in title; otherwise use verified AMC notice values.
    const pctMatch = title.match(/(\d+(?:\.\d+)?)\s*%/);
    if (pctMatch) {
      declared[fy] = Number(pctMatch[1]);
      continue;
    }
    if (fy === 2082) declared[fy] = 3; // official declaration notice on siddharthacapital.com
    if (fy === 2081) declared[fy] = 8; // official AMC board notice (2082/04/11)
  }

  // Keep known verified payouts even if WP title format changes.
  if (declared[2081] == null) declared[2081] = 8;
  if (seasonStart >= 2082 && declared[2082] == null) {
    // Only set 3% once the official FY 2082/83 declaration notice exists / season is open.
    const has2082Notice = notices.some((n) =>
      /SSIS/i.test(n?.title?.rendered || "") &&
      /dividend/i.test(n?.title?.rendered || "") &&
      /2082/.test(n?.title?.rendered || "")
    );
    if (has2082Notice) declared[2082] = 3;
  }

  return fillLaunchToSeason(declared, launchFy, seasonStart);
}

async function refreshDividendsFile() {
  const existing = readExistingDividends();
  const byTicker = { ...(existing.byTicker || {}) };
  const sources = { ...(existing.sources || {}) };
  const seasonStart = getDividendSeasonFyStart();

  // 1) Aggregator covering all SIPs
  try {
    const html = await fetchHtml(SIPCALC_DIVIDENDS_URL);
    const scraped = parseSipCalculatorHistory(html);
    for (const [ticker, map] of Object.entries(scraped)) {
      byTicker[ticker] = applyOverrides(ticker, { ...(byTicker[ticker] || {}), ...map });
    }
    sources.aggregator = SIPCALC_DIVIDENDS_URL;
    console.log(`Updated dividends from SIP Calculator Nepal (${Object.keys(scraped).length} schemes)`);
  } catch (error) {
    console.warn("SIP Calculator dividend scrape skipped:", error.message);
  }

  // 2) Official AMC pages (authoritative where available)
  try {
    const html = await fetchHtml(NIBLSF_PAGE);
    byTicker.NIBLSF = applyOverrides(
      "NIBLSF",
      parseFyParenPercents(html, LAUNCH_FY.NIBLSF)
    );
    sources.NIBLSF = NIBLSF_PAGE;
    console.log("Updated NIBLSF from NIMB Ace Capital");
  } catch (error) {
    console.warn("NIBLSF AMC scrape skipped:", error.message);
  }

  try {
    const html = await fetchHtml(NFCF_PAGE);
    byTicker.NFCF = applyOverrides("NFCF", parseNabilDividendHistory(html, LAUNCH_FY.NFCF));
    sources.NFCF = NFCF_PAGE;
    console.log("Updated NFCF from Nabil Invest");
  } catch (error) {
    console.warn("NFCF AMC scrape skipped:", error.message);
  }

  try {
    byTicker.SSIS = applyOverrides("SSIS", await fetchSsisDividendsFromAmc());
    sources.SSIS = SIDDHARTHA_SSIS_FAQ;
    sources.SSIS_notices = "https://www.siddharthacapital.com/notice/ssis-dividend-declaration-fy-2082-83/";
    sources.SSIS_annual = SIDDHARTHA_SSIS_ANNUAL_2081_82;
    console.log("Updated SSIS from Siddhartha Capital official notices/FAQ/annual report");
  } catch (error) {
    console.warn("SSIS AMC scrape skipped:", error.message);
    byTicker.SSIS = applyOverrides("SSIS", fillLaunchToSeason({ 2081: 8, 2082: 3 }, LAUNCH_FY.SSIS, seasonStart));
    sources.SSIS = SIDDHARTHA_SSIS_FAQ;
  }

  // 3) Ensure every tracked ticker has launch→season coverage + overrides.
  // Drop any pre-launch FY keys (aggregators sometimes mix older Siddhartha schemes).
  for (const ticker of Object.keys(LAUNCH_FY)) {
    const launchFy = LAUNCH_FY[ticker];
    const base = normalizeMap(byTicker[ticker] || {});
    for (const fy of Object.keys(base).map(Number)) {
      if (fy < launchFy) delete base[fy];
    }
    const filled = fillLaunchToSeason(base, launchFy, seasonStart);
    byTicker[ticker] = applyOverrides(ticker, filled);
  }

  const payload = {
    source: "AMC pages + ShareSansar notices + SIP Calculator Nepal aggregator",
    updatedAt: new Date().toISOString(),
    note:
      "null = current FY not declared. 0 = completed FY with no dividend. Overrides prefer AMC/ShareSansar over aggregator errors.",
    byTicker,
    sources,
  };
  writeFileSync(DIVIDENDS_OUT, JSON.stringify(payload, null, 2));
  console.log(`Wrote dividends for ${Object.keys(byTicker).length} tickers → ${DIVIDENDS_OUT}`);
}

function normalizeMap(raw) {
  const out = {};
  for (const [key, value] of Object.entries(raw || {})) {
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

function mapFund(row) {
  const ticker = row.ticker;
  const meta = META[ticker] || {};
  return {
    id: ticker.toLowerCase(),
    name: row.name || ticker,
    ticker,
    amc: meta.amc || "See AMC disclosure",
    type: meta.type || "Equity",
    minSip: meta.minSip ?? 1000,
    riskLevel: meta.riskLevel || "Medium",
    parValue: 10,
    nav: row.nav,
    navAsOf: row.navAsOf,
    weeklyNav: row.weeklyNav,
    weeklyNavAsOf: row.weeklyNavAsOf,
    monthlyNav: row.monthlyNav,
    monthlyNavAsOf: row.monthlyNavAsOf,
    fundSize: row.fundSize,
    returns: { "1y": null, "3y": null, "5y": null },
    dividendHistory: [],
    expenseRatio: null,
    navHistory: [
      row.monthlyNav != null ? { date: "monthly", nav: row.monthlyNav } : null,
      row.weeklyNav != null ? { date: row.weeklyNavAsOf || "weekly", nav: row.weeklyNav } : null,
      row.nav != null ? { date: row.navAsOf || "daily", nav: row.nav } : null,
    ].filter(Boolean),
    source: row.source,
    sourceUrl: SHARESANSAR_URL,
    notes:
      "NAV from ShareSansar open-end mutual fund feed (AMC-reported). Returns and dividends are N/A until verified.",
  };
}

async function main() {
  let rows;
  let source = "ShareSansar";
  try {
    rows = await fetchShareSansar();
  } catch (error) {
    console.warn("ShareSansar direct fetch failed:", error.message);
    console.warn("Falling back to yonepse ShareSansar-sourced mirror…");
    rows = await fetchYonepse();
    source = "ShareSansar via yonepse";
  }

  const funds = rows.map(mapFund).filter((f) => f.nav != null).sort((a, b) => a.name.localeCompare(b.name));
  if (!funds.length) throw new Error("No funds with NAV after mapping");

  const payload = {
    source,
    sourceUrl: SHARESANSAR_URL,
    fetchedAt: new Date().toISOString(),
    funds,
  };
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(payload, null, 2));
  console.log(`Wrote ${funds.length} funds → ${OUT}`);
  console.log(`Source: ${source}`);
  console.log(`Fetched at ${payload.fetchedAt}`);

  await refreshDividendsFile();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
