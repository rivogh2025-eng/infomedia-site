import Link from "next/link";
import { Btn } from "@/components/Button";
import CopyButton from "@/components/CopyButton";
import Diagnostic from "@/components/Diagnostic";
import { Icon } from "@/components/Icon";
import Reveal from "@/components/Reveal";
import { CtaBand, Eyebrow, Faq, Offers, Scope, Section, Steps } from "@/components/ui";
import { problems, secondary, site, trust, wa } from "@/lib/site";

const marquee = [
  "Postes Windows",
  "Imprimantes & périphériques",
  "Réseau local",
  "Sauvegardes",
  "Assistance utilisateurs",
  "Sites web",
  "Bureautique",
  "Formation",
];

const before = [
  "Les mêmes pannes reviennent et ralentissent l’équipe.",
  "Personne à appeler quand un poste ou un logiciel bloque.",
  "Les sauvegardes ne sont jamais vraiment vérifiées.",
  "Chaque incident coûte du temps et repousse le reste.",
];

const after = [
  "Un interlocuteur et un périmètre clair, définis par écrit.",
  "Des contrôles préventifs planifiés selon le contrat.",
  "Une sauvegarde accompagnée et vérifiée.",
  "Un compte rendu après intervention, avec les suites utiles.",
];

const heroChecks = [
  "Devis avant intervention",
  "Périmètre défini par écrit",
  "Antananarivo & Analamanga",
];

const heroRows = [
  { icon: "monitor", label: "Poste 3 · Windows", detail: "Diagnostic et remise en service", status: "Vérifié", tone: "ok" },
  { icon: "printer", label: "Imprimante réseau", detail: "Partage rétabli", status: "Vérifié", tone: "ok" },
  { icon: "backup", label: "Sauvegarde", detail: "Vérification planifiée", status: "Planifié", tone: "wait" },
  { icon: "network", label: "Réseau local", detail: "Connexion stable", status: "Vérifié", tone: "ok" },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div aria-hidden="true" className="dot-grid-light absolute inset-0 opacity-50" />
        <div aria-hidden="true" className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-teal/20 blur-3xl" />
        <div aria-hidden="true" className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[#E8B04B]/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-12 md:pb-24 md:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <Eyebrow tone="dark">Informatique & maintenance · Antananarivo</Eyebrow>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.9rem]">
              Votre informatique fonctionne.
              <br />
              <span className="italic text-teallight">Votre entreprise avance.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-200">
              INFO-MEDIA iTech installe, configure, dépanne et entretient les équipements
              informatiques de votre entreprise, à Antananarivo et en Analamanga.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Btn href="/contact" variant="light" size="lg">
                Demander un devis
              </Btn>
              <Btn href="#diagnostic" variant="outline" size="lg">
                Faire le diagnostic
              </Btn>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm text-slate-300">
              <a className="inline-flex items-center gap-2 hover:text-white" href={site.phone.href}>
                <Icon name="phone" className="h-4 w-4 text-teal" />
                {site.phone.display}
              </a>
              <span aria-hidden="true" className="hidden h-4 w-px bg-white/20 sm:block" />
              <a
                className="inline-flex items-center gap-2 hover:text-white"
                href={wa()}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="message" className="h-4 w-4 text-teal" />
                WhatsApp
              </a>
              <CopyButton
                value={site.phone.display}
                label="Copier le numéro"
                toast="Numéro copié"
                tone="dark"
              />
            </div>

            <ul className="mt-8 flex flex-wrap gap-2">
              {heroChecks.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200"
                >
                  <Icon name="check" className="h-3.5 w-3.5 text-teal" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <div className="relative rounded-[2rem] border border-white/10 bg-white/[0.06] p-2 shadow-2xl backdrop-blur">
              <div className="rounded-[1.6rem] bg-white p-4 text-ink sm:p-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F87171]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FBBF24]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#34D399]" />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Suivi d’intervention
                  </span>
                  <span className="rounded-full bg-teal/10 px-2 py-1 text-[10px] font-bold text-tealdark">
                    En cours
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-teal">
                    <Icon name="monitor" />
                  </span>
                  <div>
                    <p className="font-semibold text-navy">Poste 3 · Windows</p>
                    <p className="text-xs text-slate-500">Diagnostic et remise en service</p>
                  </div>
                </div>

                <ul className="mt-4 space-y-2">
                  {heroRows.map((row) => (
                    <li
                      key={row.label}
                      className="flex items-center gap-3 rounded-xl border border-slate-100 bg-paper/60 px-3 py-2.5"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-tealdark shadow-sm">
                        <Icon name={row.icon} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-navy">{row.label}</span>
                        <span className="block truncate text-[11px] text-slate-500">{row.detail}</span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          row.tone === "ok" ? "bg-teal/10 text-tealdark" : "bg-sand text-navy"
                        }`}
                      >
                        {row.status}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 rounded-xl bg-mist p-3">
                  <p className="flex items-center gap-2 text-xs font-semibold text-navy">
                    <Icon name="file" className="h-4 w-4 text-tealdark" />
                    Compte rendu remis
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    Intervention, tests effectués et suites utiles.
                  </p>
                </div>
              </div>

              <div className="absolute -top-4 left-8 hidden rotate-[-2deg] rounded-2xl border border-slate-200 bg-white px-3 py-2 text-navy shadow-lg sm:block">
                <p className="flex items-center gap-2 text-xs font-semibold">
                  <Icon name="shield" className="h-4 w-4 text-tealdark" />
                  Devis avant le démarrage
                </p>
              </div>
              <div className="absolute -bottom-5 right-6 hidden rotate-[2deg] rounded-2xl bg-tealdark px-3 py-2 text-white shadow-lg sm:block">
                <p className="flex items-center gap-2 text-xs font-semibold">
                  <Icon name="file" className="h-4 w-4" />
                  Compte rendu d’intervention
                </p>
              </div>
            </div>

            <p className="mt-9 text-center text-[11px] text-slate-400">
              Exemple de suivi d’intervention — contenu illustratif.
            </p>
          </div>
        </div>
      </section>

      <div className="border-y border-slate-200 bg-paper">
        <div className="marquee py-3">
          <div className="marquee__track">
            {[0, 1].map((group) => (
              <div key={group} className="marquee__group" aria-hidden={group === 1 ? true : undefined}>
                {marquee.map((item) => (
                  <span
                    key={`${group}-${item}`}
                    className="flex items-center gap-2 whitespace-nowrap text-sm font-medium text-slate-600"
                  >
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-teal" />
                    {item}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Section
        eyebrow="Diagnostic"
        title="Ces situations vous parlent ?"
        intro="Un problème ponctuel ou un manque de suivi : partez de votre situation réelle. Nous clarifions le besoin avant de proposer quoi que ce soit."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {problems.map((problem, index) => (
            <Reveal key={problem.title} delay={index * 70} className="h-full">
              <Link
                href={`/contact?need=${encodeURIComponent(problem.need)}`}
                className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-teal/40 hover:shadow-lift"
              >
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-navy text-teal">
                  <Icon name={problem.icon} />
                </span>
                <h3 className="mt-4 font-bold text-navy">{problem.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{problem.text}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-navy group-hover:text-tealdark">
                  En parler
                  <Icon name="arrow-right" className="h-4 w-4" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Btn href="#diagnostic" variant="ghost">
            Faire le diagnostic express
            <Icon name="arrow-right" className="h-4 w-4" />
          </Btn>
          <p className="text-sm text-slate-500">3 questions, moins d’une minute.</p>
        </div>
      </Section>

      <Section
        tone="mist"
        eyebrow="Avant / Après"
        title="Ce qui change avec un suivi clair"
        intro="Un contrat ou un devis ne règle pas tout, mais il évite les zones d’ombre : qui appeler, ce qui est couvert, et ce qui se passe après l’intervention."
      >
        <div className="grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
          <Reveal className="h-full">
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">Sans suivi</p>
              <ul className="mt-4 space-y-3">
                {before.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm text-slate-600">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sand text-navy">
                      <Icon name="alert" className="h-3 w-3" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <div className="hidden items-center justify-center lg:flex" aria-hidden="true">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-slate-300 bg-white text-tealdark">
              <Icon name="arrow-right" className="h-4 w-4" />
            </span>
          </div>

          <Reveal delay={120} className="h-full">
            <div className="h-full rounded-3xl bg-navy p-6 text-white shadow-lift">
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-teallight">
                Avec INFO-MEDIA iTech
              </p>
              <ul className="mt-4 space-y-3">
                {after.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm text-slate-200">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/10 text-teallight">
                      <Icon name="check" className="h-3 w-3" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
        <p className="mt-5 text-sm text-slate-500">Le contenu exact dépend du devis ou du contrat.</p>
      </Section>

      <Section
        id="services"
        eyebrow="Trois formats"
        title="Trois façons de travailler ensemble"
        intro="Un besoin ponctuel ou un suivi régulier : le contenu exact est défini avec vous, dans un devis."
      >
        <Offers />
      </Section>

      <Section
        tone="mist"
        eyebrow="Périmètre"
        title="Ce que nous prenons en charge"
        intro="L’informatique du quotidien, sans jargon inutile."
      >
        <Scope />
      </Section>

      <Section
        eyebrow="Méthode"
        title="Comment ça se passe"
        intro="Un déroulé simple, avec un périmètre et un devis avant le démarrage."
      >
        <Steps />
      </Section>

      <Section
        id="diagnostic"
        tone="mist"
        eyebrow="Diagnostic express"
        title="Trois questions. Une demande pré-remplie."
        intro="Décrivez votre situation : nous vous proposons un format de départ et préparons votre demande de devis. Vous gardez la main jusqu’à l’envoi."
      >
        <Diagnostic />
      </Section>

      <section className="relative overflow-hidden bg-navy text-white">
        <div aria-hidden="true" className="dot-grid-light absolute inset-0 opacity-40" />
        <div aria-hidden="true" className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-teal/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 md:py-20 lg:grid-cols-2">
          <div>
            <Eyebrow tone="dark">Zone d’intervention</Eyebrow>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight md:text-4xl">
              Antananarivo et la région Analamanga
            </h2>
            <p className="mt-3 max-w-xl text-slate-200">
              {site.zone}. Indiquez votre adresse dans votre demande : nous vous confirmons si nous
              pouvons intervenir, et dans quelles conditions.
            </p>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
              <div className="flex gap-3">
                <Icon name="pin" className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
                <div>
                  <p className="text-sm font-semibold text-white">Adresse</p>
                  <p className="mt-0.5 text-sm text-slate-300">{site.address}</p>
                </div>
              </div>
              <div className="mt-4 flex gap-3">
                <Icon name="phone" className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
                <div>
                  <p className="text-sm font-semibold text-white">Téléphone</p>
                  <a className="mt-0.5 block text-sm text-slate-300 hover:text-white" href={site.phone.href}>
                    {site.phone.display}
                  </a>
                </div>
              </div>
              <div className="mt-4 flex gap-3">
                <Icon name="message" className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
                <div>
                  <p className="text-sm font-semibold text-white">WhatsApp</p>
                  <a
                    className="mt-0.5 block text-sm text-slate-300 hover:text-white"
                    href={wa()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {site.whatsapp.display}
                  </a>
                </div>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Btn href="/contact" variant="light">
                Demander un devis
              </Btn>
              <Btn href={wa()} variant="outline">
                WhatsApp
              </Btn>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-teallight">
              Ce que vous pouvez vérifier
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {trust.map((item) => (
                <li key={item} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-teallight">
                    <Icon name="check" className="h-4 w-4" />
                  </span>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">{item}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-slate-400">
              Le périmètre exact est confirmé dans le devis ou le contrat.
            </p>
          </div>
        </div>
      </section>

      <Section
        eyebrow="Services complémentaires"
        title="En plus de l’informatique"
        intro="En plus de l’informatique, nous pouvons vous accompagner sur d’autres besoins numériques."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {secondary.map((item, index) => (
            <Reveal key={item.title} delay={index * 70} className="h-full">
              <div className="h-full rounded-3xl border border-slate-200 bg-white p-5 transition hover:border-teal/40 hover:shadow-sm">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal/10 text-tealdark">
                  <Icon name={item.icon} />
                </span>
                <h3 className="mt-4 font-bold text-navy">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section
        tone="mist"
        eyebrow="Questions fréquentes"
        title="Ce qu’on nous demande souvent"
        intro="Les réponses aux questions qui reviennent avant un premier échange."
      >
        <Faq />
      </Section>

      <CtaBand />
    </>
  );
}
