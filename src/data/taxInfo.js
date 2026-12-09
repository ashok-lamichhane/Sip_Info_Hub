/**
 * Plain-language tax notes. Deliberately no rate is used in any calculation:
 * rates on listed securities were changed in 2026, and open-end SIP units are
 * not listed, so the rate that applies must be confirmed with the fund manager
 * or the Inland Revenue Department. Re-check this text every budget (Jestha 15).
 */
export const TAX_NOTES_CHECKED_ON = "2026-12-09";

export const TAX_NOTES = [
  "When you redeem (sell) SIP units at a profit, the fund manager deducts capital gains tax under the Income Tax Act, 2058 before paying you.",
  "The rate depends on how long you held the units and on the current Finance Act. In September 2026 the government approved lower rates for listed securities (reported as 3.75% for holdings over 365 days and 5% for shorter holdings). Open-end SIP units are not listed on NEPSE, so ask your fund manager which rate applies to you.",
  "Most funds also charge an exit load (often around 1.5%) if you redeem within the first 1–2 years. Check the fund's own page.",
];

export const TAX_SOURCES = [
  { name: "Inland Revenue Department", url: "https://ird.gov.np/" },
  {
    name: "Farsight Nepal: Government proposes capital gains tax cut (15 Sep 2026)",
    url: "https://farsightnepal.com/news/government-proposes-capital-gains-tax-cut-in-21-point-capital-market-revival-plan/",
  },
];
