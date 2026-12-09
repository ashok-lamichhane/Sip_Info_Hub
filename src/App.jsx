import React, { useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import ExternalLink from "./components/ExternalLink";
import Dashboard from "./pages/Dashboard";
import FundDetail from "./pages/FundDetail";
import Portfolio from "./pages/Portfolio";
import Calculator from "./pages/Calculator";
import Learn from "./pages/Learn";
import { DATA_SOURCES, OFFICIAL_LINKS } from "./data/fundMeta";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

function NotFound() {
  return (
    <div className="page">
      <h1 className="h1">Page not found</h1>
      <p className="lead">
        <Link to="/" className="link">
          Go to the fund comparison
        </Link>
      </p>
    </div>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollToTop />
      <Navbar />
      <main id="main" className="flex-1">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/fund/:id" element={<FundDetail />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/calculator" element={<Calculator />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:px-6 md:grid-cols-3">
          <div>
            <p className="font-display text-xl font-semibold text-white">
              SIP <span style={{ color: "#e8b84a" }}>Info Hub</span>
            </p>
            <p className="mt-2 leading-relaxed">
              A free, independent learning tool about SIPs in Nepal. A project of Tech Tips Hub Nepal,
              founded by Ashok Lamichhane. Not affiliated with any fund manager, bank or regulator.
            </p>
          </div>
          <div>
            <p className="font-bold uppercase tracking-wide" style={{ color: "#e8b84a" }}>
              Sources
            </p>
            <ul className="mt-2 space-y-1.5">
              <li>
                NAVs: <ExternalLink href={DATA_SOURCES.primaryUrl} className="">{DATA_SOURCES.primaryName}</ExternalLink>
              </li>
              {OFFICIAL_LINKS.map((l) => (
                <li key={l.url}>
                  <ExternalLink href={l.url} className="">{l.name}</ExternalLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-bold uppercase tracking-wide" style={{ color: "#e8b84a" }}>
              Disclaimer
            </p>
            <p className="mt-2 leading-relaxed">
              Educational information only, not investment advice. Figures can be out of date or
              wrong; always confirm with the fund manager before investing.{" "}
              <Link to="/learn#disclaimer">Read the full disclaimer</Link>.
            </p>
            <p className="mt-3">
              <ExternalLink href="https://ashoklamichhane.com.np" className="">ashoklamichhane.com.np</ExternalLink>
            </p>
            <p className="mt-2 text-xs">© Ashok Lamichhane, 2026.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
