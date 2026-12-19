"use client";

/*
 * Sequence four: the island interlude. The view widens to full bleed while the
 * photograph and the title drift at different speeds. Scroll is never pinned.
 */
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ISLAND_NOTES } from "@/content/resort";
import { Rise, Sequence } from "../motion";
import { Photo } from "../Photo";

export function Island() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const clipPath = useTransform(scrollYProgress, [0.05, 0.4], ["inset(9% 7% 9% 7%)", "inset(0% 0% 0% 0%)"]);
  const imageY = useTransform(scrollYProgress, [0, 1], ["-11%", "11%"]);
  const titleY = useTransform(scrollYProgress, [0, 1], [90, -50]);

  return (
    <section id="island" className="on-dark bg-botanical text-pearl" aria-labelledby="island-title">
      <div ref={ref} className="relative flex min-h-[36rem] items-end overflow-hidden lg:min-h-[100svh]">
        <motion.div data-motion className="island-window absolute inset-0 overflow-hidden" style={{ clipPath }}>
          <motion.div data-motion className="absolute inset-0" style={{ y: imageY, scale: 1.26 }}>
            <Photo
              name="island"
              alt="Coconut palms leaning over pale sand and clear turquoise water, with forested hills beyond"
              sizes="(max-aspect-ratio: 16/9) 230vh, 126vw"
              position="40% 50%"
            />
          </motion.div>
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(12_23_19/0.82)_0%,rgb(12_23_19/0.35)_40%,transparent_65%)]" />
        </motion.div>

        <motion.div data-motion className="shell relative pb-14 sm:pb-20" style={{ y: titleY }}>
          <p data-edge className="eyebrow">Discover Koh Samui</p>
          <h2 id="island-title" className="display-1 mt-6">
            Let the island
            <br />
            set the pace.
          </h2>
          <p className="mt-6 max-w-md">
            Coconut groves running down to the Gulf of Thailand, warm water, hills the colour of old jade. Walk until the
            sand runs out, then walk back.
          </p>
        </motion.div>
        <p className="absolute right-5 bottom-3 text-[0.6875rem] tracking-wide drop-shadow sm:right-10 sm:bottom-4">
          Illustrative image, not a specific beach
        </p>
      </div>

      <div className="shell py-16 sm:py-24">
        <Sequence className="editorial gap-y-10">
          {ISLAND_NOTES.map((note) => (
            <Rise key={note.title} className="col-span-12 border-t border-pearl/30 pt-6 md:col-span-4">
              <h3 className="display-3">{note.title}</h3>
              <p className="mt-3 max-w-sm text-pearl/85">{note.body}</p>
            </Rise>
          ))}
        </Sequence>
      </div>
    </section>
  );
}
