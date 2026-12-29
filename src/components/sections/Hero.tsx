/* Sequence one: the cinematic reveal. CSS only, so it runs before scripts load. */
import manifest from "@/content/images.generated.json";
import { BookingLink } from "../enquiry/BookingLink";
import { srcSetFor } from "../Photo";

const HEADLINE = ["Somewhere,", "time moves", "differently."];

export function Hero() {
  const wide = manifest.hero;
  return (
    <section id="hero" className="on-dark relative flex min-h-[100svh] items-end overflow-hidden bg-night text-pearl" aria-labelledby="hero-title">
      <div className="hero-window absolute inset-0">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={srcSetFor("hero-portrait")} sizes="100vw" />
          <img
            src={wide.variants[wide.variants.length - 1].src}
            srcSet={srcSetFor("hero")}
            sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
            width={wide.width}
            height={wide.height}
            alt="The resort at blue hour: lantern-lit pavilion, guest rooms and a long still pool among tropical gardens"
            fetchPriority="high"
            className="hero-zoom absolute inset-0 h-full w-full object-cover object-[58%_50%]"
          />
        </picture>
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(12_23_19/0.88)_0%,rgb(12_23_19/0.3)_45%,transparent_68%),linear-gradient(to_right,rgb(12_23_19/0.6),transparent_62%),linear-gradient(to_bottom,rgb(12_23_19/0.55),transparent_22%)]" />
      </div>

      <div className="shell relative pt-32 pb-12 sm:pb-16">
        <p data-edge className="eyebrow hero-line">Boutique resort · Koh Samui, Thailand</p>
        <h1 id="hero-title" className="display-hero mt-6">
          {HEADLINE.map((line, index) => (
            <span key={line} className="hero-line block" style={{ animationDelay: `${0.1 + index * 0.14}s` }}>
              {line}{" "}
            </span>
          ))}
        </h1>
        <div className="hero-line mt-10 flex flex-wrap items-end justify-between gap-8" style={{ animationDelay: "0.55s" }}>
          <div>
            <p className="lede">A quieter kind of luxury.</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
              <BookingLink className="button button-pearl">Book your stay</BookingLink>
              <a href="#stay" className="link-arrow">
                View the rooms
              </a>
            </div>
          </div>
          <p className="hidden pb-1 text-xs tracking-wide text-pearl/80 lg:block">A fictional resort · MINDRA design showcase</p>
        </div>
      </div>
    </section>
  );
}
