# SIP Info Hub (Nepal)

**Live site:** https://smartaichoice.me/

A free, beginner-friendly website that explains how **SIPs (Systematic Investment Plans)** work in
Nepal and compares the country's open-end mutual funds side by side: NAV, dividend history, fees and
minimum SIP, with the date and source of each figure.

> **Disclaimer.** SIP Info Hub is educational. It is not investment, tax or legal advice, and not a
> recommendation to buy, sell or hold any fund. It is not licensed by SEBON and is not affiliated with
> any fund manager, bank or regulator. Figures come from public sources and can be delayed or wrong.
> Always confirm with the fund manager and read the offer document before investing. Mutual fund
> investments are subject to market risk.

## Features

| Page | What it does |
|---|---|
| **Compare funds** (`/`) | All tracked open-end funds: NAV with its date, last FY dividend, average dividend, yearly fee, minimum SIP. Search, filter by type, sort. Warns when NAVs are more than 7 days old. Cards on mobile, a table on larger screens. |
| **Fund page** (`/fund/:ticker`) | Key facts, which facts were checked against the fund manager's own page (and when), exit load, dividend history by fiscal year with source, and a SIP projection at a return rate *you* choose. |
| **SIP basics** (`/learn`) | Plain-language guide: what a SIP is, rupee-cost averaging, how to start, what to check, official links, full disclaimer. |
| **Calculator** (`/calculator`) | "How much will I have?" and "How much should I save?", a year-by-year view, and the same plan at 4% / 8% / 12% to show how much results depend on the rate. |
| **My SIPs** (`/portfolio`) | Track your own SIPs (units × latest NAV). Stored only in your browser's `localStorage`; nothing is sent to a server. |

The site never picks an "expected return" for a fund. Projections always use a rate the user enters.

## Data sources and dates

| Data | Source | How it updates | Last checked |
|---|---|---|---|
| NAVs (`public/funds.json`) | [ShareSansar Mutual Fund NAVs](https://www.sharesansar.com/mutual-fund-navs) (fund managers report NAVs; ShareSansar aggregates them). ShareSansar blocks automated requests, so the job currently falls back to the [yonepse mirror](https://shubhamnpk.github.io/yonepse/data/market/omf.json) of the same data. | Daily, by the *Refresh fund data* workflow | Each fund shows its own "NAV as of" date. In Dec 2026 the mirror's newest NAVs were from 4 Nov 2026, so the site shows an "out of date" warning. |
| Dividends (`public/dividends.json`) | Fund managers' pages (NIMB Ace Capital for NIBLSF, Nabil Invest for NFCF, Siddhartha Capital notices for SSIS), ShareSansar notices, and the [SIP Calculator Nepal list](https://sipcalculatornp.com/sip-dividend-history/) as a fallback. The links used are saved in the file's `sources`. | Daily, same workflow | 2026-12-09 |
| Fund facts: fund manager, type, fees, exit load, minimum SIP, launch year (`src/data/fundMeta.js`) | Each fund manager's own page, listed per fund in `officialUrl` | By hand | 2026-12-09 (per-fund `checkedOn`). Facts not yet checked are `null` and shown as "—". |
| Tax notes (`src/data/taxInfo.js`) | [Inland Revenue Department](https://ird.gov.np/); news of the Sept 2026 capital gains tax change | By hand, after each budget | 2026-12-09 |

Regulator: [Securities Board of Nepal (SEBON)](https://www.sebon.gov.np/), under the Mutual Fund
Regulations, 2067. Units are held in Demat accounts at [CDSC](https://cdsc.com.np/).

## Run it locally

Needs Node.js 22.12 or newer.

```bash
npm ci
npm run dev        # http://localhost:5173
```

Build and preview the production version:

```bash
npm run build
npm run preview    # http://localhost:4173
```

On a low-memory machine, cap Node's memory: `NODE_OPTIONS=--max-old-space-size=1536 npm run build`.

## Updating the data

**NAVs and dividends:** run the refresh script (the daily workflow does this automatically):

```bash
npm run refresh:funds
```

It rewrites `public/funds.json` and `public/dividends.json`. If a fund manager's page is the better
source for a dividend, add a correction to `DIVIDEND_OVERRIDES` in `scripts/refresh-funds.mjs` with a
comment naming the source.

**Fund facts** (`src/data/fundMeta.js`):

1. Open the fund manager's own page or prospectus.
2. Copy only figures you can read there. If you can't confirm one, leave it `null`. Never estimate.
3. Set `officialUrl`, list what you checked in `checked`, and set `checkedOn` to today's date (AD).
4. Update `FACTS_CHECKED_ON` at the top of the file.

**New fund:** add it to `fundMetaByTicker` (the ticker must match the NAV feed; add an alias in
`TICKER_ALIASES` in `src/services/fundData.js` and the script if the feed uses a different symbol).

**Tax notes:** review `src/data/taxInfo.js` after every budget speech (Jestha 15).

## Deployment

GitHub Pages, custom domain `smartaichoice.me` (see `CNAME`), deployed by GitHub Actions:

- `.github/workflows/deploy.yml` builds and deploys on every push to `main`, and again after each
  successful *Refresh fund data* run (bot commits don't trigger push workflows, so before this the
  live site kept the data from the last manual push).
- `.github/workflows/refresh-data.yml` runs daily at 18:15 UTC (≈ midnight in Nepal), refreshes the
  JSON snapshots and commits them to `main`.
- `.github/workflows/ci.yml` builds and runs `npm audit` on pull requests.
- Dependabot keeps npm packages and Actions up to date.

All Actions are pinned to commit SHAs and each job gets only the permissions it needs.

## Project structure

```
src/
  data/fundMeta.js           Fund facts + official links (hand-checked)
  data/verifiedFundStats.js  Dividend logic, Nepali fiscal-year helpers, dividend seed
  data/taxInfo.js            Tax notes (no rates used in calculations)
  services/fundData.js       Loads /funds.json (mirror fallback), normalises funds
  utils/sipCalc.js           SIP formulas and formatting
  utils/portfolioStore.js    localStorage for "My SIPs"
  components/, pages/        UI
scripts/refresh-funds.mjs    Daily data refresh (uses src/data/fundMeta.js)
public/funds.json            NAV snapshot
public/dividends.json        Dividend snapshot with source links
```

### SIP formula

Instalments are invested at the start of each month and grow at (yearly rate ÷ 12) per month:

`value = P × ((1 + r)^n − 1) ÷ r × (1 + r)`, where P = monthly amount, r = yearly rate ÷ 12, n = months.

Fees are already reflected in NAVs; exit loads and tax are not deducted in projections.

## Security

- The site has no backend and no API keys; there is nothing secret in the client bundle.
- A Content Security Policy is added to `index.html` at build time (see `vite.config.js`), because
  GitHub Pages cannot send custom headers.
- External links use `rel="noopener noreferrer"`.
- To report a problem, open an issue in this repository.

© Ashok Lamichhane, 2026. A project of Tech Tips Hub Nepal.
