import Link from "next/link";
import type { ReactNode } from "react";
import { faq, offers, scope, site, steps, wa } from "@/lib/site";
import { Icon } from "./Icon";
import { Btn } from "./Button";
import Reveal from "./Reveal";

export function Eyebrow({
  children,
  tone = "light",
}: {
  children: ReactNode;
  tone?: "light" | "dark";
}) {
  return (
    <p
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] sm:gap-2 sm:px-3 sm:text-[11px] sm:tracking-[0.16em] ${
        tone === "dark" ? "bg-white/10 text-teallight" : "bg-mist text-tealdark"
      }`}
    >
      <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-current sm:h-1.5 sm:w-1.5" />
      {children}
    </p>
  );
}

type Tone = "white" | "mist" | "paper" | "navy";

export function Section({
  id,
  eyebrow,
  title,
  intro,
  children,
  tone = "white",
  className = "",
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  intro?: string;
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  const bg =
    tone === "navy"
      ? "bg-navy text-white"
      : tone === "mist"
        ? "bg-mist"
        : tone === "paper"
          ? "bg-paper"
          : "bg-white";

  return (
    <section id={id} className={`${bg} ${className}`}>
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        {(eyebrow || title || intro) && (
          <div className="max-w-3xl">
            {eyebrow && <Eyebrow tone={tone === "navy" ? "dark" : "light"}>{eyebrow}</Eyebrow>}
            {title && (
              <h2
                className={`mt-4 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl ${
                  tone === "navy" ? "text-white" : "text-navy"
                }`}
              >
                {title}
              </h2>
            )}
            {intro && (
              <p
                className={`mt-3 text-base leading-relaxed md:text-lg ${
                  tone === "navy" ? "text-slate-200" : "text-slate-600"
                }`}
              >
                {intro}
              </p>
            )}
          </div>
        )}
        <div className={eyebrow || title || intro ? "mt-8 md:mt-10" : ""}>{children}</div>
      </div>
    </section>
  );
}

export function PageHero({
  eyebrow,
  title,
  text,
  children,
}: {
  eyebrow?: string;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div aria-hidden="true" className="dot-grid-light absolute inset-0 opacity-50" />
      <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal/20 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-4 py-12 md:py-16">
        {eyebrow && <Eyebrow tone="dark">{eyebrow}</Eyebrow>}
        <h1 className="mt-4 max-w-4xl font-display text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 md:text-lg">{text}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          {children ?? (
            <>
              <Btn href="/contact" variant="light">
                Demander un devis
              </Btn>
              <Btn href={wa()} variant="outline">
                WhatsApp
              </Btn>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export function Checklist({
  items,
  tone = "light",
}: {
  items: string[];
  tone?: "light" | "dark";
}) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <span
            className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
              tone === "dark" ? "bg-white/10 text-teallight" : "bg-teal/10 text-tealdark"
            }`}
          >
            <Icon name="check" className="h-3 w-3" />
          </span>
          <span className={tone === "dark" ? "text-slate-200" : "text-slate-700"}>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function Offers() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {offers.map((offer, index) => (
        <Reveal key={offer.title} delay={index * 90} className="h-full">
          <article className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-teal/40 hover:shadow-lift">
            <div className="flex items-start justify-between gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-teal">
                <Icon name={offer.icon} />
              </span>
              <span className="font-display text-2xl text-slate-300">0{index + 1}</span>
            </div>
            <h3 className="mt-5 text-xl font-bold text-navy">{offer.title}</h3>
            <p className="mt-1 text-slate-700">{offer.text}</p>
            <p className="mt-3 text-sm font-medium text-tealdark">{offer.bestFor}</p>
            <div className="mt-5 flex-1 text-sm">
              <Checklist items={offer.items} />
            </div>
            <p className="mt-5 border-t border-slate-100 pt-4 text-sm text-slate-600">{offer.note}</p>
            <Link
              href={`/contact?need=${encodeURIComponent(offer.need)}`}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition group-hover:text-tealdark"
            >
              Demander un devis
              <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

export function Scope() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {scope.map((item, index) => (
        <Reveal key={item.title} delay={index * 60} className="h-full">
          <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-teal/40 hover:shadow-sm">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal/10 text-tealdark">
              <Icon name={item.icon} className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold text-navy">{item.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export function Steps() {
  return (
    <ol className="relative grid gap-6 md:grid-cols-3">
      <span
        aria-hidden="true"
        className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-slate-300 md:block"
      />
      {steps.map((step, index) => (
        <li key={step.title} className="relative">
          <Reveal delay={index * 90} className="h-full">
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="relative z-10 grid h-12 w-12 place-items-center rounded-full bg-navy font-display text-xl font-semibold text-teal ring-4 ring-white">
                0{index + 1}
              </span>
              <h3 className="mt-5 text-lg font-bold text-navy">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

export function Faq() {
  return (
    <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      {faq.map(([question, answer]) => (
        <details
          key={question}
          name="faq"
          className="group border-b border-slate-100 px-5 last:border-b-0"
        >
          <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-navy">
            {question}
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mist text-tealdark transition group-open:rotate-45"
            >
              <Icon name="plus" className="h-4 w-4" />
            </span>
          </summary>
          <p className="pb-5 pr-10 text-sm leading-relaxed text-slate-600">{answer}</p>
        </details>
      ))}
    </div>
  );
}

export function CtaBand() {
  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-navy px-6 py-10 text-white md:px-10 md:py-12">
          <div aria-hidden="true" className="dot-grid-light absolute inset-0 opacity-40" />
          <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-teal/20 blur-3xl" />
          <div className="relative grid gap-7 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <Eyebrow tone="dark">Parlons de votre besoin</Eyebrow>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-tight md:text-4xl">
                Pas besoin de connaître le nom de la solution.
              </h2>
              <p className="mt-3 max-w-xl text-slate-200">
                Expliquez-nous ce qui vous fait perdre du temps. Nous clarifions le besoin, puis
                nous vous envoyons un devis.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Btn href="/contact" variant="light">
                Demander un devis
              </Btn>
              <Btn href={site.phone.href} variant="outline">
                Appeler
              </Btn>
              <Btn href={wa()} variant="outline">
                WhatsApp
              </Btn>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
