export const site = {
  name: "INFO-MEDIA iTech",
  promise: "Votre informatique fonctionne. Votre entreprise avance.",
  phone: { display: "034 92 85 918", href: "tel:+261349285918" },
  whatsapp: { display: "033 94 84 160", number: "261339484160" },
  email: "infomediacfp@gmail.com",
  address: "Lot AKT ID 57 BIS, Vontovorona, Antananarivo",
  zone:
    "Antananarivo et région Analamanga (couverture précise à confirmer selon votre site et votre besoin)",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://infomedia-site.vercel.app",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "",
  legal: {
    nif: "002946",
    stat: "85492/13/2017/0/00627",
    rcs: "2020/A/0046",
    // Remplacer par le nom du responsable de la publication si vous souhaitez le préciser.
    publicationManager: "Le représentant légal d’INFO-MEDIA iTech",
  },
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

export const needs = [
  "Dépannage / intervention",
  "Installation ou configuration",
  "Imprimante / réseau",
  "Sauvegarde / données",
  "Maintenance mensuelle",
  "Gestion informatique externalisée",
  "Autre service (site web, bureautique, formation…)",
] as const;
export type Need = (typeof needs)[number];

export const pcs = ["1 à 5", "6 à 15", "16 à 30", "Plus de 30", "Je ne sais pas"] as const;
export type Pcs = (typeof pcs)[number];

export type Offer = {
  icon: string;
  title: string;
  text: string;
  bestFor: string;
  items: string[];
  note: string;
  need: Need;
};

export const offers: Offer[] = [
  {
    icon: "wrench",
    title: "Intervention ponctuelle",
    text: "Un problème précis, une réponse précise.",
    bestFor: "Un incident à régler une fois, sans engagement de suivi.",
    items: [
      "Diagnostic",
      "Installation et configuration",
      "Dépannage",
      "Imprimantes et périphériques",
      "Réseau local",
      "Sauvegarde et transfert de données",
    ],
    note: "Facturée par intervention ou sur devis.",
    need: "Dépannage / intervention",
  },
  {
    icon: "monitor",
    title: "Maintenance mensuelle",
    text: "Un suivi régulier pour limiter les interruptions.",
    bestFor: "Vous voulez prévenir les pannes plutôt que les subir.",
    items: ["Contrôles préventifs", "Assistance selon le forfait convenu", "Suivi des incidents", "Compte rendu"],
    note: "Périmètre, limites et devis définis avec vous.",
    need: "Maintenance mensuelle",
  },
  {
    icon: "headset",
    title: "Gestion informatique externalisée",
    text: "Un appui continu, sans recruter un technicien.",
    bestFor: "Vous n’avez pas de support informatique en interne.",
    items: ["Suivi du parc informatique", "Assistance des collaborateurs", "Maintenance", "Conseils et reporting"],
    note: "Sur devis, avec un contrat personnalisé.",
    need: "Gestion informatique externalisée",
  },
];

export type Problem = {
  icon: string;
  title: string;
  text: string;
  need: Need;
};

export const problems: Problem[] = [
  {
    icon: "alert",
    title: "Pannes à répétition",
    text: "Les mêmes incidents reviennent et ralentissent l’équipe.",
    need: "Dépannage / intervention",
  },
  {
    icon: "printer",
    title: "Imprimante ou réseau capricieux",
    text: "Partage de fichiers, imprimantes ou postes qui ne communiquent plus.",
    need: "Imprimante / réseau",
  },
  {
    icon: "users",
    title: "Pas de support en interne",
    text: "Personne à appeler quand un poste ou un logiciel bloque.",
    need: "Gestion informatique externalisée",
  },
  {
    icon: "shield",
    title: "Besoin d’un suivi régulier",
    text: "Vous voulez prévenir les pannes plutôt que les subir.",
    need: "Maintenance mensuelle",
  },
];

export const scope = [
  { icon: "monitor", title: "Ordinateurs et logiciels", text: "Installation, configuration, systèmes Windows, logiciels." },
  { icon: "printer", title: "Imprimantes et périphériques", text: "Installation, configuration et dépannage." },
  { icon: "network", title: "Réseau local", text: "Mise en place, partage de fichiers et ressources." },
  { icon: "backup", title: "Données", text: "Sauvegarde, transfert et récupération de données." },
  { icon: "headset", title: "Assistance", text: "Aide aux utilisateurs et conseils sur vos équipements." },
];

export const steps = [
  {
    title: "Échange et diagnostic",
    text: "Vous nous expliquez votre situation. Nous clarifions le besoin et vérifions ensemble si nous pouvons vous accompagner.",
  },
  {
    title: "Proposition et devis",
    text: "Nous définissons le périmètre, les livrables, le délai et le tarif dans un devis, avant le démarrage.",
  },
  {
    title: "Intervention et suivi",
    text: "Nous réalisons la prestation, vous présentons le résultat et convenons des suites utiles.",
  },
];

export const secondary = [
  {
    icon: "monitor",
    title: "Outils numériques et bureautique",
    text: "Documents Word et PowerPoint, tableaux Excel, numérisation et archivage.",
  },
  {
    icon: "globe",
    title: "Création de sites web",
    text: "Création ou amélioration de sites et de pages professionnelles.",
  },
  {
    icon: "spark",
    title: "Communication visuelle",
    text: "Logos, affiches, flyers, visuels pour réseaux sociaux, retouche photo, montage vidéo.",
  },
  {
    icon: "graduation",
    title: "Formation",
    text: "Bureautique, prise en main des outils numériques, initiation à la maintenance informatique.",
  },
];

export const trust = [
  "Coordonnées vérifiables : téléphone, WhatsApp, e-mail et adresse à Vontovorona.",
  "Un périmètre et un devis clarifiés avant le démarrage.",
  "Des livrables et délais convenus avec vous.",
  "Une communication simple pendant la prestation.",
  "La confidentialité des informations qui nous sont confiées.",
  "Des solutions proportionnées à vos besoins et à vos moyens.",
];

export const faq: [string, string][] = [
  [
    "Quelles zones couvrez-vous ?",
    "Nous intervenons à Antananarivo et dans la région Analamanga. La couverture précise dépend de votre site et de votre besoin : indiquez votre adresse dans la demande et nous confirmons.",
  ],
  [
    "Quels sont vos tarifs ?",
    "Les tarifs ne sont pas affichés : ils dépendent du besoin, du nombre de postes et du périmètre. Vous recevez un devis clair avant le démarrage.",
  ],
  [
    "Quels sont vos délais d’intervention ?",
    "Ils dépendent de la nature de la demande et de notre planning. Nous vous indiquons un délai réaliste lors de l’échange, sans promettre une résolution immédiate.",
  ],
  [
    "Comment fonctionne un contrat mensuel ?",
    "Il repose sur un périmètre écrit : postes et sites couverts, contrôles prévus, assistance incluse, limites et conditions. Tout ce qui sort de ce cadre fait l’objet d’un devis complémentaire.",
  ],
  [
    "Les pièces, licences et déplacements sont-ils inclus ?",
    "Cela est précisé dans le devis ou le contrat. Les pièces, consommables, licences, déplacements ou interventions urgentes peuvent être facturés en supplément.",
  ],
  [
    "Et en cas d’urgence ?",
    "Appelez-nous ou écrivez-nous sur WhatsApp. Nous évaluons la situation et vous indiquons ce qui est possible, ainsi que les conditions.",
  ],
];
