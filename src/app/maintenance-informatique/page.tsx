import type { Metadata } from "next";
import { Btn } from "@/components/Button";
import { Checklist, CtaBand, PageHero, Section, Steps } from "@/components/ui";
import { wa } from "@/lib/site";

export const metadata: Metadata = {
  title: "Maintenance informatique mensuelle",
  description:
    "Contrôles préventifs, assistance, suivi des incidents et compte rendu : une maintenance informatique dont le périmètre est défini par écrit avec vous.",
  alternates: { canonical: "/maintenance-informatique" },
};

const coverage = [
  "Maintenance préventive et corrective des équipements",
  "Diagnostic et résolution des problèmes matériels et logiciels",
  "Installation et configuration des logiciels et systèmes d’exploitation",
  "Assistance technique aux utilisateurs",
  "Vérification des imprimantes et périphériques",
  "Suivi du réseau informatique local",
  "Vérification et accompagnement des sauvegardes de données",
  "Conseils et recommandations d’amélioration",
  "Compte rendu des interventions",
];

export default function Maintenance() {
  return (
    <>
      <PageHero
        eyebrow="Maintenance"
        title="Maintenance informatique mensuelle"
        text="Un suivi régulier de vos postes, imprimantes et réseau local pour limiter les interruptions de travail."
      >
        <Btn href="/contact" variant="light">
          Demander un diagnostic
        </Btn>
        <Btn href={wa()} variant="outline">
          WhatsApp
        </Btn>
      </PageHero>

      <Section
        eyebrow="Couverture"
        title="Ce que la maintenance peut couvrir"
        intro="Le contenu réel dépend de votre contrat : seules les prestations convenues par écrit sont incluses."
      >
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="grid gap-x-10 gap-y-2 md:grid-cols-2">
            <Checklist items={coverage.slice(0, 5)} />
            <Checklist items={coverage.slice(5)} />
          </div>
        </div>
      </Section>

      <Section
        tone="mist"
        eyebrow="Périmètre"
        title="Un contrat clair : périmètre et limites"
        intro="Chaque contrat mensuel est construit avec vous. Voici ce que nous définissons ensemble avant de commencer."
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal/10 text-lg font-bold text-tealdark">
              1
            </span>
            <h3 className="mt-4 text-lg font-bold text-navy">Ce qui est défini</h3>
            <div className="mt-4">
              <Checklist
                items={[
                  "Les postes et sites couverts",
                  "La fréquence des contrôles",
                  "L’assistance incluse et ses limites",
                  "Les horaires et canaux de contact",
                  "Les délais de prise en charge, sans promesse de résolution immédiate",
                  "La durée du contrat et le préavis de résiliation",
                ]}
              />
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sand text-lg font-bold text-navy">
              2
            </span>
            <h3 className="mt-4 text-lg font-bold text-navy">Ce qui peut être facturé en plus</h3>
            <div className="mt-4">
              <Checklist
                items={[
                  "Pièces, consommables et licences",
                  "Déplacements et interventions urgentes, selon conditions",
                  "Toute prestation hors contrat, après devis complémentaire validé par vous",
                  "Les serveurs, qui font l’objet d’une étude spécifique",
                ]}
              />
            </div>
          </div>
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-slate-600 md:text-base">
          Le tarif dépend notamment du nombre de postes, de la fréquence et du niveau de service. Il
          vous est communiqué dans le devis ; aucun prix n’est affiché sur ce site.
        </p>
      </Section>

      <Section
        eyebrow="Démarrage"
        title="Comment démarrer"
        intro="Un échange, un devis, puis une intervention dont le périmètre est connu de tous."
      >
        <Steps />
        <div className="mt-8">
          <Btn href="/contact">Demander un diagnostic</Btn>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
