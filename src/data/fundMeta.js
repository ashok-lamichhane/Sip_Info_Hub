/**
 * Static metadata only (AMC / SIP terms).
 * NAV, returns, and dividends must come from live verified feeds — never invent them here.
 *
 * launchedBsFyStart = first Nepali FY (BS start year) after the fund/SIP was formed.
 * Dividend history never includes years before this.
 */
export const fundMetaByTicker = {
  PSIS: {
    amc: "Prabhu Capital Ltd.",
    type: "Equity",
    minSip: 1000,
    riskLevel: "High",
    launchedBsFyStart: 2081, // allotted Ashad 2082
    sourceUrl: "https://www.sharesansar.com/mutual-fund-navs",
  },
  SSIS: {
    amc: "Siddhartha Capital Ltd.",
    type: "Equity",
    minSip: 1000,
    riskLevel: "High",
    launchedBsFyStart: 2078, // official FAQ: IPO allotted 07 Shrawan 2078
    sourceUrl: "https://www.siddharthacapital.com/ssis-faq/",
  },
  NIBLSF: {
    amc: "NIBL Capital Markets Ltd.",
    type: "Equity",
    minSip: 1000,
    riskLevel: "High",
    launchedBsFyStart: 2076, // allotted Ashad 2076
    sourceUrl: "https://www.sharesansar.com/mutual-fund-navs",
  },
  NI31: {
    amc: "NIC Asia Capital Ltd.",
    type: "Equity",
    minSip: 1000,
    riskLevel: "High",
    launchedBsFyStart: 2078,
    sourceUrl: "https://www.nicasiacapital.com/nav-details",
  },
  KSLY: {
    amc: "Kumari Capital Ltd.",
    type: "Balanced",
    minSip: 1000,
    riskLevel: "Medium",
    launchedBsFyStart: 2079, // IPO Chaitra 2079
    sourceUrl: "https://www.sharesansar.com/mutual-fund-navs",
  },
  NFCF: {
    amc: "Nabil Investment Banking Ltd.",
    type: "Equity",
    minSip: 1000,
    riskLevel: "High",
    launchedBsFyStart: 2079, // issue open 2079-07-23
    sourceUrl: "https://nabilinvest.com.np/investment-banking/mutual-funds/nabil-flexi-cap-fund/",
  },
  NMBSBF: {
    amc: "NMB Capital Ltd.",
    type: "Equity",
    minSip: 1000,
    riskLevel: "High",
    launchedBsFyStart: 2076,
    sourceUrl: "https://www.sharesansar.com/mutual-fund-navs",
  },
  SLK: {
    amc: "Laxmi Capital Market Ltd.",
    type: "Balanced",
    minSip: 1000,
    riskLevel: "Medium",
    launchedBsFyStart: 2077,
    sourceUrl: "https://www.sharesansar.com/mutual-fund-navs",
  },
  CSBY: {
    amc: "Citizens Capital Ltd.",
    type: "Equity",
    minSip: 1000,
    riskLevel: "High",
    launchedBsFyStart: 2081,
    sourceUrl: "https://www.sharesansar.com/mutual-fund-navs",
  },
  ELIS: {
    amc: "NIC Asia Capital Ltd.",
    type: "Equity",
    minSip: 1000,
    riskLevel: "High",
    launchedBsFyStart: 2080,
    sourceUrl: "https://www.nicasiacapital.com/nav-details",
  },
  NADDF: {
    amc: "NIC Asia Capital Ltd.",
    type: "Debt",
    minSip: 500,
    riskLevel: "Low",
    launchedBsFyStart: 2077,
    sourceUrl: "https://www.nicasiacapital.com/nav-details",
  },
  SFF: {
    amc: "Sanima Capital Ltd.",
    type: "Equity",
    minSip: 1000,
    riskLevel: "High",
    launchedBsFyStart: 2080,
    sourceUrl: "https://www.sharesansar.com/mutual-fund-navs",
  },
  MSIP: {
    amc: "Machhapuchchhre Capital Ltd.",
    type: "Equity",
    minSip: 1000,
    riskLevel: "High",
    launchedBsFyStart: 2082,
    sourceUrl: "https://www.sharesansar.com/mutual-fund-navs",
  },
  GSYA: {
    amc: "Garima Capital Ltd.",
    type: "Equity",
    minSip: 1000,
    riskLevel: "High",
    launchedBsFyStart: 2081,
    sourceUrl: "https://www.sharesansar.com/mutual-fund-navs",
  },
};

export const fundTypes = ["All", "Equity", "Debt", "Balanced"];

export const DATA_SOURCES = {
  primaryName: "ShareSansar Mutual Fund NAVs",
  primaryUrl: "https://www.sharesansar.com/mutual-fund-navs",
  mirrorName: "yonepse OMF feed (ShareSansar-sourced)",
  mirrorUrl: "https://shubhamnpk.github.io/yonepse/data/OMF.json",
};
