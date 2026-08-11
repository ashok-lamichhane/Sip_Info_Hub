import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import FundDetail from "./pages/FundDetail";
import Portfolio from "./pages/Portfolio";
import Calculator from "./pages/Calculator";
import { DATA_SOURCES } from "./data/fundMeta";

export default function App() {
  return (
    <div className="min-h-screen font-body" style={{ color: "#0b1f1e" }}>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/fund/:id" element={<FundDetail />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/calculator" element={<Calculator />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-8 md:grid-cols-3 md:items-start">
          <div>
            <p className="font-display text-xl tracking-tight text-white">
              SIP <span className="brand-accent">Info Hub</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "#d7f5f0" }}>
              A subsidiary project of Tech Tips Hub Nepal, founded by Ashok Lamichhane.
              Built to help Nepali investors compare SIPs with clarity.
            </p>
          </div>

          <div className="text-center md:px-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "#e8b84a" }}>
              Data source
            </p>
            <a
              href={DATA_SOURCES.primaryUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block text-sm font-semibold text-white underline-offset-2 hover:underline"
            >
              {DATA_SOURCES.primaryName}
            </a>
            <p className="mt-2 text-[11px]" style={{ color: "#7fcdc2" }}>
              Also mirrored via{" "}
              <a href={DATA_SOURCES.mirrorUrl} target="_blank" rel="noreferrer" className="underline">
                yonepse OMF feed
              </a>
              .
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            <a
              href="https://ashoklamichhane.com.np"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-xl px-4 py-2 text-sm font-semibold text-white"
              style={{ border: "1px solid rgba(255,255,255,0.25)", background: "rgba(255,255,255,0.08)" }}
            >
              ashoklamichhane.com.np
            </a>
            <p className="text-xs font-medium tracking-wide" style={{ color: "#9fe0d6" }}>
              © Ashok Lamichhane, 2026. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
