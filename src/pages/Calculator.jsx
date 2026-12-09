import React, { useState } from "react";
import ProjectionInputs from "../components/ProjectionInputs";
import Disclaimer from "../components/Disclaimer";
import {
  sipFutureValue,
  sipRequiredMonthly,
  sipYearlyBreakdown,
  fmtNPR,
  clampNum,
} from "../utils/sipCalc";

const COMPARE_RATES = [4, 8, 12];

function Bar({ invested, value, max }) {
  const iw = max ? (invested / max) * 100 : 0;
  const vw = max ? (value / max) * 100 : 0;
  return (
    <div className="relative h-3 w-full rounded-full bg-slate-100" aria-hidden="true">
      <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${vw}%`, background: "#e8b84a" }} />
      <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${iw}%`, background: "#0f766e" }} />
    </div>
  );
}

export default function Calculator() {
  const [mode, setMode] = useState("grow");
  const [monthly, setMonthly] = useState(1000);
  const [goal, setGoal] = useState(1000000);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState(8);

  const m = clampNum(monthly, 0, 10_000_000, 0);
  const g = clampNum(goal, 0, 1_000_000_000, 0);
  const r = clampNum(rate, 0, 30, 0);
  const months = years * 12;

  const value = sipFutureValue(m, r, months);
  const invested = m * months;
  const required = sipRequiredMonthly(g, r, months);
  const rows = sipYearlyBreakdown(m, r, years).filter(
    (row) => row.year === years || row.year % Math.max(1, Math.ceil(years / 6)) === 0
  );
  const max = rows.at(-1)?.value || 0;

  return (
    <div className="page max-w-4xl">
      <header>
        <p className="eyebrow">Calculator</p>
        <h1 className="h1 mt-1">SIP calculator</h1>
        <p className="lead mt-2">
          See how regular monthly investing adds up, or how much you would need to save each month
          to reach a goal.
        </p>
      </header>

      <div className="flex gap-2" role="group" aria-label="Calculator mode">
        <button type="button" className="chip" aria-pressed={mode === "grow"} onClick={() => setMode("grow")}>
          How much will I have?
        </button>
        <button type="button" className="chip" aria-pressed={mode === "goal"} onClick={() => setMode("goal")}>
          How much should I save?
        </button>
      </div>

      <section className="card flex flex-col gap-5" aria-label="Inputs and result">
        {mode === "grow" ? (
          <ProjectionInputs
            monthly={monthly}
            setMonthly={setMonthly}
            years={years}
            setYears={setYears}
            rate={rate}
            setRate={setRate}
          />
        ) : (
          <ProjectionInputs
            monthlyLabel="Goal amount (Rs.)"
            monthly={goal}
            setMonthly={setGoal}
            years={years}
            setYears={setYears}
            rate={rate}
            setRate={setRate}
          />
        )}

        <div className="rounded-xl p-5" style={{ background: "#042f2e", color: "#d7f5f0" }} aria-live="polite">
          {mode === "grow" ? (
            <>
              <p className="text-sm">
                Investing {fmtNPR(m)} a month for {years} years at {r}% a year:
              </p>
              <p className="mt-1 font-display text-3xl font-semibold text-white tabular">{fmtNPR(value)}</p>
              <p className="mt-1 text-sm">
                You put in {fmtNPR(invested)}; growth of {fmtNPR(value - invested)}.
              </p>
            </>
          ) : (
            <>
              <p className="text-sm">
                To reach {fmtNPR(g)} in {years} years at {r}% a year, save about:
              </p>
              <p className="mt-1 font-display text-3xl font-semibold text-white tabular">
                {required == null ? "—" : `${fmtNPR(required)} / month`}
              </p>
              <p className="mt-1 text-sm">Total you put in: {required == null ? "—" : fmtNPR(required * months)}.</p>
            </>
          )}
        </div>
      </section>

      {mode === "grow" ? (
        <section className="card" aria-labelledby="growth-title">
          <h2 id="growth-title" className="h2">Year by year</h2>
          <p className="mt-1 flex flex-wrap gap-4 text-sm muted">
            <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full" style={{ background: "#0f766e" }} />Money you put in</span>
            <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full" style={{ background: "#e8b84a" }} />Total value</span>
          </p>
          <ul className="mt-4 space-y-3">
            {rows.map((row) => (
              <li key={row.year} className="grid grid-cols-[4.5rem_1fr] items-center gap-3 text-sm sm:grid-cols-[5rem_1fr_10rem]">
                <span className="font-semibold">Year {row.year}</span>
                <Bar invested={row.invested} value={row.value} max={max} />
                <span className="col-span-2 text-right tabular muted sm:col-span-1">
                  {fmtNPR(row.invested)} → <strong style={{ color: "#0b1f1e" }}>{fmtNPR(row.value)}</strong>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="card" aria-labelledby="compare-title">
        <h2 id="compare-title" className="h2">Same plan, different returns</h2>
        <p className="mt-1 text-sm muted">
          Nobody knows future returns. Comparing a few rates shows how much the outcome depends on them.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Yearly return</th>
                <th scope="col" className="!text-right">{mode === "grow" ? `Value after ${years} yrs` : "Needed per month"}</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_RATES.map((cr) => (
                <tr key={cr}>
                  <td className="font-semibold">{cr}%</td>
                  <td className="text-right tabular">
                    {mode === "grow" ? fmtNPR(sipFutureValue(m, cr, months)) : fmtNPR(sipRequiredMonthly(g, cr, months))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs muted">
          How this is calculated: each instalment is invested at the start of the month and grows at
          the yearly rate ÷ 12 per month: value = P × ((1 + r)ⁿ − 1) ÷ r × (1 + r). Exit loads, fees
          already in the NAV, and tax are not deducted. Real fund returns are not steady.
        </p>
      </section>

      <Disclaimer />
    </div>
  );
}
