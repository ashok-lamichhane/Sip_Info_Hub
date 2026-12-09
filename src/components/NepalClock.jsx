import React, { useEffect, useState } from "react";
import NepaliDate from "nepali-date-converter";

function kathmanduParts(now) {
  const parts = {};
  new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
  })
    .formatToParts(now)
    .forEach((p) => {
      if (p.type !== "literal") parts[p.type] = p.value;
    });
  return parts;
}

/** Today's date in AD and BS plus Nepal time, updated every 30 seconds. */
export default function NepalClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(t);
  }, []);

  const p = kathmanduParts(now);
  const ad = new Date(Number(p.year), Number(p.month) - 1, Number(p.day));
  const bs = new NepaliDate(ad);
  const hour = Number(p.hour) % 24;
  const time = `${hour % 12 || 12}:${p.minute} ${hour >= 12 ? "PM" : "AM"}`;

  return (
    <div className="card-glass flex items-center gap-4" aria-label="Today in Nepal">
      <div
        className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-center"
        style={{
          background: "linear-gradient(160deg,#fde68a,#e8b84a 60%,#b7791f)",
          color: "#2b1d00",
          boxShadow: "inset 0 -4px 0 rgba(0,0,0,.18), 0 12px 24px -10px rgba(232,184,74,.9)",
          transform: "perspective(300px) rotateY(-14deg) rotateX(8deg)",
        }}
        aria-hidden="true"
      >
        <div>
          <div className="text-[10px] font-bold uppercase leading-none">{bs.format("MMMM", "en").slice(0, 3)}</div>
          <div className="font-display text-2xl font-semibold leading-none">{bs.format("D", "en")}</div>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: "#e8b84a" }}>
          Today in Nepal
        </p>
        <p className="font-semibold text-white">
          {bs.format("D MMMM YYYY", "en")} BS
        </p>
        <p className="text-sm">
          {ad.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })} · {time} NPT
        </p>
        <p className="text-sm" lang="ne">{bs.format("ddd, D MMMM YYYY", "np")}</p>
      </div>
    </div>
  );
}
