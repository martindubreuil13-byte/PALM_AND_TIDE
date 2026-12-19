"use client";

import { useRef } from "react";
import { NAV_LINKS } from "@/content/resort";
import { EnquireButton } from "./enquiry/Enquiry";
import { useScrollFlag } from "./hooks";
import { Wordmark } from "./Wordmark";

export function Header() {
  const solid = useScrollFlag(() => window.scrollY > 40);
  const menuRef = useRef<HTMLDialogElement>(null);
  const closeMenu = () => menuRef.current?.close();

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
        solid ? "border-b border-botanical/10 bg-pearl/96 text-botanical backdrop-blur" : "on-dark text-pearl"
      }`}
    >
      <div className="shell flex h-20 items-center justify-between gap-4">
        <a href="#hero">
          <Wordmark />
        </a>
        <nav aria-label="Main" className="hidden gap-8 xl:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="eyebrow nav-link py-2">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-5">
          <EnquireButton className="button button-outline hidden md:inline-flex" />
          <button type="button" className="eyebrow py-3 xl:hidden" aria-haspopup="dialog" onClick={() => menuRef.current?.showModal()}>
            Menu
          </button>
        </div>
      </div>

      <dialog ref={menuRef} className="menu on-dark" aria-label="Menu">
        <div className="shell flex h-full flex-col pb-10">
          <div className="flex h-20 shrink-0 items-center justify-between">
            <Wordmark />
            <button type="button" className="eyebrow py-3" onClick={closeMenu}>
              Close
            </button>
          </div>
          <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center gap-6">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="display-2" onClick={closeMenu}>
                {link.label}
              </a>
            ))}
          </nav>
          <EnquireButton className="button button-pearl w-full" onOpen={closeMenu} />
        </div>
      </dialog>
    </header>
  );
}
