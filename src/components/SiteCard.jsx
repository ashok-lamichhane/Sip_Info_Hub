import React, { useEffect, useState } from "react";
import Tilt from "./Tilt";
import { GlobeMark } from "./TechTipsHubLogo";

const DOMAIN = "ashoklamichhane.com.np";
const URL = `https://${DOMAIN}`;

const reduceMotion =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** The founder's website shown as a tilting 3D mini browser window whose address types itself out. */
export default function SiteCard() {
  const [typed, setTyped] = useState(reduceMotion ? DOMAIN.length : 0);

  useEffect(() => {
    if (reduceMotion) return undefined;
    let n = 0;
    let pause = 0;
    const t = window.setInterval(() => {
      if (n < DOMAIN.length) {
        n += 1;
        setTyped(n);
      } else if (++pause > 40) {
        n = 0;
        pause = 0;
        setTyped(0);
      }
    }, 90);
    return () => window.clearInterval(t);
  }, []);

  return (
    <Tilt
      as="a"
      href={URL}
      target="_blank"
      rel="noopener noreferrer"
      max={10}
      className="site-card group block w-full max-w-full sm:w-[28rem]"
      aria-label={`Visit ${DOMAIN} (opens in a new tab)`}
    >
      <div className="tilt-inner">
        {/* window chrome */}
        <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: "rgba(255,255,255,.08)" }}>
          <span className="h-3 w-3 rounded-full" style={{ background: "#ff5f57" }} aria-hidden="true" />
          <span className="h-3 w-3 rounded-full" style={{ background: "#febc2e" }} aria-hidden="true" />
          <span className="h-3 w-3 rounded-full" style={{ background: "#28c840" }} aria-hidden="true" />
          <div className="ml-2 flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-1.5 text-sm" style={{ background: "rgba(0,0,0,.35)" }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="#5eead4" aria-hidden="true">
              <path d="M6 10V8a6 6 0 1 1 12 0v2h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1h1zm2 0h8V8a4 4 0 1 0-8 0v2z" />
            </svg>
            <span className="truncate font-mono" aria-hidden="true">
              <span style={{ color: "#7c9a95" }}>https://</span>
              <span className="text-white">{DOMAIN.slice(0, typed)}</span>
              <span className="caret" />
            </span>
          </div>
        </div>
        {/* page */}
        <div className="flex items-center gap-4 p-5">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white" style={{ transform: "translateZ(30px)" }}>
            <GlobeMark size={40} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: "#e8b84a" }}>Visit the founder</p>
            <p className="font-slab text-lg font-bold text-white">Ashok Lamichhane</p>
            <p className="text-sm" style={{ color: "#9fe0d6" }}>
              Open website <span aria-hidden="true" className="inline-block transition group-hover:translate-x-1">→</span>
            </p>
          </div>
        </div>
      </div>
    </Tilt>
  );
}
