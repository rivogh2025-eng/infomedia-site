"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site, wa } from "@/lib/site";
import { Icon } from "./Icon";
import { Btn } from "./Button";

function active(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function Brand() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="INFO-MEDIA iTech — accueil">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy text-teal shadow-sm transition group-hover:bg-navydark">
        <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden="true">
          <rect x="4" y="6" width="24" height="16" rx="3" stroke="currentColor" strokeWidth="2.4" />
          <path d="M12 26h8M16 22v4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="16" cy="14" r="3.2" fill="currentColor" />
        </svg>
      </span>
      <span className="text-lg font-extrabold tracking-tight text-navy">
        INFO-MEDIA <span className="text-tealdark">iTech</span>
      </span>
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const focusables = panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
    focusables?.[0]?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !focusables?.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-paper/90 backdrop-blur-md">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy"
      >
        Aller au contenu
      </a>
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-4">
        <Brand />

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => {
            const current = active(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={`rounded-full px-3 py-2 text-sm font-medium transition ${
                  current ? "bg-navy text-white" : "text-slate-700 hover:bg-white hover:text-navy"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={site.phone.href}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-3 text-sm font-semibold text-navy transition hover:text-tealdark"
          >
            <Icon name="phone" className="h-4 w-4" />
            {site.phone.display}
          </a>
          <Btn href="/contact" size="sm">
            Demander un devis
          </Btn>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-navy lg:hidden"
        >
          <Icon name="menu" className="h-5 w-5" />
          Menu
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu principal"
          className="fixed inset-0 z-50 flex flex-col bg-paper lg:hidden"
        >
          <div className="flex h-[72px] items-center justify-between border-b border-slate-200 px-4">
            <Brand />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer le menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-300 bg-white text-navy"
            >
              <Icon name="close" className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Navigation mobile" className="flex-1 overflow-y-auto px-4 py-6">
            <ul className="space-y-1">
              {nav.map((item) => {
                const current = active(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={current ? "page" : undefined}
                      className={`flex min-h-[52px] items-center justify-between rounded-2xl px-4 text-lg font-semibold ${
                        current ? "bg-navy text-white" : "text-navy hover:bg-white"
                      }`}
                    >
                      {item.label}
                      <Icon name="arrow-right" className="h-5 w-5 opacity-50" />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-semibold uppercase tracking-wider text-tealdark">Contact direct</p>
              <a className="mt-3 flex items-center gap-3 text-navy" href={site.phone.href}>
                <Icon name="phone" className="h-5 w-5 text-tealdark" />
                <span className="font-semibold">{site.phone.display}</span>
              </a>
              <a
                className="mt-2 flex items-center gap-3 text-navy"
                href={wa()}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="message" className="h-5 w-5 text-tealdark" />
                <span className="font-semibold">WhatsApp</span>
              </a>
              <div className="mt-4">
                <Btn href="/contact" className="w-full">
                  Demander un devis
                </Btn>
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
