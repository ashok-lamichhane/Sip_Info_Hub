import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fundTypes } from "../data/fundMeta";
import FundTable from "../components/FundTable";
import Disclaimer from "../components/Disclaimer";
import ExternalLink from "../components/ExternalLink";
import NepalClock from "../components/NepalClock";
import Bars3D from "../components/Bars3D";
import Tilt from "../components/Tilt";
import useFundData from "../hooks/useFundData";
import { daysOld, NAV_STALE_DAYS } from "../services/fundData";
import { formatFyLabel, getDividendSeasonFyStart } from "../data/verifiedFundStats";
import { sipYearlyBreakdown } from "../utils/sipCalc";

const NATURAL_DIR = { name: "asc", type: "asc", ongoingFee: "asc", minSip: "asc" };

// Illustration only: Rs. 1,000 a month at an assumed 8% a year.
const HERO_ROWS = sipYearlyBreakdown(1000, 8, 10)
  .filter((r) => r.year % 2 === 0)
  .map((r) => ({ label: `Yr ${r.year}`, invested: r.invested, value: r.value }));

function sortValue(f, key) {
  if (key === "name" || key === "type") return f[key];
  const v = f[key];
  return typeof v === "number" ? v : null;
}

function StatTile({ label, value, sub, accent }) {
  return (
    <Tilt className="card relative overflow-hidden !p-5" max={6}>
      <span className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-20" style={{ background: accent }} aria-hidden="true" />
      <div className="tilt-inner">
        <p className="stat-label">{label}</p>
        <p className="mt-1 font-display text-3xl font-semibold tabular" style={{ color: "#0b1f1e" }}>{value}</p>
        {sub ? <p className="stat-sub">{sub}</p> : null}
      </div>
    </Tilt>
  );
}

const STEPS = [
  { n: "01", t: "Open a Demat account", d: "Plus a bank account and citizenship. Most people already have these from IPOs." },
  { n: "02", t: "Pick a fund", d: "Compare fees, exit load and what the fund invests in. Read its official page." },
  { n: "03", t: "Invest every month", d: "Register online with the fund manager and set up auto-debit." },
];

export default function Dashboard() {
  const { funds, loading, latestNavDate, sourceLabel, sourceUrl, error } = useFundData();
  const [typeFilter, setTypeFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [view, setView] = useState("cards");
  const seasonFy = formatFyLabel(getDividendSeasonFyStart());

  function handleSort(key) {
    if (key === sortBy) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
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
      if (av == null) return 1;
      if (bv == null) return -1;
      const diff = typeof av === "string" ? av.localeCompare(bv) : av - bv;
      return (sortDir === "asc" ? diff : -diff) || a.name.localeCompare(b.name);
    });
  }, [funds, typeFilter, query, sortBy, sortDir]);

  const navAge = daysOld(latestNavDate);
  const navStale = navAge != null && navAge > NAV_STALE_DAYS;
  const counts = fundTypes.slice(1).map((t) => `${funds.filter((f) => f.type === t).length} ${t.toLowerCase()}`);
  const declared = funds.filter((f) => f.lastDividend != null).length;
  const checked = funds.filter((f) => f.checked.length).length;

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="shell grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:py-20 xl:gap-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.16em]" style={{ borderColor: "rgba(232,184,74,.4)", color: "#fde68a" }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: "#e8b84a" }} aria-hidden="true" />
              Nepal · open-end mutual funds
            </p>
            <h1 id="hero-title" className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl xl:text-6xl 3xl:text-7xl">
              Grow your savings, <span className="text-gradient">one month at a time.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed sm:text-lg xl:text-xl">
              A SIP (Systematic Investment Plan) puts a fixed amount, such as Rs. 1,000, into a mutual
              fund every month. Learn how it works and compare Nepal’s SIP funds side by side, with
              every figure’s date and source.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#funds" className="btn-gold">Compare {funds.length || ""} funds</a>
              <Link to="/learn" className="btn-ghost-dark">New to SIPs? Start here</Link>
              <Link to="/calculator" className="btn-ghost-dark">SIP calculator</Link>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:items-end">
            <div className="w-full max-w-xl">
              <NepalClock />
            </div>
            <div className="float card-glass w-full max-w-xl !p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: "#e8b84a" }}>
                How a SIP can add up
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-white">Rs. 1,000 a month for 10 years</p>
              <div className="mt-4">
                <Bars3D rows={HERO_ROWS} height={170} dark caption="Illustration at an assumed 8% a year. Not a forecast." />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="page">
        <section className="-mt-14 grid grid-cols-2 gap-4 sm:-mt-16 lg:grid-cols-4" aria-label="At a glance">
          <StatTile label="Funds tracked" value={loading ? "…" : funds.length} sub={counts.join(" · ")} accent="#14b8a6" />
          <StatTile label="Latest NAV date" value={latestNavDate ? latestNavDate.slice(5).replace("-", "/") : "—"} sub={latestNavDate ? `${latestNavDate.slice(0, 4)} · ${navAge} days ago` : ""} accent="#e8b84a" />
          <StatTile label={`Dividends for FY ${seasonFy}`} value={loading ? "…" : `${declared}/${funds.length}`} sub="funds have declared" accent="#38bdf8" />
          <StatTile label="Checked at source" value={loading ? "…" : `${checked}/${funds.length}`} sub="funds verified on the fund manager’s page" accent="#0f766e" />
        </section>

        <Disclaimer />

        <section id="funds" aria-labelledby="funds-title" className="flex scroll-mt-24 flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Compare</p>
              <h2 id="funds-title" className="h2 mt-1">Open-end funds you can SIP into</h2>
              <p className="muted text-sm">
                NAVs via <ExternalLink href={sourceUrl}>{sourceLabel}</ExternalLink>
                {latestNavDate ? ` · newest NAV ${latestNavDate}` : ""}
              </p>
            </div>
            <div className="segmented hidden md:inline-flex" role="group" aria-label="View">
              <button type="button" aria-pressed={view === "cards"} onClick={() => setView("cards")}>Cards</button>
              <button type="button" aria-pressed={view === "table"} onClick={() => setView("table")}>Table</button>
            </div>
          </div>

          {error ? <p className="notice-warn" role="alert">{error}</p> : null}
          {navStale ? (
            <p className="notice-warn" role="status">
              <strong>NAVs may be out of date.</strong> The newest NAV we have is from {latestNavDate} ({navAge} days
              ago). Check today’s NAV on the fund manager’s website before buying or selling.
            </p>
          ) : null}

          <div className="card z-10 md:sticky md:top-[72px] flex flex-col gap-3 !p-3 sm:flex-row sm:items-center sm:!p-4">
            <label className="flex-1">
              <span className="sr-only">Search funds</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by fund or fund manager" className="input" />
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by fund type">
              {fundTypes.map((t) => (
                <button key={t} type="button" aria-pressed={typeFilter === t} onClick={() => setTypeFilter(t)} className="chip">
                  {t}
                </button>
              ))}
            </div>
            <label className={view === "table" ? "md:hidden" : ""}>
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
                <option value="avgDividend:desc">Sort: Avg. dividend</option>
                <option value="ongoingFee:asc">Sort: Yearly fee (low–high)</option>
              </select>
            </label>
          </div>

          {loading && !funds.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading funds">
              {[0, 1, 2].map((i) => (
                <div key={i} className="card h-56 animate-pulse" style={{ background: "#eef5f4" }} />
              ))}
            </div>
          ) : (
            <FundTable funds={visible} sortBy={sortBy} sortDir={sortDir} onSort={handleSort} seasonFy={seasonFy} view={view} />
          )}
        </section>

        <section aria-labelledby="steps-title" className="grid gap-4 lg:grid-cols-[1fr_2fr] lg:items-center">
          <div>
            <p className="eyebrow">Getting started</p>
            <h2 id="steps-title" className="h2 mt-1">Start a SIP in three steps</h2>
            <p className="mt-2 muted">
              <Link to="/learn" className="link">Read the full beginner’s guide</Link>
            </p>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n}>
                <Tilt className="card h-full" max={8}>
                  <div className="tilt-inner">
                    <span className="font-display text-4xl font-semibold text-gradient" style={{ backgroundImage: "linear-gradient(90deg,#0f766e,#e8b84a)" }}>{s.n}</span>
                    <h3 className="mt-2 font-semibold">{s.t}</h3>
                    <p className="mt-1 text-sm muted">{s.d}</p>
                  </div>
                </Tilt>
              </li>
            ))}
          </ol>
        </section>

        <section className="card" aria-labelledby="columns-title">
          <h2 id="columns-title" className="h2">What the numbers mean</h2>
          <dl className="mt-4 grid gap-5 text-sm sm:grid-cols-2 xl:grid-cols-4">
            <div>
              <dt className="font-semibold">NAV (Net Asset Value)</dt>
              <dd className="muted">The price of one unit. Units start at Rs. 10 (par value). Open-end units are bought from and sold back to the fund manager at the NAV, not traded on NEPSE.</dd>
            </div>
            <div>
              <dt className="font-semibold">Dividend (FY {seasonFy})</dt>
              <dd className="muted">Cash dividend declared for the last completed Nepali fiscal year, as a % of the Rs. 10 par value. 7% means Rs. 0.70 per unit. It is not the fund’s total return.</dd>
            </div>
            <div>
              <dt className="font-semibold">Avg. dividend</dt>
              <dd className="muted">Simple average of the dividends we could confirm since the fund started. Undeclared or unverified years are left out. Past dividends don’t predict future ones.</dd>
            </div>
            <div>
              <dt className="font-semibold">Yearly fee</dt>
              <dd className="muted">Management + depository fee, as % of NAV per year, from the fund manager’s page. “—” means not checked yet. Exit loads are on each fund’s page.</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  );
}
