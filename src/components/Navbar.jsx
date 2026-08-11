import React from "react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/portfolio", label: "My Portfolio" },
  { to: "/calculator", label: "Goal Calculator" },
];

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
        <NavLink to="/" className="flex items-baseline gap-2.5">
          <span className="font-display text-2xl tracking-tight text-white">
            SIP <span style={{ color: "#e8b84a" }}>Info Hub</span>
          </span>
          <span
            className="hidden text-[11px] font-bold uppercase tracking-[0.2em] sm:inline"
            style={{ color: "#9fe0d6" }}
          >
            Nepal
          </span>
        </NavLink>
        <nav className="flex flex-wrap justify-end gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                "site-nav-link" + (isActive ? " is-active" : "")
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
