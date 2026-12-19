"use client";

import { AnimatePresence, motion } from "motion/react";
import { EnquireButton } from "./enquiry/Enquiry";
import { useScrollFlag } from "./hooks";

/**
 * Phones only: wider screens keep the header button. Persistent but polite,
 * absent over the hero and closing invitation, and whenever the page already
 * shows an enquiry button.
 */
export function FloatingCta() {
  const visible = useScrollFlag(() => {
    const hero = document.getElementById("hero");
    const closing = document.getElementById("closing");
    if (!hero || !closing) return false;
    const onScreen = (element: Element) => {
      const box = element.getBoundingClientRect();
      // 80px: a button tucked behind the header does not count.
      return box.bottom > 80 && box.top < window.innerHeight;
    };
    if (Array.from(document.querySelectorAll('main [aria-haspopup="dialog"]')).some(onScreen)) return false;
    return hero.getBoundingClientRect().bottom < 80 && closing.getBoundingClientRect().top > window.innerHeight * 0.7;
  });

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-floating
          className="fixed inset-x-4 bottom-3 z-30 md:hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.4 }}
        >
          <EnquireButton className="button button-botanical w-full shadow-xl ring-1 shadow-black/20 ring-pearl/30" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
