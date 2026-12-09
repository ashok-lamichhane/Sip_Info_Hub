import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import NepaliDate from "nepali-date-converter";
import { fundTypes } from "../data/fundMeta";
import FundTable from "../components/FundTable";
import Disclaimer from "../components/Disclaimer";
import ExternalLink from "../components/ExternalLink";
import useFundData from "../hooks/useFundData";
import { daysOld, NAV_STALE_DAYS } from "../services/fundData";
import { formatFyLabel, getDividendSeasonFyStart } from "../data/verifiedFundStats";

const NATURAL_DIR = { name: "asc", type: "asc", ongoingFee: "asc", minSip: "asc" };

function kathmanduToday() {
  const parts = {};
  new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  })
    .formatToParts(new Date())
    .forEach((p) => {
      if (p.type !== "literal") parts[p.type] = Number(p.value);
    });
  const ad = new Date(parts.year, parts.month - 1, parts.day);
  return {
    ad: ad.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
    bs: new NepaliDate(ad).format("D MMMM YYYY", "en"),
  };
}

function sortValue(f, key) {
  if (key === "name" || key === "type") return f[key];
  const v = f[key];
  return typeof v === "number" ? v : null;
}

export default function Dashboard() {
  const { funds, loading, latestNavDate, sourceLabel, sourceUrl, error } = useFundData();
  const [typeFilter, setTypeFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const today = useMemo(kathmanduToday, []);
  const seasonFy = formatFyLabel(getDividendSeasonFyStart());

  function handleSort(key) {
    if (key === sortBy) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(key);
      setSortDir(NATURAL_DIR[key] || "desc");
    }
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = funds.filter(
      (f) =>
        (typeFilter === "All" || f.type === typeFilter) &&
        (!q || `${f.name} ${f.amc} ${f.ticker}`.toLowerCase().includes(q))
    );
    return [...list].sort((a, b) => {
      const av = sortValue(a, sortBy);
      const bv = sortValue(b, sortBy);
      if (av == null && bv == null) return a.name.localeCompare(b.name);
      if (av == null) return 1; // missing values always last
      if (bv == null) return -1;
      const diff = typeof av === "string" ? av.localeCompare(bv) : av - bv;
      return (sortDir === "asc" ? diff : -diff) || a.name.localeCompare(b.name);
    });
  }, [funds, typeFilter, query, sortBy, sortDir]);

  const navAge = daysOld(latestNavDate);
  const navStale = navAge != null && navAge > NAV_STALE_DAYS;

  return (
    <div className="page">
      <section className="hero" aria-labelledby="hero-title">
        <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "#e8b84a" }}>
          Nepal · open-end mutual funds
        </p>
        <h1 id="hero-title" className="mt-2 font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
          Understand and compare SIPs, in plain language.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed sm:text-lg">
          A SIP (Systematic Investment Plan) lets you put a fixed amount, such as Rs. 1,000, into a
          mutual fund every month. Compare Nepal’s open-end funds side by side, with each figure’s
          date and source shown.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/learn" className="btn bg-white" style={{ color: "#042f2e" }}>
            New to SIPs? Start here
          </Link>
          <Link to="/calculator" className="btn border text-white" style={{ borderColor: "rgba(255,255,255,0.4)" }}>
            Try the SIP calculator
          </Link>
        </div>
        <p className="mt-5 text-sm">
          Today: {today.ad} · {today.bs} BS
        </p>
      </section>

      <Disclaimer />

      <section aria-labelledby="funds-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="funds-title" className="h2">
              Open-end funds you can SIP into
            </h2>
            <p className="muted text-sm">
              {loading ? "Loading…" : `${funds.length} funds`}
              {latestNavDate ? ` · latest NAV date ${latestNavDate}` : ""} · NAVs via{" "}
              <ExternalLink href={sourceUrl}>{sourceLabel}</ExternalLink>
            </p>
          </div>
        </div>

        {error ? <p className="notice-warn" role="alert">{error}</p> : null}
        {navStale ? (
          <p className="notice-warn" role="status">
            <strong>NAVs may be out of date.</strong> The newest NAV we have is from {latestNavDate} (
            {navAge} days ago). Check today’s NAV on the fund manager’s website before buying or
            selling.
          </p>
        ) : null}

        <div className="card flex flex-col gap-3 !p-4 sm:flex-row sm:items-center">
          <label className="flex-1">
            <span className="sr-only">Search funds</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by fund or fund manager"
              className="input"
            />
          </label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by fund type">
            {fundTypes.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={typeFilter === t}
                onClick={() => setTypeFilter(t)}
                className="chip"
              >
                {t}
              </button>
            ))}
          </div>
          <label className="md:hidden">
            <span className="sr-only">Sort by</span>
            <select
              className="input"
              value={`${sortBy}:${sortDir}`}
              onChange={(e) => {
                const [k, d] = e.target.value.split(":");
                setSortBy(k);
                setSortDir(d);
              }}
            >
              <option value="name:asc">Sort: Name (A–Z)</option>
              <option value="nav:desc">Sort: NAV (high–low)</option>
              <option value="lastDividend:desc">Sort: Last dividend</option>
              <option value="ongoingFee:asc">Sort: Yearly fee (low–high)</option>
            </select>
          </label>
        </div>

        {loading && !funds.length ? (
          <div className="card muted" role="status">Loading fund data…</div>
        ) : (
          <FundTable funds={visible} sortBy={sortBy} sortDir={sortDir} onSort={handleSort} seasonFy={seasonFy} />
        )}
      </section>

      <section className="card" aria-labelledby="columns-title">
        <h2 id="columns-title" className="h2">What the columns mean</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold">NAV (Net Asset Value)</dt>
            <dd className="muted">
              The price of one unit. Units start at Rs. 10 (par value). Open-end units are bought from
              and sold back to the fund manager at the NAV, not traded on NEPSE.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Last dividend (FY {seasonFy})</dt>
            <dd className="muted">
              Cash dividend declared for the last completed Nepali fiscal year, as a % of the Rs. 10
              par value. 7% means Rs. 0.70 per unit. It is not the fund’s total return.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Avg. dividend</dt>
            <dd className="muted">
              Simple average of the dividends we could confirm since the fund started. Years not yet
              declared or not verified are left out. Past dividends do not predict future ones.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Yearly fee</dt>
            <dd className="muted">
              Fund management + depository fee, as % of NAV per year, from the fund manager’s page.
              Shown only where we checked it. Exit loads are listed on each fund’s page.
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
