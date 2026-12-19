"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { IMPRESSIONS } from "@/content/resort";
import { usePrefersReducedMotion } from "../hooks";
import { EASE } from "../motion";

const INTERVAL_MS = 7000;

export function Impressions() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const reduced = usePrefersReducedMotion();
  const rotating = !paused && !engaged && !reduced;

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % IMPRESSIONS.length), INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [rotating, index]);

  const move = (step: number) => setIndex((current) => (current + step + IMPRESSIONS.length) % IMPRESSIONS.length);

  return (
    <section
      className="section text-center"
      aria-labelledby="impressions-title"
      aria-roledescription="carousel"
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
    >
      <div className="shell">
        <h2 id="impressions-title" className="eyebrow">
          Guest impressions
        </h2>
        <p className="mt-3 text-sm text-botanical/75">Fictional demonstration content: these are not real guest reviews.</p>

        {/* Quotes share one grid cell, so the tallest sets the height and nothing jumps. */}
        <div className="mx-auto mt-10 grid max-w-3xl" aria-live={rotating ? "off" : "polite"}>
          {IMPRESSIONS.map((item, position) => (
            <motion.figure
              key={item.quote}
              className="col-start-1 row-start-1"
              aria-hidden={position !== index}
              initial={false}
              animate={{ opacity: position === index ? 1 : 0, y: position === index ? 0 : 14 }}
              transition={{ duration: 0.9, ease: EASE }}
              style={{ pointerEvents: position === index ? "auto" : "none" }}
            >
              <blockquote className="display-quote">“{item.quote}”</blockquote>
              <figcaption className="eyebrow mt-7">{item.attribution} · fictional</figcaption>
            </motion.figure>
          ))}
        </div>

        <div className="mt-10 flex items-center justify-center gap-8">
          <button type="button" className="link-quiet py-2" onClick={() => move(-1)}>
            Previous
          </button>
          <p className="font-display min-w-12 text-lg">
            {index + 1} / {IMPRESSIONS.length}
          </p>
          <button type="button" className="link-quiet py-2" onClick={() => move(1)}>
            Next
          </button>
        </div>
        {!reduced && (
          <button type="button" className="link-quiet mt-2 py-2" onClick={() => setPaused((value) => !value)}>
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </div>
    </section>
  );
}
