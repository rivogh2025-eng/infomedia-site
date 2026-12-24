import type { Metadata } from "next";
import Link from "next/link";
import CopyButton from "@/components/CopyButton";
import { Section } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mentions légales et confidentialité",
  robots: { index: false },
  alternates: { canonical: "/mentions-legales" },
};

const identifiers = [
  ["NIF", site.legal.nif],
  ["STAT", site.legal.stat],
  ["RCS", site.legal.rcs],
] as const;

const rows: (readonly [string, string])[] = [
  ["Éditeur", site.name],
  ["Adresse", site.address],
  ["Téléphone", site.phone.display],
  ["E-mail", site.email],
  ...identifiers,
  ["Responsable de la publication", site.legal.publicationManager],
  ["Hébergeur", "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis"],
];

const identifiersText = identifiers.map(([label, value]) => `${label} : ${value}`).join("\n");

export default function Legal() {
  return (
    <Section eyebrow="Informations légales">
      <div className="max-w-3xl">
        <h1 className="font-display text-3xl font-semibold text-navy md:text-4xl">
          Mentions légales
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Identification de l’éditeur du site et informations relatives à la protection de vos
          données.
        </p>

        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <p className="border-b border-slate-100 bg-mist/60 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-tealdark md:px-6">
            Éditeur du site
          </p>
          <dl className="divide-y divide-slate-100">
            {rows.map(([label, value]) => {
              const isId = identifiers.some(([idLabel]) => idLabel === label);
              return (
                <div
                  key={label}
                  className="grid gap-1 px-5 py-3.5 sm:grid-cols-[minmax(0,230px)_1fr] sm:gap-4 md:px-6"
                >
                  <dt className="text-sm font-semibold text-navy">{label}</dt>
                  <dd className="break-words text-sm text-slate-700">
                    {label === "Téléphone" ? (
                      <a className="hover:text-navy" href={site.phone.href}>
                        {value}
                      </a>
                    ) : label === "E-mail" ? (
                      <a className="break-all hover:text-navy" href={`mailto:${site.email}`}>
                        {value}
                      </a>
                    ) : isId ? (
                      <span className="font-semibold tracking-wide text-navy">{value}</span>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
          <div
            data-no-print
            className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-paper/60 px-5 py-3.5 md:px-6"
          >
            <p className="text-xs leading-relaxed text-slate-500">
              Ces identifiants peuvent être communiqués pour l’établissement d’un contrat ou
              d’une facture.
            </p>
            <CopyButton
              value={identifiersText}
              label="Copier les identifiants"
              toast="Identifiants copiés"
            />
          </div>
        </div>

        <h2 className="mt-10 font-display text-2xl font-semibold text-navy md:text-3xl">
          Confidentialité
        </h2>
        <div className="mt-4 space-y-4 text-slate-700">
          <p>
            Le formulaire de contact collecte : nom, entreprise, téléphone, e-mail (facultatif),
            type de besoin, nombre approximatif de postes et description. Ces données servent
            uniquement à répondre à votre demande et à établir un devis. Elles sont transmises à
            INFO-MEDIA iTech par e-mail (Resend), enregistrées dans un tableau de suivi Google
            Sheets et notifiées sur WhatsApp (CallMeBot ou WhatsApp Cloud API). Elles ne sont ni
            vendues ni utilisées pour de la publicité.
          </p>
          <p>
            Ces prestataires techniques peuvent héberger ou traiter les données en dehors de
            Madagascar. Pour consulter, corriger ou faire supprimer vos données, écrivez à{" "}
            {site.email}.
          </p>
        </div>

        <p className="mt-6 rounded-2xl bg-mist p-4 text-sm leading-relaxed text-slate-600">
          Pour toute question sur ces informations, vous pouvez aussi{" "}
          <Link href="/contact" className="font-semibold text-navy underline underline-offset-2">
            nous contacter
          </Link>
          .
        </p>
      </div>
    </Section>
  );
}
