import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import TechTipsHubLogo from "./TechTipsHubLogo";

const TTH_URL = "https://ashoklamichhane.com.np";

const links = [
  { to: "/", label: "Compare funds", end: true },
  { to: "/learn", label: "SIP basics" },
  { to: "/calculator", label: "Calculator" },
  { to: "/portfolio", label: "My SIPs" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  const linkClass = ({ isActive }) => "nav-link" + (isActive ? " is-active" : "");

  return (
    <header className="site-header">
      <div className="shell grid grid-cols-[1fr_auto] items-center gap-4 py-3 md:grid-cols-[1fr_auto_1fr]">
        <NavLink to="/" className="flex items-center gap-2.5 justify-self-start" aria-label="SIP Info Hub home">
          <span className="brand-mark" aria-hidden="true">रु</span>
          <span className="font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
            SIP <span style={{ color: "#e8b84a" }}>Info Hub</span>
          </span>
          <span className="hidden text-[11px] font-bold uppercase tracking-[0.2em] xl:inline" style={{ color: "#9fe0d6" }}>
            Nepal
          </span>
        </NavLink>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-1 rounded-2xl border p-1" style={{ borderColor: "rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)" }}>
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} className={linkClass}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          <a href={TTH_URL} target="_blank" rel="noopener noreferrer" className="rounded-xl p-1 transition hover:bg-white/10" title="Tech Tips Hub">
            <TechTipsHubLogo size={28} className="lg:hidden" showText={false} />
            <TechTipsHubLogo size={28} className="hidden lg:inline-flex" />
            <span className="sr-only">Tech Tips Hub (opens in a new tab)</span>
          </a>
        <button
          type="button"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border md:hidden"
          style={{ borderColor: "rgba(255,255,255,0.25)" }}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        </div>
      </div>

      {open ? (
        <nav id="mobile-nav" aria-label="Main" className="border-t md:hidden" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
          <ul className="shell flex flex-col gap-1 py-3">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} className={(s) => linkClass(s) + " w-full"}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
