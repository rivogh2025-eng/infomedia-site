import type { Metadata } from "next";
import { Btn } from "@/components/Button";
import CopyButton from "@/components/CopyButton";
import { Icon } from "@/components/Icon";
import TallyEmbed from "@/components/TallyEmbed";
import { PageHero, Section } from "@/components/ui";
import { site, wa } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact et demande de devis",
  description:
    "Décrivez votre besoin informatique : INFO-MEDIA iTech vous répond par téléphone, WhatsApp ou e-mail.",
  alternates: { canonical: "/contact" },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function Contact({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const pick = (key: string) =>
    typeof params[key] === "string" ? (params[key] as string) : undefined;
  const defaults = {
    need: pick("need"),
    pcs: pick("pcs"),
    message: pick("message"),
  };
  const prefilled = Boolean(defaults.need || defaults.pcs || defaults.message);

  // Formulaire Tally intégré (https://tally.so/r/Nq0N00) ; les paramètres sont transmis
  // aux champs cachés Tally « need », « pcs » et « message » s'ils sont configurés.
  const tallyParams = new URLSearchParams({
    alignLeft: "1",
    hideTitle: "1",
    transparentBackground: "1",
    dynamicHeight: "1",
  });
  if (defaults.need) tallyParams.set("need", defaults.need);
  if (defaults.pcs) tallyParams.set("pcs", defaults.pcs);
  if (defaults.message) tallyParams.set("message", defaults.message);
  const tallySrc = `https://tally.so/embed/Nq0N00?${tallyParams.toString()}`;

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Contact et demande de devis"
        text="Expliquez-nous ce qui vous fait perdre du temps. Nous clarifions votre besoin, puis nous vous envoyons un devis."
      >
        <Btn href={site.phone.href} variant="light">
          Appeler {site.phone.display}
        </Btn>
        <Btn href={wa()} variant="outline">
          WhatsApp
        </Btn>
      </PageHero>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div>
            {prefilled && (
              <div className="mb-5 rounded-2xl border border-teal/30 bg-teal/5 p-4 text-sm leading-relaxed text-slate-700">
                <p className="font-semibold text-navy">Votre demande est pré-remplie.</p>
                <p className="mt-1">
                  Elle reprend les réponses du diagnostic. Relisez et modifiez ce qui doit l’être
                  avant l’envoi.
                </p>
              </div>
            )}
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-sm sm:p-4">
              <TallyEmbed src={tallySrc} title="Demande de devis INFO-MEDIA" />
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-display text-2xl text-navy">Nous joindre directement</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <Btn href={site.phone.href} variant="ghost" size="sm">
                  <Icon name="phone" className="h-4 w-4" />
                  Appeler
                </Btn>
                <Btn href={wa()} variant="ghost" size="sm">
                  <Icon name="message" className="h-4 w-4" />
                  WhatsApp
                </Btn>
              </div>
              <address className="mt-5 space-y-3 text-sm not-italic text-slate-700">
                <p className="flex gap-2.5">
                  <Icon name="pin" className="mt-0.5 h-4 w-4 shrink-0 text-tealdark" />
                  {site.address}
                </p>
                <p className="flex gap-2.5">
                  <Icon name="phone" className="mt-0.5 h-4 w-4 shrink-0 text-tealdark" />
                  <a className="hover:text-navy" href={site.phone.href}>
                    {site.phone.display}
                  </a>
                </p>
                <p className="flex gap-2.5">
                  <Icon name="message" className="mt-0.5 h-4 w-4 shrink-0 text-tealdark" />
                  <a className="hover:text-navy" href={wa()} target="_blank" rel="noopener noreferrer">
                    {site.whatsapp.display}
                  </a>
                </p>
                <p className="flex gap-2.5">
                  <Icon name="mail" className="mt-0.5 h-4 w-4 shrink-0 text-tealdark" />
                  <a className="break-all hover:text-navy" href={`mailto:${site.email}`}>
                    {site.email}
                  </a>
                </p>
              </address>
              <div className="mt-4">
                <CopyButton value={site.phone.display} label="Copier le numéro" toast="Numéro copié" />
              </div>
            </div>

            <div className="rounded-3xl bg-mist p-6">
              <h2 className="text-base font-bold text-navy">Ce qui se passe ensuite</h2>
              <ol className="mt-3 space-y-3 text-sm text-slate-600">
                <li className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-white">
                    1
                  </span>
                  Nous relisons votre demande et clarifions le besoin si nécessaire.
                </li>
                <li className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-white">
                    2
                  </span>
                  Nous convenons d’un échange ou d’une visite selon la situation.
                </li>
                <li className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-white">
                    3
                  </span>
                  Vous recevez un devis avec le périmètre, le délai et le tarif.
                </li>
              </ol>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-navy">Vous hésitez à décrire votre besoin ?</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Le diagnostic express vous pose trois questions et prépare la demande pour vous.
              </p>
              <div className="mt-4">
                <Btn href="/#diagnostic" variant="ghost" size="sm">
                  Faire le diagnostic
                  <Icon name="arrow-right" className="h-4 w-4" />
                </Btn>
              </div>
            </div>

            <p className="rounded-2xl bg-mist p-4 text-sm leading-relaxed text-slate-600">
              <strong className="text-navy">Zone d’intervention :</strong> {site.zone}. Précisez
              votre adresse dans votre demande.
            </p>
          </aside>
        </div>
      </Section>
    </>
  );
}
