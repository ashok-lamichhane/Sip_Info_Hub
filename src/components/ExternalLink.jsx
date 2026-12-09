import React from "react";

/** Link that opens in a new tab without giving the new page access to this one. */
export default function ExternalLink({ href, children, className = "link", style }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} style={style}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
