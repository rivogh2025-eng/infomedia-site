import Link from "next/link";
import type { ReactNode } from "react";
import { site, nav, wa, offers, scope, steps, faq } from "@/lib/site";

const paths: Record<string, ReactNode> = {
  monitor: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  printer: <><path d="M7 9V3h10v6" /><rect x="3" y="9" width="18" height="8" rx="2" /><path d="M7 14h10v7H7z" /></>,
  network: <><circle cx="12" cy="5" r="2" /><circle cx="5" cy="19" r="2" /><circle cx="19" cy="19" r="2" /><path d="M12 7v5M12 12l-6 5M12 12l6 5" /></>,
  backup: <><ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" /></>,
  headset: <><path d="M4 14v-2a8 8 0 0116 0v2" /><rect x="3" y="14" width="4" height="6" rx="1" /><rect x="17" y="14" width="4" height="6" rx="1" /></>,
  wrench: <path d="M14 6a4 4 0 005 5l-9 9a2.1 2.1 0 01-3-3l9-9a4 4 0 00-2-2z" />,
  check: <path d="M5 12l5 5 9-10" />,
};
export function Icon({ name, className = "h-6 w-6" }: { name: string; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>{paths[name]}</svg>;
}

type BtnProps = { href: string; children: ReactNode; variant?: "primary" | "light" | "outline" | "ghost" };
export function Btn({ href, children, variant = "primary" }: BtnProps) {
  const cls = "inline-flex min-h-[44px] items-center justify-center rounded-lg px-5 py-2.5 text-base font-semibold transition " + {
    primary: "bg-navy text-white hover:bg-[#10243a]",
    light: "bg-white text-navy hover:bg-mist",
    outline: "border-2 border-white text-white hover:bg-white/10",
    ghost: "border-2 border-navy text-navy hover:bg-navy hover:text-white",
  }[variant];
  return href.startsWith("/") ? <Link href={href} className={cls}>{children}</Link> : <a href={href} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>;
}

export function Section({ title, intro, children, tint }: { title?: string; intro?: string; children: ReactNode; tint?: boolean }) {
  return (
    <section className={tint ? "bg-mist" : "bg-white"}>
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        {title && <h2 className="text-2xl font-bold text-navy md:text-3xl">{title}</h2>}
        {intro && <p className="mt-3 max-w-2xl text-slate-700">{intro}</p>}
        <div className={title ? "mt-8" : ""}>{children}</div>
      </div>
    </section>
  );
}
export function PageHero({ title, text }: { title: string; text: string }) {
  return (
    <div className="bg-navy text-white"><div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <h1 className="text-3xl font-bold md:text-4xl">{title}</h1><p className="mt-3 max-w-2xl text-slate-200">{text}</p>
      <div className="mt-6 flex flex-wrap gap-3"><Btn href="/contact" variant="light">Demander un devis</Btn><Btn href={wa()} variant="outline">WhatsApp</Btn></div>
    </div></div>
  );
}
export function Checklist({ items }: { items: string[] }) {
  return <ul className="space-y-2">{items.map((i) => <li key={i} className="flex gap-2"><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-teal" /><span>{i}</span></li>)}</ul>;
}
export function Offers() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {offers.map((o) => (
        <article key={o.title} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy text-teal"><Icon name={o.icon} /></span>
          <h3 className="mt-4 text-xl font-bold text-navy">{o.title}</h3><p className="mt-1 text-slate-700">{o.text}</p>
          <div className="mt-4 flex-1 text-sm text-slate-800"><Checklist items={o.items} /></div>
          <p className="mt-4 border-t pt-3 text-sm text-slate-600">{o.note}</p>
        </article>
      ))}
    </div>
  );
}
export function Scope() {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">{scope.map((s) => (
    <div key={s.title} className="rounded-xl bg-white p-5 shadow-sm"><span className="text-teal"><Icon name={s.icon} /></span><h3 className="mt-3 font-semibold text-navy">{s.title}</h3><p className="mt-1 text-sm text-slate-700">{s.text}</p></div>
  ))}</div>;
}
export function Steps() {
  return <ol className="grid gap-6 md:grid-cols-3">{steps.map(([t, d], i) => (
    <li key={t} className="rounded-2xl border border-slate-200 bg-white p-6"><span className="grid h-10 w-10 place-items-center rounded-full bg-teal text-lg font-bold text-navy" aria-hidden="true">{i + 1}</span><h3 className="mt-3 text-lg font-bold text-navy">{t}</h3><p className="mt-1 text-slate-700">{d}</p></li>
  ))}</ol>;
}
export function Faq() {
  return <div className="max-w-3xl divide-y rounded-2xl border border-slate-200 bg-white">{faq.map(([q, a]) => (
    <details key={q} className="group p-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-navy">{q}<span aria-hidden="true" className="text-teal transition group-open:rotate-45">+</span></summary><p className="mt-3 text-slate-700">{a}</p></details>
  ))}</div>;
}
export function CtaBand() {
  return <div className="bg-navy text-white"><div className="mx-auto flex max-w-6xl flex-col items-start gap-5 px-4 py-12 md:flex-row md:items-center md:justify-between">
    <div><h2 className="text-2xl font-bold">Parlons de votre besoin</h2><p className="mt-1 max-w-xl text-slate-200">Pas besoin de connaître le nom de la solution technique : expliquez-nous ce qui vous fait perdre du temps.</p></div>
    <div className="flex flex-wrap gap-3"><Btn href="/contact" variant="light">Demander un devis</Btn><Btn href={site.phone.href} variant="outline">Appeler</Btn><Btn href={wa()} variant="outline">WhatsApp</Btn></div>
  </div></div>;
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-white focus:p-2">Aller au contenu</a>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-extrabold text-navy">INFO-MEDIA <span className="text-tealdark">iTech</span></Link>
        <nav aria-label="Navigation principale" className="hidden items-center gap-6 md:flex">
          {nav.map((n) => <Link key={n.href} href={n.href} className="text-sm font-medium text-slate-700 hover:text-navy">{n.label}</Link>)}
          <Btn href="/contact">Demander un devis</Btn>
        </nav>
        <details className="relative md:hidden"><summary className="flex min-h-[44px] cursor-pointer list-none items-center rounded-lg border border-slate-300 px-3 font-medium text-navy">Menu</summary>
          <div className="absolute right-0 mt-2 w-60 rounded-xl border bg-white p-3 shadow-lg">
            {nav.map((n) => <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-3 text-navy hover:bg-mist">{n.label}</Link>)}
            <div className="mt-2"><Btn href="/contact">Demander un devis</Btn></div>
          </div></details>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="bg-navy text-slate-200"><div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
      <div><p className="text-lg font-bold text-white">INFO-MEDIA iTech</p><p className="mt-2 text-sm">{site.promise}</p></div>
      <address className="text-sm not-italic leading-7"><p>{site.address}</p><p><a className="underline" href={site.phone.href}>{site.phone.display}</a> (appel)</p><p><a className="underline" href={wa()}>{site.whatsapp.display}</a> (WhatsApp)</p><p><a className="underline" href={`mailto:${site.email}`}>{site.email}</a></p>{site.facebook && <p><a className="underline" href={site.facebook} rel="noopener noreferrer" target="_blank">Facebook</a></p>}</address>
      <ul className="space-y-1 text-sm">{nav.map((n) => <li key={n.href}><Link className="hover:underline" href={n.href}>{n.label}</Link></li>)}<li><Link className="hover:underline" href="/mentions-legales">Mentions légales et confidentialité</Link></li></ul>
    </div><p className="border-t border-white/10 py-4 text-center text-xs">© {new Date().getFullYear()} INFO-MEDIA iTech</p></footer>
  );
}
export function StickyBar() {
  const c = "flex min-h-[48px] flex-1 items-center justify-center text-sm font-semibold";
  return <div className="fixed inset-x-0 bottom-0 z-40 flex border-t border-slate-300 bg-white md:hidden" role="group" aria-label="Contact rapide">
    <a className={`${c} text-navy`} href={site.phone.href}>Appeler</a><a className={`${c} border-x border-slate-300 text-navy`} href={wa()} target="_blank" rel="noopener noreferrer">WhatsApp</a><Link className={`${c} bg-navy text-white`} href="/contact">Devis</Link></div>;
}
