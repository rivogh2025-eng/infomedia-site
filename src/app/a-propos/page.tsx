import type { Metadata } from "next";
import { Btn } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { CtaBand, PageHero, Section, Steps } from "@/components/ui";
import { site, trust, wa } from "@/lib/site";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "INFO-MEDIA iTech, prestataire informatique basé à Vontovorona, Antananarivo : notre approche et nos engagements.",
  alternates: { canonical: "/a-propos" },
};

export default function About() {
  return (
    <>
      <PageHero
        eyebrow="À propos"
        title="À propos d’INFO-MEDIA iTech"
        text="Un prestataire informatique de proximité, basé à Antananarivo et intervenant en Analamanga."
      />

      <Section
        eyebrow="Qui sommes-nous ?"
        title="Une informatique de proximité, sans jargon inutile"
      >
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <div className="space-y-4 text-base leading-relaxed text-slate-700 md:text-lg">
            <p>
              INFO-MEDIA iTech est un prestataire de services informatiques, numériques et
              multimédias basé à {site.address}. Notre activité prioritaire est l’informatique :
              installation, dépannage, maintenance et assistance.
            </p>
            <p>
              Nous accompagnons les TPE, PME et commerces, et proposons aussi, sur demande, des
              prestations de formation, de consulting et d’accompagnement professionnel.
            </p>
          </div>
          <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-tealdark">
              En bref
            </p>
            <ul className="mt-4 space-y-4 text-sm">
              <li className="flex gap-3">
                <Icon name="pin" className="mt-0.5 h-5 w-5 shrink-0 text-tealdark" />
                <span>
                  <span className="block font-semibold text-navy">Adresse</span>
                  <span className="text-slate-600">{site.address}</span>
                </span>
              </li>
              <li className="flex gap-3">
                <Icon name="network" className="mt-0.5 h-5 w-5 shrink-0 text-tealdark" />
                <span>
                  <span className="block font-semibold text-navy">Zone</span>
                  <span className="text-slate-600">Antananarivo et région Analamanga</span>
                </span>
              </li>
              <li className="flex gap-3">
                <Icon name="headset" className="mt-0.5 h-5 w-5 shrink-0 text-tealdark" />
                <span>
                  <span className="block font-semibold text-navy">Activité principale</span>
                  <span className="text-slate-600">
                    Installation, dépannage, maintenance et assistance informatique
                  </span>
                </span>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              <Btn href="/contact" size="sm">
                Demander un devis
              </Btn>
              <Btn href={wa()} variant="ghost" size="sm">
                WhatsApp
              </Btn>
            </div>
          </aside>
        </div>
      </Section>

      <Section
        tone="mist"
        eyebrow="Notre approche"
        title="Chaque besoin est particulier"
        intro="Nous partons de votre situation réelle, pas d’une solution toute faite."
      >
        <Steps />
      </Section>

      <Section
        eyebrow="Nos engagements"
        title="Ce que vous pouvez vérifier"
        intro="Des engagements simples, qui se traduisent dans le devis et dans la façon de travailler."
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trust.map((item) => (
            <li key={item} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-teal/10 text-tealdark">
                <Icon name="check" className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{item}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        tone="mist"
        eyebrow="Zone d’intervention"
        title="Antananarivo et la région Analamanga"
      >
        <div className="max-w-3xl">
          <p className="text-base leading-relaxed text-slate-700 md:text-lg">{site.zone}.</p>
          <p className="mt-4 text-base leading-relaxed text-slate-700">
            Indiquez votre adresse dans votre demande : nous vous confirmons si nous pouvons
            intervenir, et dans quelles conditions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Btn href="/contact">Demander un devis</Btn>
            <Btn href={wa()} variant="ghost">
              WhatsApp
            </Btn>
          </div>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
