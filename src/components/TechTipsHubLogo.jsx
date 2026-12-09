import React, { useId } from "react";

/** Tech Tips Hub globe mark (vector redraw of the brand logo). */
export function GlobeMark({ size = 32, className = "" }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2bb08a" />
          <stop offset="1" stopColor="#0c4a3a" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#g${id})`} strokeWidth="8">
        <circle cx="50" cy="50" r="45" />
        <ellipse cx="50" cy="50" rx="20" ry="43" />
        <path d="M50 5v90M9 33q41 9 82 0M9 67q41-9 82 0" />
      </g>
    </svg>
  );
}

/** Full logo: globe tile + "Tech Tips Hub". `tone` = "dark" for dark backgrounds. */
export default function TechTipsHubLogo({ tone = "dark", size = 34, showText = true, className = "" }) {
  const ink = tone === "dark" ? "#ffffff" : "#0f2a25";
  return (
    <span className={"inline-flex items-center gap-2 " + className}>
      <span
        className="grid place-items-center rounded-xl bg-white"
        style={{
          width: size + 8,
          height: size + 8,
          boxShadow: "inset 0 -3px 0 rgba(0,0,0,.08), 0 8px 18px -8px rgba(43,176,138,.8)",
          transform: "perspective(200px) rotateY(12deg) rotateX(8deg)",
        }}
      >
        <GlobeMark size={size - 6} />
      </span>
      {showText ? (
        <span className="font-slab text-base font-bold leading-none tracking-tight sm:text-lg" style={{ color: ink }}>
          Tech <span style={{ color: tone === "dark" ? "#5eead4" : "#1f9a78" }}>Tips</span> Hub
        </span>
      ) : null}
    </span>
  );
}
