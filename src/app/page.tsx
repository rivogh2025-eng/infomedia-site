import { Btn, Section, Offers, Scope, Steps, Faq, CtaBand, Icon } from "@/components/ui";
import { problems, secondary, site, wa } from "@/lib/site";

export default function Home() {
  return (<>
    <div className="bg-navy text-white"><div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
      <p className="text-sm font-semibold uppercase tracking-wider text-teal">Informatique et maintenance · TPE, PME, commerces</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">{site.promise}</h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-200">INFO-MEDIA iTech installe, configure, dépanne et entretient les équipements informatiques de votre entreprise, à Antananarivo et en Analamanga.</p>
      <div className="mt-8 flex flex-wrap gap-3"><Btn href="/contact" variant="light">Demander un devis</Btn><Btn href="/services" variant="outline">Découvrir nos services</Btn></div>
      <p className="mt-6 text-sm text-slate-300">Ou contactez-nous directement : <a className="underline" href={site.phone.href}>{site.phone.display}</a> · <a className="underline" href={wa()} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
    </div></div>

    <Section title="Ces situations vous parlent ?">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{problems.map(([t, d]) => <div key={t} className="rounded-xl border border-slate-200 p-5"><h3 className="font-bold text-navy">{t}</h3><p className="mt-1 text-sm text-slate-700">{d}</p></div>)}</div>
    </Section>

    <Section title="Trois façons de travailler ensemble" intro="Un besoin ponctuel ou un suivi régulier : le contenu exact est défini avec vous, dans un devis." tint><Offers /></Section>
    <Section title="Ce que nous prenons en charge"><Scope /></Section>
    <Section title="Comment ça se passe" tint><Steps /></Section>

    <Section title="Zone d’intervention">
      <div className="flex gap-3"><span className="text-teal"><Icon name="network" /></span><p className="max-w-2xl">{site.zone}. Indiquez votre adresse dans votre demande : nous vous confirmons si nous pouvons intervenir, et dans quelles conditions.</p></div>
    </Section>

    <Section title="Ce que vous pouvez vérifier" tint>
      <ul className="grid gap-4 md:grid-cols-2">{["Coordonnées vérifiables : téléphone, WhatsApp, e-mail et adresse à Vontovorona.", "Un périmètre et un devis clarifiés avant le démarrage.", "Des livrables et délais convenus avec vous.", "Une communication simple pendant la prestation."].map((t) => <li key={t} className="flex gap-2 rounded-xl bg-white p-4"><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-teal" />{t}</li>)}</ul>
    </Section>

    <Section title="Services complémentaires" intro="En plus de l’informatique, nous pouvons vous accompagner sur d’autres besoins numériques.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{secondary.map(([t, d]) => <div key={t} className="rounded-xl border border-slate-200 p-5"><h3 className="font-semibold text-navy">{t}</h3><p className="mt-1 text-sm text-slate-700">{d}</p></div>)}</div>
    </Section>

    <Section title="Questions fréquentes" tint><Faq /></Section>
    <CtaBand />
  </>);
}
