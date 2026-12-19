import { DISCLOSURE, NAV_LINKS } from "@/content/resort";
import { EnquireButton } from "../enquiry/Enquiry";
import { Photo } from "../Photo";
import { Wordmark } from "../Wordmark";

export function Closing() {
  return (
    <footer className="on-dark bg-night text-pearl">
      <div id="closing" className="relative flex min-h-[34rem] items-center overflow-hidden lg:min-h-[80svh]">
        <div className="absolute inset-0">
          <Photo name="hero" alt="" sizes="(max-aspect-ratio: 16/9) 180vh, 100vw" position="62% 80%" />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(12_23_19/0.68)_0%,rgb(12_23_19/0.32)_75%)]" />
        <div className="shell relative py-24 text-center">
          <h2 className="display-1">
            The island is waiting.
            <br />
            Take your time.
          </h2>
          <EnquireButton className="button button-pearl mt-10" />
        </div>
      </div>

      <div className="shell editorial gap-y-10 py-14 sm:py-20">
        <div className="col-span-12 md:col-span-4">
          <p data-edge className="w-fit">
            <Wordmark />
          </p>
          <p className="mt-4 text-sm text-pearl/80">A quieter kind of luxury.</p>
        </div>
        <nav aria-label="Footer" className="col-span-12 md:col-span-2 md:col-start-6">
          <ul className="space-y-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="nav-link inline-block py-1 text-sm">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="col-span-12 text-sm text-pearl/80 md:col-span-5 md:col-start-8">{DISCLOSURE}</p>
      </div>
      <div className="shell">
        <div className="flex flex-wrap justify-between gap-2 border-t border-pearl/20 py-6 text-xs tracking-wide text-pearl/75">
          <p>Designed by MINDRA.</p>
          <p>NEST booking integration planned.</p>
        </div>
      </div>
    </footer>
  );
}
