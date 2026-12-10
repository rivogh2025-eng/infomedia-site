export const site = {
  name: "INFO-MEDIA iTech",
  promise: "Votre informatique fonctionne. Votre entreprise avance.",
  phone: { display: "034 92 85 918", href: "tel:+261349285918" },
  whatsapp: { display: "033 94 84 160", number: "261339484160" },
  email: "infomediacfp@gmail.com",
  address: "Lot AKT ID 57 BIS, Vontovorona, Antananarivo",
  zone: "Antananarivo et région Analamanga (couverture précise à confirmer selon votre site et votre besoin)",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://infomedia-itech.vercel.app",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "",
};
export const wa = (text = "Bonjour, je souhaite un devis informatique.") =>
  `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(text)}`;

export const nav = [
  { href: "/", label: "Accueil" },
  { href: "/services", label: "Services" },
  { href: "/maintenance-informatique", label: "Maintenance" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export const offers = [
  { icon: "wrench", title: "Intervention ponctuelle", text: "Un problème précis, une réponse précise.", items: ["Diagnostic", "Installation et configuration", "Dépannage", "Imprimantes et périphériques", "Réseau local", "Sauvegarde et transfert de données"], note: "Facturée par intervention ou sur devis." },
  { icon: "monitor", title: "Maintenance mensuelle", text: "Un suivi régulier pour limiter les interruptions.", items: ["Contrôles préventifs", "Assistance selon le forfait convenu", "Suivi des incidents", "Compte rendu"], note: "Périmètre, limites et devis définis avec vous." },
  { icon: "headset", title: "Gestion informatique externalisée", text: "Un appui continu, sans recruter un technicien.", items: ["Suivi du parc informatique", "Assistance des collaborateurs", "Maintenance", "Conseils et reporting"], note: "Sur devis, avec un contrat personnalisé." },
];
export const problems = [
  ["Pannes à répétition", "Les mêmes incidents reviennent et ralentissent l’équipe."],
  ["Imprimante ou réseau capricieux", "Partage de fichiers, imprimantes ou postes qui ne communiquent plus."],
  ["Pas de support en interne", "Personne à appeler quand un poste ou un logiciel bloque."],
  ["Besoin d’un suivi régulier", "Vous voulez prévenir les pannes plutôt que les subir."],
];
export const scope = [
  { icon: "monitor", title: "Ordinateurs et logiciels", text: "Installation, configuration, systèmes Windows, logiciels." },
  { icon: "printer", title: "Imprimantes et périphériques", text: "Installation, configuration et dépannage." },
  { icon: "network", title: "Réseau local", text: "Mise en place, partage de fichiers et ressources." },
  { icon: "backup", title: "Données", text: "Sauvegarde, transfert et récupération de données." },
  { icon: "headset", title: "Assistance", text: "Aide aux utilisateurs et conseils sur vos équipements." },
];
export const steps = [
  ["Échange et diagnostic", "Vous nous expliquez votre situation. Nous clarifions le besoin et vérifions ensemble si nous pouvons vous accompagner."],
  ["Proposition et devis", "Nous définissons le périmètre, les livrables, le délai et le tarif dans un devis, avant le démarrage."],
  ["Intervention et suivi", "Nous réalisons la prestation, vous présentons le résultat et convenons des suites utiles."],
];
export const secondary = [
  ["Outils numériques et bureautique", "Documents Word et PowerPoint, tableaux Excel, numérisation et archivage."],
  ["Création de sites web", "Création ou amélioration de sites et de pages professionnelles."],
  ["Communication visuelle", "Logos, affiches, flyers, visuels pour réseaux sociaux, retouche photo, montage vidéo."],
  ["Formation", "Bureautique, prise en main des outils numériques, initiation à la maintenance informatique."],
];
export const faq = [
  ["Quelles zones couvrez-vous ?", "Nous intervenons à Antananarivo et dans la région Analamanga. La couverture précise dépend de votre site et de votre besoin : indiquez votre adresse dans la demande et nous confirmons."],
  ["Quels sont vos tarifs ?", "Les tarifs ne sont pas affichés : ils dépendent du besoin, du nombre de postes et du périmètre. Vous recevez un devis clair avant le démarrage."],
  ["Quels sont vos délais d’intervention ?", "Ils dépendent de la nature de la demande et de notre planning. Nous vous indiquons un délai réaliste lors de l’échange, sans promettre une résolution immédiate."],
  ["Comment fonctionne un contrat mensuel ?", "Il repose sur un périmètre écrit : postes et sites couverts, contrôles prévus, assistance incluse, limites et conditions. Tout ce qui sort de ce cadre fait l’objet d’un devis complémentaire."],
  ["Les pièces, licences et déplacements sont-ils inclus ?", "Cela est précisé dans le devis ou le contrat. Les pièces, consommables, licences, déplacements ou interventions urgentes peuvent être facturés en supplément."],
  ["Et en cas d’urgence ?", "Appelez-nous ou écrivez-nous sur WhatsApp. Nous évaluons la situation et vous indiquons ce qui est possible, ainsi que les conditions."],
];
export const needs = ["Dépannage / intervention", "Installation ou configuration", "Imprimante / réseau", "Sauvegarde / données", "Maintenance mensuelle", "Gestion informatique externalisée", "Autre service (site web, bureautique, formation…)"] as const;
export const pcs = ["1 à 5", "6 à 15", "16 à 30", "Plus de 30", "Je ne sais pas"] as const;
