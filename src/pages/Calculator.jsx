import React, { useState } from "react";
import ProjectionInputs from "../components/ProjectionInputs";
import Disclaimer from "../components/Disclaimer";
import PageHero from "../components/PageHero";
import Bars3D from "../components/Bars3D";
import Tilt from "../components/Tilt";
import {
  sipFutureValue,
  sipRequiredMonthly,
  sipYearlyBreakdown,
  fmtNPR,
  clampNum,
} from "../utils/sipCalc";

const COMPARE_RATES = [4, 8, 12];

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
  const step = Math.max(1, Math.ceil(years / 10));
  const rows = sipYearlyBreakdown(m, r, years)
    .filter((row) => row.year === years || row.year % step === 0)
    .map((row) => ({ label: `Yr ${row.year}`, invested: row.invested, value: row.value }));
  const growthShare = value > 0 ? Math.round(((value - invested) / value) * 100) : 0;

  return (
    <>
      <PageHero eyebrow="Calculator" title="SIP calculator">
        <p>See how regular monthly investing adds up, or how much you’d need to save each month to reach a goal.</p>
      </PageHero>

      <div className="page -mt-16">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] xl:gap-8">
          <section className="card flex flex-col gap-5" aria-label="Inputs">
            <div className="segmented self-start" role="group" aria-label="Calculator mode">
              <button type="button" aria-pressed={mode === "grow"} onClick={() => setMode("grow")}>How much will I have?</button>
              <button type="button" aria-pressed={mode === "goal"} onClick={() => setMode("goal")}>How much to save?</button>
            </div>
            {mode === "grow" ? (
              <ProjectionInputs stacked monthly={monthly} setMonthly={setMonthly} years={years} setYears={setYears} rate={rate} setRate={setRate} />
            ) : (
              <ProjectionInputs stacked monthlyLabel="Goal amount (Rs.)" monthly={goal} setMonthly={setGoal} years={years} setYears={setYears} rate={rate} setRate={setRate} />
            )}
            <div>
              <p className="field-label">Quick picks</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label={mode === "grow" ? "Monthly amount presets" : "Goal presets"}>
                {(mode === "grow" ? [500, 1000, 2500, 5000, 10000] : [500000, 1000000, 2500000, 5000000]).map((v) => {
                  const cur = mode === "grow" ? m : g;
                  return (
                    <button key={v} type="button" className="chip" aria-pressed={cur === v} onClick={() => (mode === "grow" ? setMonthly(v) : setGoal(v))}>
                      {fmtNPR(v)}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="text-xs muted">
              How it’s calculated: each instalment is invested at the start of the month and grows at the yearly
              rate ÷ 12 per month: value = P × ((1 + r)ⁿ − 1) ÷ r × (1 + r). Exit loads, fees already in the NAV,
              and tax are not deducted. Real fund returns are not steady.
            </p>
          </section>

          <section className="hero rounded-2xl p-5 sm:p-7" aria-live="polite" aria-label="Result">
            {mode === "grow" ? (
              <>
                <p className="text-sm">Investing {fmtNPR(m)} a month for {years} years at {r}% a year</p>
                <p className="mt-1 font-display text-4xl font-semibold tabular sm:text-5xl">
                  <span className="text-gradient">{fmtNPR(value)}</span>
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
                  <div className="card-glass !p-3">
                    <p className="text-[11px] uppercase tracking-wide">You put in</p>
                    <p className="text-sm font-bold text-white tabular sm:text-base">{fmtNPR(invested)}</p>
                  </div>
                  <div className="card-glass !p-3">
                    <p className="text-[11px] uppercase tracking-wide">Growth</p>
                    <p className="text-sm font-bold tabular sm:text-base" style={{ color: "#fde68a" }}>{fmtNPR(value - invested)}</p>
                  </div>
                  <div className="card-glass !p-3">
                    <p className="text-[11px] uppercase tracking-wide">Growth share</p>
                    <p className="text-sm font-bold text-white tabular sm:text-base">{growthShare}%</p>
                  </div>
                </div>
                <div className="mt-6">
                  <Bars3D rows={rows} height={240} dark caption="Year by year, at the rate you chose." />
                </div>
              </>
            ) : (
              <>
                <p className="text-sm">To reach {fmtNPR(g)} in {years} years at {r}% a year, save about</p>
                <p className="mt-1 font-display text-4xl font-semibold tabular sm:text-5xl">
                  <span className="text-gradient">{required == null ? "—" : fmtNPR(required)}</span>
                  <span className="ml-2 text-lg text-white">/ month</span>
                </p>
                <p className="mt-3 text-sm">Total you put in: {required == null ? "—" : fmtNPR(required * months)}.</p>
                {required != null ? (
                  <div className="mt-6">
                    <Bars3D
                      rows={sipYearlyBreakdown(required, r, years)
                        .filter((row) => row.year === years || row.year % step === 0)
                        .map((row) => ({ label: `Yr ${row.year}`, invested: row.invested, value: row.value }))}
                      height={240}
                      dark
                      caption="How the goal builds up."
                    />
                  </div>
                ) : null}
              </>
            )}
          </section>
        </div>

        <section aria-labelledby="compare-title">
          <h2 id="compare-title" className="h2">Same plan, different returns</h2>
          <p className="mt-1 text-sm muted">Nobody knows future returns. Comparing a few rates shows how much the outcome depends on them.</p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {COMPARE_RATES.map((cr, i) => (
              <li key={cr}>
                <Tilt className="card relative h-full overflow-hidden" max={8}>
                  <span className="absolute inset-x-0 top-0 h-1" style={{ background: ["#38bdf8", "#14b8a6", "#e8b84a"][i] }} aria-hidden="true" />
                  <div className="tilt-inner">
                    <p className="stat-label">At {cr}% a year</p>
                    <p className="mt-1 font-display text-3xl font-semibold tabular">
                      {mode === "grow" ? fmtNPR(sipFutureValue(m, cr, months)) : fmtNPR(sipRequiredMonthly(g, cr, months))}
                    </p>
                    <p className="stat-sub">{mode === "grow" ? `value after ${years} years` : "needed per month"}</p>
                  </div>
                </Tilt>
              </li>
            ))}
          </ul>
        </section>

        <Disclaimer />
      </div>
    </>
  );
}
