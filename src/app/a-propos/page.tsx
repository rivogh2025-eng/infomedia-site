import type { Metadata } from "next";
import { PageHero, Section, Steps, CtaBand, Checklist } from "@/components/ui";
import { site } from "@/lib/site";
export const metadata: Metadata = { title: "À propos", description: "INFO-MEDIA iTech, prestataire informatique basé à Vontovorona, Antananarivo : notre approche et nos engagements.", alternates: { canonical: "/a-propos" } };

export default function About() {
  return (<>
    <PageHero title="À propos d’INFO-MEDIA iTech" text="Un prestataire informatique de proximité, basé à Antananarivo et intervenant en Analamanga." />
    <Section title="Qui sommes-nous ?">
      <div className="max-w-3xl space-y-4 text-lg">
        <p>INFO-MEDIA iTech est un prestataire de services informatiques, numériques et multimédias basé à {site.address}. Notre activité prioritaire est l’informatique : installation, dépannage, maintenance et assistance.</p>
        <p>Nous accompagnons les TPE, PME et commerces, et proposons aussi, sur demande, des prestations de formation, de consulting et d’accompagnement professionnel.</p>
      </div>
    </Section>
    <Section title="Notre approche" intro="Chaque besoin est particulier : nous partons de votre situation réelle, pas d’une solution toute faite." tint><Steps /></Section>
    <Section title="Nos engagements"><div className="max-w-3xl"><Checklist items={["Un périmètre et un devis clarifiés avant le démarrage", "Des livrables et délais convenus avec vous", "Une communication simple pendant la prestation", "Des solutions proportionnées à vos besoins et à vos moyens", "La confidentialité des informations qui nous sont confiées"]} /></div></Section>
    <Section title="Zone d’intervention" tint><p className="max-w-3xl">{site.zone}.</p></Section>
    <CtaBand />
  </>);
}
