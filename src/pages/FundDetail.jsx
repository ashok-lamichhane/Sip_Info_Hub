import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import useFundData from "../hooks/useFundData";
import Disclaimer from "../components/Disclaimer";
import ExternalLink from "../components/ExternalLink";
import ProjectionInputs from "../components/ProjectionInputs";
import { TypeBadge } from "../components/FundTable";
import Bars3D from "../components/Bars3D";
import { sipFutureValue, sipYearlyBreakdown, fmtNPR, fmtPct, clampNum } from "../utils/sipCalc";
import { daysOld, NAV_STALE_DAYS, DATA_SOURCES } from "../services/fundData";
import { getDividendSource } from "../data/verifiedFundStats";

function Stat({ label, value, sub }) {
  return (
    <div className="card lift !p-4">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub ? <div className="stat-sub">{sub}</div> : null}
    </div>
  );
}

function BackLink() {
  return (
    <Link to="/" className="link text-sm">
      ← All funds
    </Link>
  );
}

export default function FundDetail() {
  const { id } = useParams();
  const { funds, loading } = useFundData();
  const fund = funds.find((f) => f.id === String(id).toLowerCase());
  const [monthly, setMonthly] = useState(1000);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState(8);

  if (!fund) {
    return (
      <div className="page">
        <BackLink />
        <p className="muted" role="status">{loading ? "Loading fund…" : "We couldn’t find that fund."}</p>
      </div>
    );
  }

  const navAge = daysOld(fund.navAsOf);
  const navStale = navAge != null && navAge > NAV_STALE_DAYS;
  const m = clampNum(monthly, 0, 10_000_000, 0);
  const r = clampNum(rate, 0, 30, 0);
  const months = years * 12;
  const invested = m * months;
  const value = sipFutureValue(m, r, months);
  const dividendSource = getDividendSource(fund.ticker);
  const step = Math.max(1, Math.ceil(years / 8));
  const projRows = sipYearlyBreakdown(m, r, years)
    .filter((row) => row.year === years || row.year % step === 0)
    .map((row) => ({ label: `Yr ${row.year}`, invested: row.invested, value: row.value }));

  return (
    <>
      <section className="hero">
        <div className="shell grid items-center gap-8 pb-20 pt-8 sm:pt-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="flex flex-col gap-3">
            <Link to="/" className="text-sm font-semibold" style={{ color: "#5eead4" }}>← All funds</Link>
            <div className="flex flex-wrap items-center gap-2">
              <TypeBadge type={fund.type} />
              <span className="text-xs font-bold tracking-widest" style={{ color: "#9fe0d6" }}>{fund.ticker}</span>
            </div>
            <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl xl:text-5xl">{fund.name}</h1>
            <p>
              Managed by {fund.amc}
              {fund.officialUrl ? (
                <>
                  {" · "}
                  <ExternalLink href={fund.officialUrl} className="font-semibold underline" style={{ color: "#fde68a" }}>Official fund page</ExternalLink>
                </>
              ) : null}
            </p>
          </div>
          <div className="float card-glass w-full !p-6 lg:max-w-md lg:justify-self-end">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: "#e8b84a" }}>NAV per unit</p>
            <p className="mt-1 font-display text-5xl font-semibold tabular"><span className="text-gradient">Rs. {fund.nav.toFixed(2)}</span></p>
            <p className="mt-1 text-sm" style={navStale ? { color: "#fde68a", fontWeight: 600 } : undefined}>
              as of {fund.navAsOf || "unknown date"}{navStale ? ` · ${navAge} days old` : ""}
            </p>
            {fund.weeklyNav != null ? (
              <p className="mt-2 text-sm">
                Previous: Rs. {fund.weeklyNav.toFixed(2)}{" "}
                <span style={{ color: fund.nav >= fund.weeklyNav ? "#5eead4" : "#fca5a5" }}>
                  ({fund.nav >= fund.weeklyNav ? "▲" : "▼"} {Math.abs(((fund.nav - fund.weeklyNav) / fund.weeklyNav) * 100).toFixed(2)}%)
                </span>
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <div className="page -mt-16">
      {fund.checked.length ? (
        <p className="notice-info">
          Checked against the fund manager’s own page on {fund.checkedOn}: {fund.checked.join(", ")}.
          Anything else below comes from secondary sources.
        </p>
      ) : (
        <p className="notice-warn">
          We haven’t yet checked this fund’s details against the fund manager’s own page. Treat the
          fund manager name, type and dividends as unconfirmed.
        </p>
      )}

      <section aria-labelledby="facts-title">
        <h2 id="facts-title" className="sr-only">Key facts</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat
            label="Avg. dividend"
            value={fund.avgDividend == null ? "N/A" : fmtPct(fund.avgDividend)}
            sub={fund.avgDividendYears ? `over ${fund.avgDividendYears} confirmed year(s)` : "No confirmed years"}
          />
          <Stat
            label={`Dividend FY ${fund.seasonFy}`}
            value={fund.lastDividend == null ? "N/A" : fmtPct(fund.lastDividend)}
            sub={fund.lastDividend == null ? "Not declared or not verified" : "of Rs. 10 par value"}
          />
          <Stat
            label="Yearly fee"
            value={fund.ongoingFee == null ? "—" : fmtPct(fund.ongoingFee)}
            sub={
              fund.fees
                ? `Management ${fmtPct(fund.fees.management)} + depository ${fmtPct(fund.fees.depository)}${
                    fund.fees.supervisor ? `; supervisor: ${fund.fees.supervisor}` : ""
                  }`
                : "Check with fund manager"
            }
          />
          <Stat
            label="Minimum SIP"
            value={fund.minSip == null ? "—" : fmtNPR(fund.minSip)}
            sub={fund.minSip == null ? "Check with fund manager" : "per month"}
          />
        </div>
        <dl className="card mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold">Exit load (charge for selling early)</dt>
            <dd className="muted">{fund.exitLoad || "Check with fund manager"}</dd>
          </div>
          <div>
            <dt className="font-semibold">Previous NAV</dt>
            <dd className="muted">
              {fund.weeklyNav != null
                ? `Rs. ${fund.weeklyNav.toFixed(2)} (weekly NAV, ${fund.weeklyNavAsOf || "date unknown"})`
                : "Not available"}
            </dd>
          </div>
          {fund.fundSize ? (
            <div>
              <dt className="font-semibold">Fund size</dt>
              <dd className="muted">{fmtNPR(fund.fundSize)}</dd>
            </div>
          ) : null}
          <div>
            <dt className="font-semibold">NAV source</dt>
            <dd className="muted">
              <ExternalLink href={DATA_SOURCES.primaryUrl}>ShareSansar</ExternalLink> (fund managers report
              NAVs; the official figure is on the fund manager’s site)
            </dd>
          </div>
        </dl>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
      <section className="card" aria-labelledby="div-title">
        <h2 id="div-title" className="h2">Dividend history</h2>
        <p className="mt-1 text-sm muted">
          Cash dividend per fiscal year as % of the Rs. 10 par value. Years before the fund started are
          not shown. Average of confirmed years:{" "}
          <strong>{fund.avgDividend == null ? "N/A" : fmtPct(fund.avgDividend)}</strong>
          {fund.avgDividendYears ? ` over ${fund.avgDividendYears} year(s)` : ""}.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Fiscal year</th>
                <th scope="col" className="!text-right">Dividend</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {fund.dividendHistory.map((row) => (
                <tr key={row.year}>
                  <td className="font-semibold tabular">{row.fyLabel}</td>
                  <td className="text-right font-bold tabular">
                    {row.dividendPct == null ? "N/A" : fmtPct(row.dividendPct)}
                  </td>
                  <td className="muted">{row.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {dividendSource ? (
          <p className="mt-3 text-xs muted">
            Source: <ExternalLink href={dividendSource}>{new URL(dividendSource).hostname}</ExternalLink>
          </p>
        ) : (
          <p className="mt-3 text-xs muted">
            Source: SIP Calculator Nepal dividend list (secondary source), cross-checked with ShareSansar
            notices where available.
          </p>
        )}
      </section>

      <section className="card" aria-labelledby="proj-title">
        <h2 id="proj-title" className="h2">What could a SIP grow to?</h2>
        <p className="mt-1 text-sm muted">
          An illustration using a steady return you choose. Real NAVs go up and down, and this fund’s
          dividends are not used as a forecast.
        </p>
        <div className="mt-4">
          <ProjectionInputs
            monthly={monthly}
            setMonthly={setMonthly}
            years={years}
            setYears={setYears}
            rate={rate}
            setRate={setRate}
          />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Stat label="You invest" value={fmtNPR(invested)} />
          <Stat label={`Value at ${r}% a year`} value={fmtNPR(value)} />
          <Stat label="Growth" value={fmtNPR(value - invested)} sub="Before exit load and tax" />
        </div>
        <div className="mt-5">
          <Bars3D rows={projRows} height={200} caption={`At an assumed ${r}% a year. Not a forecast.`} />
        </div>
      </section>
      </div>

      <Disclaimer />
      </div>
    </>
  );
}
