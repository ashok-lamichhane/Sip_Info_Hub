import React from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import ExternalLink from "../components/ExternalLink";
import { OFFICIAL_LINKS, FACTS_CHECKED_ON } from "../data/fundMeta";

const AVERAGING = [
  { month: "Month 1", nav: 10, units: 100 },
  { month: "Month 2", nav: 9, units: 111.11 },
  { month: "Month 3", nav: 11, units: 90.91 },
];

function Step({ n, title, children }) {
  return (
    <li className="card flex gap-4">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold text-white"
        style={{ background: "#0f766e" }}
        aria-hidden="true"
      >
        {n}
      </span>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <div className="mt-1 text-sm leading-relaxed muted">{children}</div>
      </div>
    </li>
  );
}

export default function Learn() {
  const totalUnits = AVERAGING.reduce((s, r) => s + r.units, 0);
  return (
    <>
      <PageHero eyebrow="SIP basics" title="New to SIPs? Start here.">
        <p>A five-minute guide to how Systematic Investment Plans work in Nepal, what to check before you start, and the risks.</p>
      </PageHero>
      <div className="page -mt-16 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-10 xl:grid-cols-[17rem_minmax(0,1fr)]">
      <nav aria-label="On this page" className="card hidden !p-4 lg:sticky lg:top-24 lg:block">
        <p className="stat-label mb-2">On this page</p>
        <ul className="space-y-1 text-sm">
          {[["what-title","What is a SIP?"],["avg-title","Rupee-cost averaging"],["start-title","How to start"],["check-title","What to check"],["official-title","Official links"],["disclaimer","Disclaimer"]].map(([id,t]) => (
            <li key={id}><a href={`#${id}`} className="block rounded-lg px-2 py-1.5 font-semibold hover:bg-teal-50" style={{ color: "#134e4a" }}>{t}</a></li>
          ))}
        </ul>
      </nav>
      <div className="flex min-w-0 max-w-5xl flex-col gap-8">
      <section aria-labelledby="what-title" className="card flex flex-col gap-3">
        <h2 id="what-title" className="h2 scroll-mt-28">What is a SIP?</h2>
        <p>
          A <strong>mutual fund</strong> pools money from many people and a professional fund manager
          invests it in shares, bonds and bank deposits. You own <strong>units</strong> of the fund. A{" "}
          <strong>SIP</strong> is simply a way to buy units with a fixed amount every month instead of
          all at once.
        </p>
        <p>
          In Nepal, SIPs are offered by <strong>open-end</strong> funds. Unlike closed-end funds, they
          are not traded on NEPSE: you buy units from, and sell them back to, the fund manager at that
          day’s <strong>NAV</strong> (Net Asset Value, the value of one unit). New units start at Rs. 10.
          Your units appear in your MeroShare (CDSC) account.
        </p>
        <p>
          Mutual funds are registered with and regulated by the{" "}
          <ExternalLink href="https://www.sebon.gov.np/">Securities Board of Nepal (SEBON)</ExternalLink> under
          the Mutual Fund Regulations, 2067.
        </p>
      </section>

      <section aria-labelledby="avg-title" className="card">
        <h2 id="avg-title" className="h2 scroll-mt-28">Why “a little every month” helps</h2>
        <p className="mt-2 text-sm muted">
          When the NAV is low, your fixed amount buys more units; when it is high, fewer. This is called
          rupee-cost averaging. Example with Rs. 1,000 a month:
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col" className="!text-right">NAV</th>
                <th scope="col" className="!text-right">Units bought</th>
              </tr>
            </thead>
            <tbody>
              {AVERAGING.map((r) => (
                <tr key={r.month}>
                  <td>{r.month}</td>
                  <td className="text-right tabular">Rs. {r.nav.toFixed(2)}</td>
                  <td className="text-right tabular">{r.units.toFixed(2)}</td>
                </tr>
              ))}
              <tr>
                <td className="font-semibold">Total</td>
                <td className="text-right tabular muted">avg. cost Rs. {(3000 / totalUnits).toFixed(2)}</td>
                <td className="text-right font-semibold tabular">{totalUnits.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs muted">
          Illustration only. Averaging lowers the effect of timing; it does not prevent losses.
        </p>
      </section>

      <section aria-labelledby="start-title">
        <h2 id="start-title" className="h2 scroll-mt-28">How to start</h2>
        <ol className="mt-3 flex flex-col gap-3">
          <Step n="1" title="Open a Demat account">
            You need a Demat account (BOID) with a depository participant, a bank account and your
            citizenship (a birth certificate for minors). Most people already have these from IPOs.
          </Step>
          <Step n="2" title="Pick a fund that suits your goal">
            Equity funds rise and fall more; debt funds usually move less. Read the fund’s own page:
            fees, exit load, minimum SIP and what it invests in.{" "}
            <Link to="/" className="link">Compare funds</Link>.
          </Step>
          <Step n="3" title="Register for the SIP with the fund manager">
            Online on the fund manager’s portal or at their office. Many let you set up auto-debit from
            your bank (for example via connectIPS).
          </Step>
          <Step n="4" title="Choose dividend payout or reinvestment">
            Funds usually let you take dividends as cash, or reinvest them (often called DRIP) to buy
            more units.
          </Step>
          <Step n="5" title="Keep investing and review once a year">
            SIPs work best over many years. Check your units in MeroShare and your statement from the
            fund manager.
          </Step>
        </ol>
      </section>

      <section aria-labelledby="check-title" className="card">
        <h2 id="check-title" className="h2 scroll-mt-28">Before you invest, check</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li>
            <strong>Fees:</strong> fund management and depository fees are taken from the fund every
            year (often around 1.5–2% of NAV in total) and are already reflected in the NAV.
          </li>
          <li>
            <strong>Exit load:</strong> a charge for selling early, often about 1.5% in the first year.
          </li>
          <li>
            <strong>Dividends are not the whole return.</strong> A “10% dividend” means Rs. 1 per unit
            (10% of Rs. 10 par), not 10% of what you paid. The NAV usually drops by the dividend amount
            when it is paid.
          </li>
          <li>
            <strong>Tax:</strong> capital gains tax is deducted when you sell at a profit. Rates changed
            in 2026; ask the fund manager which rate applies.
          </li>
          <li>
            <strong>Risk:</strong> returns are not guaranteed. The value of your units can fall below
            what you put in.
          </li>
        </ul>
      </section>

      <section aria-labelledby="official-title">
        <h2 id="official-title" className="h2 scroll-mt-28">Official sources</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
          {OFFICIAL_LINKS.map((l) => (
            <li key={l.url}>
              <ExternalLink href={l.url}>{l.name}</ExternalLink>
            </li>
          ))}
          <li>Each fund manager’s own website (linked from each fund’s page where we have checked it)</li>
        </ul>
      </section>

      <section id="disclaimer" aria-labelledby="disc-title" className="card scroll-mt-28">
        <h2 id="disc-title" className="h2 scroll-mt-28">Disclaimer</h2>
        <div className="mt-3 space-y-2 text-sm leading-relaxed">
          <p>
            SIP Info Hub is an independent educational website. It is not a fund manager, broker,
            investment adviser or licensed by SEBON, and is not affiliated with any fund manager, bank or
            regulator.
          </p>
          <p>
            Nothing on this site is investment, tax or legal advice, or a recommendation to buy, sell or
            hold any fund. It does not consider your personal situation. Calculators use returns you
            choose and are illustrations, not forecasts.
          </p>
          <p>
            Figures come from public sources (fund managers’ websites, ShareSansar and other aggregators)
            and may be delayed, incomplete or wrong. Each figure shows its date where possible. Fund
            details were last checked on {FACTS_CHECKED_ON}. Always confirm the latest NAV, fees, exit
            load and tax with the fund manager and read the scheme’s offer document before investing.
          </p>
          <p>
            Mutual fund investments are subject to market risk. Past performance and past dividends do
            not guarantee future results.
          </p>
        </div>
      </section>
      </div>
      </div>
    </>
  );
}
