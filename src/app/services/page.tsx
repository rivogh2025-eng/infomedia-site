import type { Metadata } from "next";
import { PageHero, Section, Offers, CtaBand } from "@/components/ui";
import { secondary } from "@/lib/site";
export const metadata: Metadata = { title: "Services informatiques", description: "Intervention ponctuelle, maintenance mensuelle ou gestion informatique externalisée : choisissez le format adapté à votre entreprise.", alternates: { canonical: "/services" } };

export default function Services() {
  return (<>
    <PageHero title="Nos services informatiques" text="Trois formats de collaboration, du dépannage ponctuel au suivi complet de votre parc. Le contenu exact est défini avec vous, dans un devis." />
    <Section title="Choisir votre format"><Offers /></Section>
    <Section title="Services complémentaires" intro="Ils viennent en appui de votre informatique, sans la remplacer." tint>
      <div className="grid gap-5 sm:grid-cols-2">{secondary.map(([t, d]) => <div key={t} className="rounded-xl bg-white p-6"><h3 className="text-lg font-bold text-navy">{t}</h3><p className="mt-1 text-slate-700">{d}</p></div>)}</div>
    </Section>
    <CtaBand />
  </>);
}
