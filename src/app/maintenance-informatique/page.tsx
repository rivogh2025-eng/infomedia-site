import type { Metadata } from "next";
import { PageHero, Section, Checklist, Steps, CtaBand, Btn } from "@/components/ui";
export const metadata: Metadata = { title: "Maintenance informatique mensuelle", description: "Contrôles préventifs, assistance, suivi des incidents et compte rendu : une maintenance informatique dont le périmètre est défini par écrit avec vous.", alternates: { canonical: "/maintenance-informatique" } };

export default function Maintenance() {
  return (<>
    <PageHero title="Maintenance informatique mensuelle" text="Un suivi régulier de vos postes, imprimantes et réseau local pour limiter les interruptions de travail." />
    <Section title="Ce que la maintenance peut couvrir">
      <div className="max-w-3xl"><Checklist items={["Maintenance préventive et corrective des équipements", "Diagnostic et résolution des problèmes matériels et logiciels", "Installation et configuration des logiciels et systèmes d’exploitation", "Assistance technique aux utilisateurs", "Vérification des imprimantes et périphériques", "Suivi du réseau informatique local", "Vérification et accompagnement des sauvegardes de données", "Conseils et recommandations d’amélioration", "Compte rendu des interventions"]} /></div>
      <p className="mt-6 max-w-3xl text-slate-700">Le contenu réel dépend de votre contrat : seules les prestations convenues par écrit sont incluses.</p>
    </Section>
    <Section title="Un contrat clair : périmètre et limites" intro="Chaque contrat mensuel est construit avec vous. Voici ce que nous définissons ensemble avant de commencer." tint>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-6"><h3 className="font-bold text-navy">Ce qui est défini</h3><div className="mt-3"><Checklist items={["Les postes et sites couverts", "La fréquence des contrôles", "L’assistance incluse et ses limites", "Les horaires et canaux de contact", "Les délais de prise en charge, sans promesse de résolution immédiate", "La durée du contrat et le préavis de résiliation"]} /></div></div>
        <div className="rounded-2xl bg-white p-6"><h3 className="font-bold text-navy">Ce qui peut être facturé en plus</h3><div className="mt-3"><Checklist items={["Pièces, consommables et licences", "Déplacements et interventions urgentes, selon conditions", "Toute prestation hors contrat, après devis complémentaire validé par vous", "Les serveurs, qui font l’objet d’une étude spécifique"]} /></div></div>
      </div>
      <p className="mt-6 max-w-3xl text-slate-700">Le tarif dépend notamment du nombre de postes, de la fréquence et du niveau de service. Il vous est communiqué dans le devis ; aucun prix n’est affiché sur ce site.</p>
    </Section>
    <Section title="Comment démarrer"><Steps /><div className="mt-8"><Btn href="/contact">Demander un diagnostic</Btn></div></Section>
    <CtaBand />
  </>);
}
