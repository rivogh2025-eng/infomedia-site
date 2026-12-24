import Link from "next/link";
import { nav, offers, site, wa } from "@/lib/site";
import { Icon } from "./Icon";
import CopyButton from "./CopyButton";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-navydark text-slate-300">
      <div aria-hidden="true" className="dot-grid-light absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5" aria-label="INFO-MEDIA iTech — accueil">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-teal">
                <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden="true">
                  <rect x="4" y="6" width="24" height="16" rx="3" stroke="currentColor" strokeWidth="2.4" />
                  <path d="M12 26h8M16 22v4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                  <circle cx="16" cy="14" r="3.2" fill="currentColor" />
                </svg>
              </span>
              <span className="text-lg font-extrabold tracking-tight text-white">
                INFO-MEDIA <span className="text-teallight">iTech</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              {site.promise} Installation, dépannage, maintenance et assistance informatique à
              Antananarivo et en Analamanga.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={site.phone.href}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-navy transition hover:bg-mist"
              >
                <Icon name="phone" className="h-4 w-4" />
                Appeler
              </a>
              <a
                href={wa()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Icon name="message" className="h-4 w-4" />
                WhatsApp
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-teallight">Services</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {offers.map((offer) => (
                <li key={offer.title}>
                  <Link href="/services" className="transition hover:text-white">
                    {offer.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/maintenance-informatique" className="transition hover:text-white">
                  Maintenance informatique
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-teallight">Navigation</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/mentions-legales" className="transition hover:text-white">
                  Mentions légales
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-teallight">Contact</h2>
            <address className="mt-4 space-y-3 text-sm not-italic">
              <p className="flex gap-2">
                <Icon name="pin" className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <span>{site.address}</span>
              </p>
              <p className="flex gap-2">
                <Icon name="phone" className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <a className="hover:text-white" href={site.phone.href}>
                  {site.phone.display}
                </a>
              </p>
              <p className="flex gap-2">
                <Icon name="message" className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <a className="hover:text-white" href={wa()} target="_blank" rel="noopener noreferrer">
                  {site.whatsapp.display}
                </a>
              </p>
              <p className="flex gap-2">
                <Icon name="mail" className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <a className="break-all hover:text-white" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </p>
            </address>
            <div className="mt-4">
              <CopyButton
                value={site.phone.display}
                label="Copier le numéro"
                toast="Numéro copié"
                tone="dark"
              />
            </div>
            {site.facebook && (
              <a
                className="mt-3 inline-flex text-sm underline decoration-white/30 underline-offset-4 hover:text-white"
                href={site.facebook}
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook
              </a>
            )}
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-5 text-xs text-slate-500">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} INFO-MEDIA iTech. Tous droits réservés.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/mentions-legales" className="hover:text-slate-300">
                Mentions légales et confidentialité
              </Link>
              <a href="#top" className="inline-flex items-center gap-1 hover:text-slate-300">
                Retour en haut
                <Icon name="arrow-down" className="h-3.5 w-3.5 rotate-180" />
              </a>
            </div>
          </div>
          <p className="mt-3">
            NIF {site.legal.nif} · STAT {site.legal.stat} · RCS {site.legal.rcs}
          </p>
        </div>
      </div>
    </footer>
  );
}
