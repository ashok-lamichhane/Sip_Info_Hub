import React, { useEffect, useMemo, useState } from "react";
import NepaliDate from "nepali-date-converter";
import { fundTypes } from "../data/fundMeta";
import FundTable from "../components/FundTable";
import StatCard from "../components/StatCard";
import { loadFundData, scheduleDailyRefresh, DATA_SOURCES } from "../services/fundData";
import { totalAverageReturn } from "../utils/nepaliFiscal";

NepaliDate.language = "np";

export default function Dashboard() {
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("nav");
  const [sortDir, setSortDir] = useState("desc"); // "asc" | "desc"
  const [query, setQuery] = useState("");

  // Natural first direction for each column (click the same header again to flip).
  const naturalDir = {
    nav: "desc",
    "1y": "desc",
    total: "desc",
    "3y": "desc",
    risk: "desc",
    expense: "asc",
    sip: "asc",
  };

  function handleSortChange(key) {
    if (key === sortBy) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
      return;
    }
    setSortBy(key);
    setSortDir(naturalDir[key] || "desc");
  }
  const [now, setNow] = useState(new Date());
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sourceLabel, setSourceLabel] = useState(DATA_SOURCES.primaryName);
  const [sourceUrl, setSourceUrl] = useState(DATA_SOURCES.primaryUrl);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;

    async function load(forceRefresh = false) {
      setLoading(true);
      const result = await loadFundData({ forceRefresh });
      if (!active) return;
      setFunds(result.funds || []);
      setSourceLabel(result.sourceLabel || DATA_SOURCES.primaryName);
      setSourceUrl(result.sourceUrl || DATA_SOURCES.primaryUrl);
      setLoading(false);
    }

    load(false);
    const refreshTimer = scheduleDailyRefresh(() => load(true));

    return () => {
      active = false;
      if (refreshTimer) window.clearTimeout(refreshTimer);
    };
  }, []);

  const englishDateTime = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        dateStyle: "full",
        timeStyle: "medium",
        timeZone: "Asia/Kathmandu",
      }).format(now),
    [now]
  );

  const nepaliDateTime = useMemo(() => formatNepaliDateTime(now), [now]);

  const resolvedFunds = useMemo(() => {
    return (funds || [])
      .filter(Boolean)
      .map((fund) => ({
        ...fund,
        returns: fund.returns || { "1y": null, totalAvg: null, "3y": null, "5y": null },
      }));
  }, [funds]);

  const filtered = useMemo(() => {
    if (!resolvedFunds.length) return [];
    let list = resolvedFunds.filter((f) => (typeFilter === "All" ? true : f.type === typeFilter));
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.amc.toLowerCase().includes(q) ||
          f.ticker.toLowerCase().includes(q)
      );
    }

    const riskRank = { High: 3, Medium: 2, Low: 1 };

    return [...list].sort((a, b) => {
      let aVal;
      let bVal;

      if (sortBy === "nav") {
        aVal = typeof a.nav === "number" ? a.nav : null;
        bVal = typeof b.nav === "number" ? b.nav : null;
      } else if (sortBy === "total" || sortBy === "3y") {
        aVal = totalAverageReturn(a);
        bVal = totalAverageReturn(b);
      } else if (sortBy === "1y") {
        aVal = typeof a.returns?.["1y"] === "number" ? a.returns["1y"] : null;
        bVal = typeof b.returns?.["1y"] === "number" ? b.returns["1y"] : null;
      } else if (sortBy === "expense") {
        aVal = typeof a.expenseRatio === "number" ? a.expenseRatio : null;
        bVal = typeof b.expenseRatio === "number" ? b.expenseRatio : null;
      } else if (sortBy === "sip") {
        aVal = typeof a.minSip === "number" ? a.minSip : null;
        bVal = typeof b.minSip === "number" ? b.minSip : null;
      } else if (sortBy === "risk") {
        aVal = riskRank[a.riskLevel] ?? null;
        bVal = riskRank[b.riskLevel] ?? null;
      } else {
        aVal = null;
        bVal = null;
      }

      // Missing values always sink to the bottom, regardless of direction.
      const aMissing = aVal == null || Number.isNaN(Number(aVal));
      const bMissing = bVal == null || Number.isNaN(Number(bVal));
      if (aMissing && bMissing) return a.name.localeCompare(b.name);
      if (aMissing) return 1;
      if (bMissing) return -1;

      const diff = Number(aVal) - Number(bVal);
      if (diff !== 0) return sortDir === "asc" ? diff : -diff;
      return a.name.localeCompare(b.name);
    });
  }, [resolvedFunds, typeFilter, sortBy, sortDir, query]);

  const withReturns = resolvedFunds.filter((f) => typeof f.returns?.["1y"] === "number");
  const best = withReturns.length
    ? [...withReturns].sort((a, b) => b.returns["1y"] - a.returns["1y"])[0]
    : null;
  const highestNav = resolvedFunds.length
    ? [...resolvedFunds].sort((a, b) => (b.nav ?? -Infinity) - (a.nav ?? -Infinity))[0]
    : null;
  const highestTotalAvgFund = resolvedFunds.length
    ? [...resolvedFunds].sort(
        (a, b) => (totalAverageReturn(b) ?? 0) - (totalAverageReturn(a) ?? 0)
      )[0]
    : null;
  const highestTotalAvg = highestTotalAvgFund
    ? (totalAverageReturn(highestTotalAvgFund) ?? 0).toFixed(2)
    : "0.00";
  const seasonFy = resolvedFunds[0]?.returns?.seasonFy;

  return (
    <div className="page-shell max-w-6xl">
      <section className="hero-panel">
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <p className="hero-kicker">Nepal mutual funds</p>
            <h1 className="hero-title">Compare SIPs with clarity — in one place.</h1>
            <p className="hero-copy">
              A clear view of Nepal’s open-end mutual funds — live NAVs, dividend history, and
              practical SIP insights drawn from verified sources. Where figures cannot be confirmed,
              we show N/A so you can compare with confidence.
            </p>
          </div>
          <div className="hero-clock shrink-0">
            <p className="hero-clock-label">Nepal time</p>
            <p className="hero-clock-main">{englishDateTime}</p>
            <p className="hero-clock-sub">{nepaliDateTime}</p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Highest NAV"
          value={highestNav?.nav != null ? highestNav.nav.toFixed(2) : "—"}
          sub={highestNav?.name || "Waiting for fund data"}
          tone="up"
        />
        <StatCard
          label={seasonFy ? `Best return (${seasonFy})` : "Best return"}
          value={best ? `${best.returns["1y"]}%` : "N/A"}
          sub={best?.name || "Awaiting FY dividend declarations"}
          tone="up"
        />
        <StatCard
          label="Total Average (Highest)"
          value={`${highestTotalAvg}%`}
          sub={
            highestTotalAvgFund
              ? highestTotalAvgFund.name
              : "Awaiting fund averages"
          }
          tone="up"
        />
      </div>

      {loading && !funds.length ? (
        <div className="surface-card p-5 text-sm" style={{ color: "#0f766e" }}>
          Loading verified NAV data from ShareSansar…
        </div>
      ) : null}

      <div className="filter-bar">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by SIP name"
          className="input-field min-w-[220px] flex-1"
        />
        <div className="flex flex-wrap gap-2">
          {fundTypes.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={"filter-chip" + (typeFilter === t ? " is-active" : "")}
            >
              {t}
            </button>
          ))}
        </div>
        <select
          value={sortBy}
          onChange={(e) => handleSortChange(e.target.value)}
          className="input-field"
          style={{
            width: "auto",
            minWidth: "11rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            fontSize: "0.7rem",
          }}
        >
          <option value="nav">Sort: NAV</option>
          <option value="1y">Sort: Return</option>
          <option value="total">Sort: Total Average</option>
          <option value="expense">Sort: Expense Ratio</option>
          <option value="sip">Sort: Min. SIP</option>
          <option value="risk">Sort: Risk</option>
        </select>
      </div>

      <FundTable funds={filtered} sortBy={sortBy} sortDir={sortDir} onSortChange={handleSortChange} />

      <p className="text-sm leading-relaxed" style={{ color: "#475569" }}>
        NAV figures are AMC-reported and aggregated via{" "}
        <a href={sourceUrl} target="_blank" rel="noreferrer" style={{ color: "#0f766e", fontWeight: 600 }}>
          {sourceLabel}
        </a>
        . Not investment advice — confirm the latest NAV with the AMC before investing.
      </p>
    </div>
  );
}

function formatNepaliDateTime(date) {
  const nepaliDigits = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
  const toNepaliDigits = (value) => String(value).replace(/[0-9]/g, (digit) => nepaliDigits[Number(digit)]);

  // Wall-clock fields in Kathmandu (UTC+5:45), regardless of viewer's timezone.
  const parts = {};
  new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false,
  })
    .formatToParts(date)
    .forEach((part) => {
      if (part.type !== "literal") parts[part.type] = part.value;
    });

  const khKathmandu = new Date(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour) % 24,
    Number(parts.minute),
    Number(parts.second)
  );

  const nepDate = new NepaliDate(khKathmandu);
  const dateLabel = nepDate.format("ddd, D MMMM YYYY");

  let hours = Number(parts.hour) % 24;
  const minutes = toNepaliDigits(String(parts.minute).padStart(2, "0"));
  const seconds = toNepaliDigits(String(parts.second).padStart(2, "0"));
  const meridiem = hours >= 12 ? "अपराह्न" : "पूर्वाह्न";
  hours = hours % 12 || 12;

  return `${dateLabel}, ${toNepaliDigits(String(hours))}:${minutes}:${seconds} ${meridiem}`;
}
