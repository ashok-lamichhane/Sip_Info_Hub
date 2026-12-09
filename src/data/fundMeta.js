/**
 * Static facts about each open-end (SIP) fund.
 *
 * Rules for editing this file (see README → "Updating the data"):
 *  - Only add a figure you have read on the fund manager's own page, prospectus,
 *    or an official notice. Put that URL in `officialUrl` / `sources`.
 *  - If you cannot confirm a figure, leave it `null`. The UI shows
 *    "Check with fund manager" instead of a number. Never guess.
 *  - Update `checkedOn` (AD, YYYY-MM-DD) and `checked` whenever you re-verify.
 *
 * NAVs and dividends are NOT stored here: NAV comes from public/funds.json
 * (daily refresh) and dividends from public/dividends.json.
 *
 * This file is plain JS with no JSX so scripts/refresh-funds.mjs can import it.
 */

export const FACTS_CHECKED_ON = "2026-12-09";

export const fundMetaByTicker = {
  NIBLSF: {
    amc: "NIMB Ace Capital Ltd.",
    type: "Equity",
    // Allotted 24/03/2076 BS (09/07/2019 AD) — first full FY is 2076/77.
    launchedBsFyStart: 2076,
    minSip: null,
    fees: { management: 1.25, depository: 0.2, supervisor: "0.12% of NAV" },
    exitLoad: "1.5% within 6 months, falling to 0.75% at 18–24 months; none after 24 months",
    officialUrl: "https://nimbacecapital.com/nibl-sahabhagita-fund/",
    checked: ["fund manager", "fees", "exit load", "allotment date", "dividend history"],
    checkedOn: "2026-12-09",
  },
  NFCF: {
    amc: "Nabil Investment Banking Ltd.",
    type: "Equity",
    launchedBsFyStart: 2079, // issue opened 2079-07-23 BS
    minSip: null,
    fees: { management: 1.5, depository: 0.2, supervisor: "Rs. 20,000 per meeting per supervisor" },
    exitLoad: "1.5% up to 12 months, 0.75% for 12–24 months, none after 24 months",
    officialUrl: "https://nabilinvest.com.np/investment-banking/mutual-funds/nabil-flexi-cap-fund/",
    checked: ["fund manager", "fees", "exit load", "issue date", "dividend history"],
    checkedOn: "2026-12-09",
  },
  NI31: {
    amc: "Nabil Investment Banking Ltd.",
    type: "Equity",
    // Scheme page published Shrawan 2082 (Aug 2025): no completed FY before 2082/83.
    launchedBsFyStart: 2082,
    minSip: null,
    fees: { management: 1.5, depository: 0.2, supervisor: null },
    exitLoad: "1.5% up to 12 months, 0.75% for 12–24 months, none after 24 months",
    officialUrl: "https://nabilinvest.com.np/investment-banking/mutual-funds/ni-31/",
    checked: ["fund manager", "fees", "exit load"],
    checkedOn: "2026-12-09",
  },
  SSIS: {
    amc: "Siddhartha Capital Ltd.",
    type: "Equity",
    launchedBsFyStart: 2078, // IPO allotted 07 Shrawan 2078
    minSip: 1000,
    fees: null,
    exitLoad: "1.5% within 1 year of purchase; none after 1 year",
    officialUrl: "https://www.siddharthacapital.com/ssis-faq/",
    checked: ["fund manager", "minimum SIP", "exit load", "allotment date"],
    checkedOn: "2026-12-09",
  },
  SLK: {
    amc: "Laxmi Sunrise Capital Ltd.",
    type: "Balanced",
    launchedBsFyStart: 2077,
    minSip: null,
    fees: null,
    exitLoad: null,
    officialUrl: "https://lscapital.com.np/",
    checked: ["fund manager"],
    checkedOn: "2026-12-09",
  },
  MSIP: {
    amc: "Machhapuchchhre Capital Ltd.",
    type: "Equity",
    launchedBsFyStart: 2082,
    minSip: 1000,
    fees: null,
    exitLoad: null,
    officialUrl: "https://sip.mcl.com.np/",
    checked: ["fund manager", "minimum SIP"],
    checkedOn: "2026-12-09",
  },
  // ---- Not yet checked against the fund manager's own page ----
  PSIS: {
    amc: "Prabhu Capital Ltd.",
    type: "Equity",
    launchedBsFyStart: 2081,
    minSip: null,
    fees: null,
    exitLoad: null,
    officialUrl: null,
    checked: [],
    checkedOn: null,
  },
  NMBSBF: {
    amc: "NMB Capital Ltd.",
    type: "Equity",
    launchedBsFyStart: 2076,
    minSip: null,
    fees: null,
    exitLoad: null,
    officialUrl: null,
    checked: [],
    checkedOn: null,
  },
  KSLY: {
    amc: "Kumari Capital Ltd.",
    type: "Balanced",
    launchedBsFyStart: 2079,
    minSip: null,
    fees: null,
    exitLoad: null,
    officialUrl: null,
    checked: [],
    checkedOn: null,
  },
  CSBY: {
    amc: "Citizens Capital Ltd.",
    type: "Equity",
    launchedBsFyStart: 2081,
    minSip: null,
    fees: null,
    exitLoad: null,
    officialUrl: null,
    checked: [],
    checkedOn: null,
  },
  ELIS: {
    amc: "NIC Asia Capital Ltd.",
    type: "Equity",
    launchedBsFyStart: 2080,
    minSip: null,
    fees: null,
    exitLoad: null,
    officialUrl: null,
    checked: [],
    checkedOn: null,
  },
  NADDF: {
    amc: "NIC Asia Capital Ltd.",
    type: "Debt",
    launchedBsFyStart: 2077,
    minSip: null,
    fees: null,
    exitLoad: null,
    officialUrl: null,
    checked: [],
    checkedOn: null,
  },
  SFF: {
    amc: "Sanima Capital Ltd.",
    type: "Equity",
    launchedBsFyStart: 2080,
    minSip: null,
    fees: null,
    exitLoad: null,
    officialUrl: null,
    checked: [],
    checkedOn: null,
  },
  GSYA: {
    amc: "Garima Capital Ltd.",
    type: "Equity",
    launchedBsFyStart: 2081,
    minSip: null,
    fees: null,
    exitLoad: null,
    officialUrl: null,
    checked: [],
    checkedOn: null,
  },
};

/** Ongoing yearly fee in % of NAV (management + depository), or null if unknown. */
export function ongoingFeePct(meta) {
  const f = meta?.fees;
  if (!f || typeof f.management !== "number") return null;
  return Math.round((f.management + (typeof f.depository === "number" ? f.depository : 0)) * 100) / 100;
}

/** Typical risk for a fund type. This is our plain-language label, not an official rating. */
export const RISK_BY_TYPE = { Equity: "Higher", Balanced: "Medium", Debt: "Lower" };

export const fundTypes = ["All", "Equity", "Balanced", "Debt"];

export const DATA_SOURCES = {
  primaryName: "ShareSansar — Mutual Fund NAVs",
  primaryUrl: "https://www.sharesansar.com/mutual-fund-navs",
  mirrorName: "yonepse OMF feed (copy of ShareSansar data)",
  mirrorUrl: "https://shubhamnpk.github.io/yonepse/data/market/omf.json",
};

export const OFFICIAL_LINKS = [
  { name: "Securities Board of Nepal (SEBON) — regulator of mutual funds", url: "https://www.sebon.gov.np/" },
  { name: "Inland Revenue Department — tax rules", url: "https://ird.gov.np/" },
  { name: "CDS and Clearing Ltd. (CDSC) — Demat / MeroShare", url: "https://cdsc.com.np/" },
  { name: "MeroShare — see the units you hold", url: "https://meroshare.cdsc.com.np/" },
];
