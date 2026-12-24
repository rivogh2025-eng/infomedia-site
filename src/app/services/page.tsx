import type { Metadata } from "next";
import { CtaBand, Offers, PageHero, Section } from "@/components/ui";
import { Icon } from "@/components/Icon";
import Reveal from "@/components/Reveal";
import { secondary } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services informatiques",
  description:
    "Intervention ponctuelle, maintenance mensuelle ou gestion informatique externalisée : choisissez le format adapté à votre entreprise.",
  alternates: { canonical: "/services" },
};

export default function Services() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Nos services informatiques"
        text="Trois formats de collaboration, du dépannage ponctuel au suivi complet de votre parc. Le contenu exact est défini avec vous, dans un devis."
      />
      <Section
        eyebrow="Choisir votre format"
        title="Un format adapté à votre situation"
        intro="Le bon format dépend de la fréquence des incidents, de la taille de l’équipe et du niveau d’assistance souhaité."
      >
        <Offers />
      </Section>
      <Section
        tone="mist"
        eyebrow="Services complémentaires"
        title="Ils viennent en appui de votre informatique"
        intro="Sans la remplacer : bureautique, sites web, communication visuelle et formation."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {secondary.map((item, index) => (
            <Reveal key={item.title} delay={index * 70} className="h-full">
              <div className="flex h-full gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-teal/10 text-tealdark">
                  <Icon name={item.icon} />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-navy">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
