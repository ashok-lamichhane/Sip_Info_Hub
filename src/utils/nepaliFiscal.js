/**
 * Nepal fiscal year helpers + total average from verified dividend returns.
 */

import {
  totalDividendAverage,
  formatFyLabel,
  getDividendSeasonFyStart,
} from "../data/verifiedFundStats";

export function getNepaliFiscalYear(date = new Date()) {
  return formatFyLabel(getDividendSeasonFyStart(date));
}

export function adYearToNepaliFiscalYear(adYear) {
  const year = Number(adYear);
  if (!Number.isFinite(year)) return String(adYear);
  // Map AD calendar year labels onto FY ending mid-year → startBs = year+56
  return formatFyLabel(year + 56);
}

export function formatFiscalYear(startBs) {
  return formatFyLabel(startBs);
}

/** BS FY start year that contains the given calendar date. */
export function fyStartForDate(date = new Date()) {
  return getDividendSeasonFyStart(date instanceof Date ? date : new Date(date));
}

/**
 * Total average return = average of all FY dividend % since fund launch
 * (or since fromDate / fromFyStart). N/A years counted as 0.
 */
export function totalAverageReturn(fund, { fromDate, fromFyStart } = {}) {
  if (
    fromDate == null &&
    fromFyStart == null &&
    typeof fund?.returns?.totalAvg === "number" &&
    Number.isFinite(fund.returns.totalAvg)
  ) {
    return fund.returns.totalAvg;
  }
  // Backward compat if older cached payload still has "3y" as total avg.
  if (
    fromDate == null &&
    fromFyStart == null &&
    typeof fund?.returns?.["3y"] === "number" &&
    Number.isFinite(fund.returns["3y"])
  ) {
    return fund.returns["3y"];
  }

  const startFy =
    typeof fromFyStart === "number"
      ? fromFyStart
      : fromDate
        ? fyStartForDate(fromDate)
        : undefined;

  return totalDividendAverage(fund?.ticker, {
    launchedBsFyStart: fund?.launchedBsFyStart,
    fromFyStart: startFy,
  });
}

/** @deprecated Use totalAverageReturn */
export function threeYearAverageReturn(fund, options) {
  return totalAverageReturn(fund, options);
}
