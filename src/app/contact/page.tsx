import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { PageHero, Section, Btn } from "@/components/ui";
import { site, wa } from "@/lib/site";
export const metadata: Metadata = { title: "Contact et demande de devis", description: "Décrivez votre besoin informatique : INFO-MEDIA iTech vous répond par téléphone, WhatsApp ou e-mail.", alternates: { canonical: "/contact" } };

export default function Contact() {
  return (<>
    <PageHero title="Contact et demande de devis" text="Expliquez-nous ce qui vous fait perdre du temps. Nous clarifions votre besoin, puis nous vous envoyons un devis." />
    <Section>
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <ContactForm />
        <aside className="space-y-4">
          <h2 className="text-xl font-bold text-navy">Nous joindre directement</h2>
          <div className="flex flex-wrap gap-3"><Btn href={site.phone.href} variant="ghost">Appeler {site.phone.display}</Btn><Btn href={wa()} variant="ghost">WhatsApp</Btn></div>
          <address className="space-y-1 not-italic text-slate-800"><p><a className="underline" href={`mailto:${site.email}`}>{site.email}</a></p><p>{site.address}</p></address>
          <p className="rounded-xl bg-mist p-4 text-sm text-slate-700"><strong>Zone d’intervention :</strong> {site.zone}. Précisez votre adresse dans votre demande.</p>
        </aside>
      </div>
    </Section>
  </>);
}
