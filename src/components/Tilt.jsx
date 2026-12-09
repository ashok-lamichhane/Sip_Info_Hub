import React, { useRef } from "react";

const canHover =
  typeof window !== "undefined" &&
  window.matchMedia?.("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Card that tilts in 3D toward the mouse. Mouse/trackpad only: on touch
 * screens and with reduced motion it renders as a plain element.
 */
export default function Tilt({ as: Tag = "div", max = 8, className = "", children, ...rest }) {
  const ref = useRef(null);

  function onMove(e) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateY(-4px)`;
    el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  }

  function onLeave() {
    if (ref.current) ref.current.style.transform = "";
  }

  return (
    <Tag
      ref={ref}
      className={"tilt " + className}
      onMouseMove={canHover ? onMove : undefined}
      onMouseLeave={canHover ? onLeave : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
