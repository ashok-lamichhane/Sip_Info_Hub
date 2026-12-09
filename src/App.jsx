import React, { useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import ExternalLink from "./components/ExternalLink";
import TechTipsHubLogo from "./components/TechTipsHubLogo";
import SiteCard from "./components/SiteCard";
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
        <div className="shell grid grid-cols-[minmax(0,1fr)] items-center gap-8 border-b py-10 lg:grid-cols-[minmax(0,1fr)_auto]" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "#e8b84a" }}>Made by</p>
            <a href="https://ashoklamichhane.com.np" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block !no-underline">
              <TechTipsHubLogo size={44} />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <p className="mt-4 max-w-xl leading-relaxed">
              SIP Info Hub is a free, independent learning tool about SIPs in Nepal, made by{" "}
              <strong className="text-white">Tech Tips Hub</strong>, founded by Ashok Lamichhane. Not affiliated
              with any fund manager, bank or regulator.
            </p>
          </div>
          <SiteCard />
        </div>

        <div className="shell grid gap-8 py-10 text-sm md:grid-cols-2">
          <div>
            <p className="font-bold uppercase tracking-wide" style={{ color: "#e8b84a" }}>Sources</p>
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
            <p className="font-bold uppercase tracking-wide" style={{ color: "#e8b84a" }}>Disclaimer</p>
            <p className="mt-2 leading-relaxed">
              Educational information only, not investment advice. Figures can be out of date or wrong;
              always confirm with the fund manager before investing.{" "}
              <Link to="/learn#disclaimer">Read the full disclaimer</Link>.
            </p>
          </div>
        </div>

        <div className="border-t" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <div className="shell flex flex-col items-center justify-between gap-2 py-5 text-xs sm:flex-row">
            <p>© 2026 SIP Info Hub · Made with care in Nepal by Tech Tips Hub</p>
            <p>Educational use only · Not investment advice</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
