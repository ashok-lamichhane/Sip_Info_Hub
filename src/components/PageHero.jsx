import React from "react";

/** Dark full-width banner used at the top of inner pages. `aside` sits on the right on wide screens. */
export default function PageHero({ eyebrow, title, children, aside }) {
  return (
    <section className="hero">
      <div className="shell grid items-center gap-8 pb-20 pt-10 sm:pt-14 lg:grid-cols-[1.4fr_1fr]">
        <div>
          {eyebrow ? (
            <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: "#fde68a" }}>{eyebrow}</p>
          ) : null}
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl xl:text-5xl">
            {title}
          </h1>
          {children ? <div className="mt-3 max-w-3xl text-base leading-relaxed sm:text-lg">{children}</div> : null}
        </div>
        {aside ? <div className="w-full lg:justify-self-end lg:max-w-xl">{aside}</div> : null}
      </div>
    </section>
  );
}
