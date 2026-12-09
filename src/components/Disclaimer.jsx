import React from "react";
import { Link } from "react-router-dom";

/** Short, always-visible reminder that this is education, not advice. */
export default function Disclaimer({ className = "" }) {
  return (
    <p className={"notice-warn " + className} role="note">
      <strong>Educational information only, not investment advice.</strong> Nothing here is a
      recommendation to buy, sell or hold any fund. Mutual fund investments are subject to market
      risk; past dividends do not guarantee future returns. Check the fund manager’s official
      documents, or talk to a licensed adviser, before you invest.{" "}
      <Link to="/learn#disclaimer" className="font-semibold underline">
        Full disclaimer
      </Link>
    </p>
  );
}
