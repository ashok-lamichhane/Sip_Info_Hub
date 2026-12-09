import React from "react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Compare funds", end: true },
  { to: "/learn", label: "SIP basics" },
  { to: "/calculator", label: "Calculator" },
  { to: "/portfolio", label: "My SIPs" },
];

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <NavLink to="/" className="flex items-baseline gap-2" aria-label="SIP Info Hub home">
          <span className="font-display text-2xl font-semibold tracking-tight text-white">
            SIP <span style={{ color: "#e8b84a" }}>Info Hub</span>
          </span>
          <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "#9fe0d6" }}>
            Nepal
          </span>
        </NavLink>
        <nav aria-label="Main" className="-mx-1 overflow-x-auto">
          <ul className="flex gap-1 px-1">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) => "nav-link" + (isActive ? " is-active" : "")}
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
