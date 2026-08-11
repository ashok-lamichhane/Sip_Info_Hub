# SIP Nepal — unified SIP comparison & portfolio tracker (MVP)

A starter project for a Nepal-focused SIP (Systematic Investment Plan) platform.
Built with React + Vite + Tailwind, no backend required to run it locally.

## What's in this MVP

- **Dashboard** — every open-end fund in the seed dataset, side by side: NAV,
  1Y/3Y return, expense ratio, minimum SIP, risk level. Filter by fund type,
  search, sort by return.
- **Fund detail page** — NAV history chart, key stats, and an "if you SIP into
  this fund" calculator (monthly amount + horizon → projected value).
- **My Portfolio** — add the SIPs you're actually running (fund, monthly
  amount, start date, and units if you know them). It estimates current value,
  gain, an approximate capital-gains tax, and a 10-year forward projection —
  all in one place instead of per-bank apps. Stored in the browser
  (`localStorage`) for now.
- **Goal Calculator** — enter a goal amount, horizon, and risk appetite; it
  works backwards using each candidate fund's own trailing return to show the
  monthly amount required, ranked cheapest-first.

## Running it

```bash
npm install
npm run dev
```

Then open the printed local URL (usually `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  data/funds.js          Seed dataset of open-end funds (the "database" for now)
  utils/sipCalc.js        SIP maturity formula, currency formatting
  utils/tax.js             Capital gains / dividend tax helpers
  utils/portfolioStore.js  localStorage read/write for the user's logged SIPs
  components/              Reusable UI: Navbar, FundTable, NavChart, StatCard, AddHoldingForm
  pages/                   Dashboard, FundDetail, Portfolio, Calculator
```

## Keeping fund data current

`src/data/funds.js` currently holds a **seed dataset** — real fund names, AMCs,
and structure, but starting NAV/return figures that need to be kept fresh.
Three ways to evolve this as you build:

1. **Manual weekly update (fastest to ship):** edit `funds.js` by hand once a
   week using each AMC's published NAV. Fine for an MVP / portfolio piece.
2. **Scraper service:** write a small Node/Python job that pulls NAV from
   public sources (CDSC, NepseAlpha-style aggregators, or each AMC's own NAV
   disclosure page) and writes to a JSON file or a small database
   (SQLite/Postgres) that the frontend fetches from an API route instead of
   importing `funds.js` directly.
3. **User-submitted corrections:** let logged-in users flag a stale NAV: cheap
   to build, and doubles as a signal for which funds people actually care
   about.

When you're ready to move off static seed data, replace the `import { funds }
from "../data/funds"` calls with a `fetch("/api/funds")` call backed by
whichever of the above you choose — the component props are already shaped
for that swap.

## Where the USPs live in this code

| USP from the plan | Where it is |
|---|---|
| Cross-AMC comparison dashboard | `pages/Dashboard.jsx` + `components/FundTable.jsx` |
| Goal-based recommender | `pages/Calculator.jsx` |
| Unified portfolio tracker | `pages/Portfolio.jsx` + `utils/portfolioStore.js` |
| Tax calculator | `utils/tax.js`, surfaced per-holding in `Portfolio.jsx` |
| NAV/dividend alerts | Not built yet — see Roadmap |
| SEO/content moat (per-AMC login/payment guides) | Not built yet — see Roadmap |

## Suggested next steps (roughly in order)

1. Swap `localStorage` portfolio for a real backend (Node/Express or
   Supabase/Firebase) once you want multi-device access.
2. Replace seed NAV data with a live or weekly-refreshed source.
3. Add NAV/dividend alert subscriptions (email or push) — this is the
   retention hook once someone has a portfolio logged.
4. Add the per-AMC login/payment help content pages — these are what people
   are already searching for, and they funnel straight into the comparison
   tool.
5. Add auth so portfolios persist across devices, and (later) a paid tier
   gating the portfolio/alerts features per the monetization plan.

## Notes on the data

Fund names, AMCs, and general structure (NAV around/above/below par, relative
expense ratios) are drawn from public information as of early 2026. Treat the
actual numbers as placeholders to replace, not as investment advice — this
tool does not currently pull live data.
