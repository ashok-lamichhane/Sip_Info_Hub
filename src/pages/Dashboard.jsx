import React, { useEffect, useMemo, useState } from "react";
import { fundTypes } from "../data/fundMeta";
import FundTable from "../components/FundTable";
import StatCard from "../components/StatCard";
import { loadFundData, scheduleDailyRefresh, DATA_SOURCES } from "../services/fundData";
import { totalAverageReturn } from "../utils/nepaliFiscal";

export default function Dashboard() {
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("nav");
  const [query, setQuery] = useState("");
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
        aVal = a.nav ?? Number.NEGATIVE_INFINITY;
        bVal = b.nav ?? Number.NEGATIVE_INFINITY;
      } else if (sortBy === "total" || sortBy === "3y") {
        aVal = totalAverageReturn(a) ?? 0;
        bVal = totalAverageReturn(b) ?? 0;
      } else if (sortBy === "1y") {
        aVal = typeof a.returns?.["1y"] === "number" ? a.returns["1y"] : 0;
        bVal = typeof b.returns?.["1y"] === "number" ? b.returns["1y"] : 0;
      } else if (sortBy === "expense") {
        // Lower expense first when sorting by expense ratio.
        aVal = typeof a.expenseRatio === "number" ? a.expenseRatio : Number.POSITIVE_INFINITY;
        bVal = typeof b.expenseRatio === "number" ? b.expenseRatio : Number.POSITIVE_INFINITY;
        if (aVal !== bVal) return aVal - bVal;
        return a.name.localeCompare(b.name);
      } else if (sortBy === "sip") {
        // Lower min SIP first.
        aVal = typeof a.minSip === "number" ? a.minSip : Number.POSITIVE_INFINITY;
        bVal = typeof b.minSip === "number" ? b.minSip : Number.POSITIVE_INFINITY;
        if (aVal !== bVal) return aVal - bVal;
        return a.name.localeCompare(b.name);
      } else if (sortBy === "risk") {
        aVal = riskRank[a.riskLevel] ?? 0;
        bVal = riskRank[b.riskLevel] ?? 0;
      } else {
        aVal = 0;
        bVal = 0;
      }

      if (bVal !== aVal) return bVal - aVal;
      return a.name.localeCompare(b.name);
    });
  }, [resolvedFunds, typeFilter, sortBy, query]);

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
          onChange={(e) => setSortBy(e.target.value)}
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

      <FundTable funds={filtered} sortBy={sortBy} onSortChange={setSortBy} />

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
  const weekdays = ["आइतबार", "सोमबार", "मङ्गलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"];
  const months = [
    "बैशाख",
    "जेठ",
    "असार",
    "साउन",
    "भदौ",
    "असोज",
    "कार्तिक",
    "मंसिर",
    "पुष",
    "माघ",
    "फागुन",
    "चैत",
  ];

  const nepaliDigits = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
  const toNepaliDigits = (value) => String(value).replace(/[0-9]/g, (digit) => nepaliDigits[Number(digit)]);

  const weekday = weekdays[date.getDay()];
  const month = months[date.getMonth()];
  const day = toNepaliDigits(date.getDate());
  const year = toNepaliDigits(date.getFullYear() + 56);
  let hours = date.getHours();
  const minutes = toNepaliDigits(String(date.getMinutes()).padStart(2, "0"));
  const seconds = toNepaliDigits(String(date.getSeconds()).padStart(2, "0"));
  const meridiem = hours >= 12 ? "अपराह्न" : "पूर्वाह्न";
  hours = hours % 12 || 12;

  return `${weekday}, ${day} ${month} ${year}, ${toNepaliDigits(String(hours))}:${minutes}:${seconds} ${meridiem}`;
}
