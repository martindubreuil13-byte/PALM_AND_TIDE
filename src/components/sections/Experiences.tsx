import { EXPERIENCES, formatTHB } from "@/content/resort";
import { Photo } from "../Photo";

export function Experiences() {
  return (
    <section id="experiences" className="section bg-sand/45" aria-labelledby="experiences-title">
      <div className="shell">
        <div className="editorial items-end gap-y-6">
          <div className="col-span-12 md:col-span-7">
            <p data-edge className="eyebrow">Experiences</p>
            <h2 id="experiences-title" className="display-1 mt-6">
              Small pleasures,
              <br />
              generously timed.
            </h2>
          </div>
          <p className="col-span-12 max-w-md md:col-span-5 lg:col-span-4 lg:col-start-9">
            Add nothing at all, or let us arrange a few things. Prices are illustrative.
          </p>
        </div>

        {/* Subgrid rows keep titles, text and prices level across each row of cards. */}
        <ul className="mt-12 grid gap-x-8 sm:mt-16 sm:grid-cols-2 xl:grid-cols-4">
          {EXPERIENCES.map((experience) => (
            <li key={experience.id} className="row-span-4 mb-12 grid grid-rows-subgrid gap-y-0 last:mb-0">
              <div className="lift aspect-[4/3] overflow-hidden xl:aspect-[4/5]">
                <Photo
                  name={experience.image}
                  alt={experience.alt}
                  sizes="(min-width: 1280px) 36vw, (min-width: 640px) 60vw, 135vw"
                  position={experience.position}
                />
              </div>
              <h3 className="display-3 mt-6">{experience.name}</h3>
              <p className="mt-3 text-botanical/85">{experience.description}</p>
              <p className="mt-5 border-t border-botanical/25 pt-4 text-sm">
                <span className="font-display text-xl">{formatTHB(experience.price)}</span>
                <span className="block text-botanical/75">{experience.basis}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
