import type { Metadata } from "next";
import { Section } from "@/components/ui";
import { site } from "@/lib/site";
export const metadata: Metadata = { title: "Mentions légales et confidentialité", robots: { index: false }, alternates: { canonical: "/mentions-legales" } };
const todo = "[À compléter]";
export default function Legal() {
  return (
    <Section><div className="max-w-3xl space-y-4">
      <h1 className="text-3xl font-bold text-navy">Mentions légales</h1>
      <p><strong>Éditeur :</strong> INFO-MEDIA iTech — nom légal et statut : {todo}</p>
      <p><strong>Adresse :</strong> {site.address}</p>
      <p><strong>NIF :</strong> {todo} · <strong>STAT :</strong> {todo}</p>
      <p><strong>Contact :</strong> {site.email} · {site.phone.display}</p>
      <p><strong>Responsable de publication :</strong> {todo}</p>
      <p><strong>Hébergeur :</strong> Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.</p>
      <h2 className="pt-4 text-2xl font-bold text-navy">Confidentialité</h2>
      <p>Le formulaire de contact collecte : nom, entreprise, téléphone, e-mail (facultatif), type de besoin, nombre approximatif de postes et description. Ces données servent uniquement à répondre à votre demande et à établir un devis. Elles sont transmises par e-mail à INFO-MEDIA iTech via un service d’envoi (Resend) et ne sont ni vendues ni utilisées pour de la publicité.</p>
      <p>Pour consulter, corriger ou faire supprimer vos données, écrivez à {site.email}.</p>
      <p className="text-sm text-slate-600">Ce texte est une base à faire valider et compléter avant la mise en ligne définitive.</p>
    </div></Section>
  );
}
