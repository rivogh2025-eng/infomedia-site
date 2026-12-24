"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { pcs, type Need, type Pcs } from "@/lib/site";
import { Icon } from "./Icon";

type ProblemKey = "panne" | "reseau" | "donnees" | "suivi" | "externalise" | "autre";
type TimingKey = "urgent" | "semaine" | "mois" | "planifie";

type ProblemOption = {
  key: ProblemKey;
  icon: string;
  label: string;
  hint: string;
  need: Need;
  offer: string;
  message: string;
  prepare: string[];
};

const problems: ProblemOption[] = [
  {
    key: "panne",
    icon: "monitor",
    label: "Un poste ou un logiciel bloque",
    hint: "Panne, lenteur, message d’erreur…",
    need: "Dépannage / intervention",
    offer: "Intervention ponctuelle",
    message: "J’ai un problème informatique à diagnostiquer : ",
    prepare: ["Le poste concerné et le message d’erreur", "Le nombre de postes touchés", "Ce qui a déjà été tenté, si besoin"],
  },
  {
    key: "reseau",
    icon: "network",
    label: "Imprimante ou réseau local",
    hint: "Partage, connexion, périphériques…",
    need: "Imprimante / réseau",
    offer: "Intervention ponctuelle",
    message: "J’ai un problème d’imprimante ou de réseau local : ",
    prepare: ["L’équipement concerné", "Le message ou le symptôme observé", "Les postes qui devraient y accéder"],
  },
  {
    key: "donnees",
    icon: "backup",
    label: "Sauvegarde ou données",
    hint: "Sauvegarde, transfert, récupération…",
    need: "Sauvegarde / données",
    offer: "Intervention ponctuelle",
    message: "J’ai un besoin lié aux sauvegardes ou aux données : ",
    prepare: ["Le support concerné (poste, disque, serveur)", "Ce que vous souhaitez sauvegarder ou récupérer", "La dernière sauvegarde connue, si elle existe"],
  },
  {
    key: "suivi",
    icon: "shield",
    label: "Un suivi régulier",
    hint: "Prévenir les pannes, garder un historique…",
    need: "Maintenance mensuelle",
    offer: "Maintenance mensuelle",
    message: "Je souhaite mettre en place un suivi régulier de notre informatique : ",
    prepare: ["Le nombre de postes et de sites", "Les incidents qui reviennent le plus", "Le niveau d’assistance souhaité"],
  },
  {
    key: "externalise",
    icon: "headset",
    label: "Un appui informatique externe",
    hint: "Sans technicien interne dédié…",
    need: "Gestion informatique externalisée",
    offer: "Gestion informatique externalisée",
    message: "Je cherche un appui informatique régulier pour mon entreprise : ",
    prepare: ["La taille de l’équipe", "Les outils et équipements utilisés", "Les besoins récurrents des collaborateurs"],
  },
  {
    key: "autre",
    icon: "spark",
    label: "Un autre besoin numérique",
    hint: "Site web, bureautique, formation…",
    need: "Autre service (site web, bureautique, formation…)",
    offer: "Un échange pour préciser le besoin",
    message: "J’ai un besoin numérique autre : ",
    prepare: ["Le besoin en quelques mots", "Le résultat attendu", "Votre échéance, si vous en avez une"],
  },
];

const timings: { key: TimingKey; label: string; hint: string }[] = [
  { key: "urgent", label: "Dès que possible", hint: "La situation bloque le travail." },
  { key: "semaine", label: "Cette semaine", hint: "Un créneau rapide suffirait." },
  { key: "mois", label: "Ce mois-ci", hint: "Le besoin est identifié, pas urgent." },
  { key: "planifie", label: "Je planifie", hint: "Je compare ou je prépare un budget." },
];

export default function Diagnostic() {
  const [step, setStep] = useState(0);
  const [problem, setProblem] = useState<ProblemKey | null>(null);
  const [pcsValue, setPcsValue] = useState<Pcs | "">("");
  const [timing, setTiming] = useState<TimingKey | null>(null);

  const selectedProblem = problems.find((item) => item.key === problem);
  const selectedTiming = timings.find((item) => item.key === timing);

  const result = useMemo(() => {
    if (!selectedProblem) return null;
    const details = [
      selectedProblem.message,
      pcsValue ? `Nombre de postes : ${pcsValue}.` : "",
      selectedTiming ? `Disponibilité souhaitée : ${selectedTiming.label.toLowerCase()}.` : "",
    ]
      .filter(Boolean)
      .join(" ");
    const params = new URLSearchParams({ need: selectedProblem.need, message: details });
    if (pcsValue) params.set("pcs", pcsValue);
    return { ...selectedProblem, href: `/contact?${params.toString()}` };
  }, [pcsValue, selectedProblem, selectedTiming]);

  const progress = Math.round(((step + 1) / 4) * 100);

  function chooseProblem(key: ProblemKey) {
    setProblem(key);
    setStep(1);
  }

  function choosePcs(value: Pcs) {
    setPcsValue(value);
    setStep(2);
  }

  function chooseTiming(key: TimingKey) {
    setTiming(key);
    setStep(3);
  }

  function back() {
    setStep((current) => Math.max(0, current - 1));
  }

  function reset() {
    setStep(0);
    setProblem(null);
    setPcsValue("");
    setTiming(null);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
      <div className="lg:sticky lg:top-28">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-tealdark">En moins d’une minute</p>
          <ul className="mt-4 space-y-3">
            {[
              "3 questions simples",
              "Une demande pré-remplie",
              "Vous relisez et modifiez avant l’envoi",
              "Aucune donnée envoyée sans votre accord",
            ].map((item) => (
              <li key={item} className="flex gap-2.5 text-sm text-slate-700">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal/10 text-tealdark">
                  <Icon name="check" className="h-3 w-3" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-500">
          Le diagnostic donne un format conseillé. Le périmètre et le tarif sont confirmés dans le
          devis.
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-lg sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Étape {Math.min(step + 1, 3)} sur 3
          </p>
          <span className="rounded-full bg-mist px-2.5 py-1 text-xs font-semibold text-tealdark">
            {progress}%
          </span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-teal transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {step === 0 && (
          <div className="mt-5">
            <h3 className="font-display text-2xl text-navy">Quel est votre besoin principal ?</h3>
            <p className="mt-1 text-sm text-slate-500">Choisissez ce qui s’en rapproche le plus.</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {problems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => chooseProblem(item.key)}
                  aria-pressed={problem === item.key}
                  className={`flex items-start gap-3 rounded-2xl border p-3 text-left transition ${
                    problem === item.key
                      ? "border-teal bg-teal/5"
                      : "border-slate-200 hover:border-teal/50 hover:bg-mist"
                  }`}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy text-teal">
                    <Icon name={item.icon} className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-navy">{item.label}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{item.hint}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="mt-5">
            <h3 className="font-display text-2xl text-navy">Combien de postes de travail ?</h3>
            <p className="mt-1 text-sm text-slate-500">Une estimation suffit.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {pcs.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => choosePcs(value)}
                  aria-pressed={pcsValue === value}
                  className={`min-h-[44px] rounded-full border px-4 text-sm font-semibold transition ${
                    pcsValue === value
                      ? "border-teal bg-teal/10 text-tealdark"
                      : "border-slate-200 text-navy hover:border-teal/50 hover:bg-mist"
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={back}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-3 text-sm font-semibold text-slate-600 hover:text-navy"
              >
                <Icon name="arrow-right" className="h-4 w-4 rotate-180" />
                Retour
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-5">
            <h3 className="font-display text-2xl text-navy">Quand souhaitez-vous avancer ?</h3>
            <p className="mt-1 text-sm text-slate-500">Cela nous aide à proposer un délai réaliste.</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {timings.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => chooseTiming(item.key)}
                  aria-pressed={timing === item.key}
                  className={`rounded-2xl border p-3 text-left transition ${
                    timing === item.key
                      ? "border-teal bg-teal/5"
                      : "border-slate-200 hover:border-teal/50 hover:bg-mist"
                  }`}
                >
                  <span className="block text-sm font-semibold text-navy">{item.label}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">{item.hint}</span>
                </button>
              ))}
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={back}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-3 text-sm font-semibold text-slate-600 hover:text-navy"
              >
                <Icon name="arrow-right" className="h-4 w-4 rotate-180" />
                Retour
              </button>
            </div>
          </div>
        )}

        {step === 3 && result && (
          <div className="mt-5">
            <div className="rounded-2xl bg-mist p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-tealdark">
                Format conseillé
              </p>
              <p className="mt-1 font-display text-2xl text-navy">{result.offer}</p>
              <p className="mt-1 text-sm text-slate-600">
                {result.need}
                {pcsValue ? ` · ${pcsValue}` : ""}
              </p>
            </div>
            <div className="mt-4">
              <p className="text-sm font-semibold text-navy">Pour aller plus vite, préparez :</p>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                {result.prepare.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-tealdark" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={result.href}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-white transition hover:bg-navydark"
              >
                Envoyer ma demande pré-remplie
                <Icon name="arrow-right" className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-navy transition hover:border-teal hover:text-tealdark"
              >
                Recommencer
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Le formulaire s’ouvre avec vos réponses. Vous pourrez les modifier avant l’envoi.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
