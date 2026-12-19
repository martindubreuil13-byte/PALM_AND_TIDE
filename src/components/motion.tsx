"use client";

/**
 * Motion rules for this site: text is always legible (it moves, it never waits
 * at zero opacity), scroll is never hijacked, and every animated element has
 * `data-motion`, which CSS neutralises for reduced motion and without scripts.
 */
import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;

const rise: Variants = {
  rest: { y: 28 },
  shown: { y: 0, transition: { duration: 1, ease: EASE } },
};

/** Starts the `rest` → `shown` sequence of its children once in view. */
export function Sequence({ children, className, ...label }: {
  children: ReactNode;
  className?: string;
  "aria-labelledby"?: string;
}) {
  return (
    <motion.div
      className={className}
      initial="rest"
      whileInView="shown"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ staggerChildren: 0.09 }}
      {...label}
    >
      {children}
    </motion.div>
  );
}

export function Rise({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div data-motion className={className} variants={rise}>
      {children}
    </motion.div>
  );
}

/** A photograph that widens from one side while the image settles into place. */
export function Unveil({ children, className, from }: { children: ReactNode; className?: string; from: "left" | "right" }) {
  const hidden = from === "left" ? "inset(0% 22% 0% 0%)" : "inset(0% 0% 0% 22%)";
  return (
    // The unclipped wrapper is observed, so lazy images still load.
    <div className={className}>
      <motion.div
        data-motion
        className="h-full overflow-hidden"
        variants={{
          rest: { clipPath: hidden },
          shown: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.3, ease: EASE } },
        }}
      >
        <motion.div
          data-motion
          className="h-full"
          variants={{ rest: { scale: 1.14 }, shown: { scale: 1, transition: { duration: 1.8, ease: EASE } } }}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}
