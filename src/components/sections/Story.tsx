"use client";

/* Sequence two: the masked story. An arched window opens as the reader arrives. */
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Rise, Sequence } from "../motion";
import { Photo } from "../Photo";

const VALUES = [
  {
    title: "Slow mornings",
    body: "No programme slipped under the door, no race for a lounger. Coffee appears when you wander down.",
  },
  {
    title: "The garden came first",
    body: "Rooms are arranged around the green. Frangipani drops onto the paths and banana leaves screen each terrace.",
  },
  {
    title: "Thai hospitality",
    body: "A wai at the door, your tea remembered on the second day, and then, just as kindly, room to be alone.",
  },
];

function ArchWindow() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.3"] });
  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    ["inset(16% 17% 0% 17% round 999px 999px 0px 0px)", "inset(0% 0% 0% 0% round 999px 999px 0px 0px)"],
  );
  const scale = useTransform(scrollYProgress, [0, 1], [1.28, 1]);

  return (
    <div ref={ref}>
      <motion.div data-motion className="story-window aspect-[4/5] overflow-hidden rounded-t-full" style={{ clipPath }}>
        <motion.div data-motion className="h-full" style={{ scale }}>
          <Photo
            name="resort"
            alt="Daytime at the resort: a turquoise pool beside timber balconies, loungers and frangipani"
            sizes="(min-width: 768px) 75vw, 135vw"
            position="42% 50%"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

export function Story() {
  return (
    <section id="story" className="section" aria-labelledby="story-title">
      <div className="shell">
        <div className="editorial items-center gap-y-14">
          <div className="col-span-12 md:col-span-6">
            <p data-edge className="eyebrow">Our story</p>
            <p className="mt-8">Palm &amp; Tide began with a simple idea:</p>
            <h2 id="story-title" className="display-quote mt-4">
              Perhaps luxury isn’t about having more, but having the time to enjoy less.
            </h2>
            <p className="mt-8 max-w-md">
              So we kept it small: twelve places to sleep, set among tropical gardens, and enough room in each day for
              nothing in particular to happen.
            </p>
          </div>
          <div className="col-span-12 mx-auto w-full max-w-md md:col-span-6 md:max-w-none lg:col-span-5 lg:col-start-8">
            <ArchWindow />
          </div>
        </div>

        <Sequence className="editorial mt-16 gap-y-10 sm:mt-24">
          {VALUES.map((value) => (
            <Rise key={value.title} className="col-span-12 border-t border-botanical/25 pt-6 md:col-span-4">
              <h3 className="display-3">{value.title}</h3>
              <p className="mt-3 max-w-sm text-botanical/85">{value.body}</p>
            </Rise>
          ))}
        </Sequence>
      </div>
    </section>
  );
}
