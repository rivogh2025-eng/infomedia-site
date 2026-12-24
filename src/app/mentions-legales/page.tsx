import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mentions légales et confidentialité",
  robots: { index: false },
  alternates: { canonical: "/mentions-legales" },
};

const todo = "[À compléter]";

export default function Legal() {
  return (
    <Section eyebrow="Informations légales">
      <div className="max-w-3xl">
        <h1 className="font-display text-3xl font-semibold text-navy md:text-4xl">Mentions légales</h1>
        <div className="mt-6 space-y-4 text-slate-700">
          <p>
            <strong>Éditeur :</strong> INFO-MEDIA iTech — nom légal et statut : {todo}
          </p>
          <p>
            <strong>Adresse :</strong> {site.address}
          </p>
          <p>
            <strong>NIF :</strong> {todo} · <strong>STAT :</strong> {todo}
          </p>
          <p>
            <strong>Contact :</strong> {site.email} · {site.phone.display}
          </p>
          <p>
            <strong>Responsable de publication :</strong> {todo}
          </p>
          <p>
            <strong>Hébergeur :</strong> Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723,
            États-Unis.
          </p>
        </div>

        <h2 className="mt-10 font-display text-2xl font-semibold text-navy md:text-3xl">
          Confidentialité
        </h2>
        <div className="mt-4 space-y-4 text-slate-700">
          <p>
            Le formulaire de contact collecte : nom, entreprise, téléphone, e-mail (facultatif),
            type de besoin, nombre approximatif de postes et description. Ces données servent
            uniquement à répondre à votre demande et à établir un devis. Elles sont transmises par
            e-mail à INFO-MEDIA iTech via un service d’envoi (Resend) et ne sont ni vendues ni
            utilisées pour de la publicité.
          </p>
          <p>
            Pour consulter, corriger ou faire supprimer vos données, écrivez à {site.email}.
          </p>
        </div>

        <p className="mt-6 rounded-2xl bg-mist p-4 text-sm leading-relaxed text-slate-600">
          Ce texte est une base à faire valider et compléter avant la mise en ligne définitive.
          Pour toute question, vous pouvez aussi{" "}
          <Link href="/contact" className="font-semibold text-navy underline underline-offset-2">
            nous contacter
          </Link>
          .
        </p>
      </div>
    </Section>
  );
}
