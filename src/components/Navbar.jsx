import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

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
      <div className="shell flex items-center justify-between gap-4 py-3">
        <NavLink to="/" className="flex items-center gap-2.5" aria-label="SIP Info Hub home">
          <span className="brand-mark" aria-hidden="true">रु</span>
          <span className="font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
            SIP <span style={{ color: "#e8b84a" }}>Info Hub</span>
          </span>
          <span className="hidden text-[11px] font-bold uppercase tracking-[0.2em] sm:inline" style={{ color: "#9fe0d6" }}>
            Nepal
          </span>
        </NavLink>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-1">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} className={linkClass}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border md:hidden"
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
