"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { contactSchema } from "@/lib/schema";
import { needs, pcs, site, wa } from "@/lib/site";
import { Icon } from "./Icon";

type Errors = Record<string, string[] | undefined>;

export type ContactDefaults = {
  need?: string;
  pcs?: string;
  message?: string;
};

const input =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 aria-[invalid=true]:border-red-400";

function F({
  id,
  label,
  children,
  opt,
  e,
}: {
  id: string;
  label: string;
  children: ReactNode;
  opt?: boolean;
  e: Errors;
}) {
  return (
    <div>
      <label htmlFor={id} className="block font-medium text-navy">
        {label}
        {opt && <span className="font-normal text-slate-600"> (facultatif)</span>}
      </label>
      {children}
      {e[id] && (
        <p id={`${id}-err`} className="mt-1 text-sm font-medium text-red-700">
          {e[id]![0]}
        </p>
      )}
    </div>
  );
}

export default function ContactForm({ defaults }: { defaults?: ContactDefaults }) {
  const started = useRef(Date.now());
  const [errors, setErrors] = useState<Errors>({});
  const [showSummary, setShowSummary] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "fail">("idle");
  const [failMsg, setFailMsg] = useState("");
  const [fallback, setFallback] = useState(wa());

  const initialNeed =
    defaults?.need && (needs as readonly string[]).includes(defaults.need) ? defaults.need : "";
  const initialPcs =
    defaults?.pcs && (pcs as readonly string[]).includes(defaults.pcs) ? defaults.pcs : "";
  const initialMessage = defaults?.message?.slice(0, 2000) ?? "";
  const [messageLength, setMessageLength] = useState(initialMessage.length);

  const errorList = Object.entries(errors)
    .filter(([, value]) => value?.length)
    .map(([key, value]) => ({ key, message: value![0] }));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const data = {
      name: fd.get("name"),
      company: fd.get("company"),
      phone: fd.get("phone"),
      email: fd.get("email") ?? "",
      need: fd.get("need"),
      pcs: fd.get("pcs"),
      message: fd.get("message"),
      consent: fd.get("consent") === "on",
    };
    const r = contactSchema.safeParse(data);
    if (!r.success) {
      setErrors(r.error.flatten().fieldErrors);
      setShowSummary(true);
      setStatus("idle");
      return;
    }
    setErrors({});
    setShowSummary(false);
    setStatus("sending");
    setFallback(
      wa(
        `Bonjour, je suis ${r.data.name} (${r.data.company}). Besoin : ${r.data.need}. ${r.data.message}`.slice(
          0,
          900,
        ),
      ),
    );
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, website: fd.get("website"), t: started.current }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.ok) {
        setStatus("ok");
        form.reset();
        return;
      }
      if (res.status === 422 && j.fieldErrors) {
        setErrors(j.fieldErrors);
        setShowSummary(true);
        setStatus("idle");
        return;
      }
      setFailMsg(j.error ?? "");
      setStatus("fail");
    } catch {
      setFailMsg("");
      setStatus("fail");
    }
  }

  if (status === "ok") {
    return (
      <div role="status" className="rounded-3xl border border-teal/40 bg-white p-6 shadow-sm sm:p-8">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal/10 text-tealdark">
          <Icon name="check" />
        </span>
        <h2 className="mt-4 font-display text-2xl text-navy">Merci, votre demande est bien envoyée.</h2>
        <p className="mt-2 text-slate-700">
          Nous vous répondrons dès que possible, par téléphone ou WhatsApp.
        </p>
        <div className="mt-6 rounded-2xl bg-mist p-4">
          <p className="text-sm font-semibold text-navy">Ce qui se passe ensuite</p>
          <ol className="mt-2 space-y-2 text-sm text-slate-600">
            <li>1. Nous relisons votre demande et clarifions le besoin si nécessaire.</li>
            <li>2. Nous convenons d’un échange ou d’une visite selon la situation.</li>
            <li>3. Vous recevez un devis avec le périmètre, le délai et le tarif.</li>
          </ol>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={site.phone.href}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-white hover:bg-navydark"
          >
            <Icon name="phone" className="h-4 w-4" />
            Appeler
          </a>
          <a
            href={wa()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-navy hover:border-teal hover:text-tealdark"
          >
            <Icon name="message" className="h-4 w-4" />
            WhatsApp
          </a>
        </div>
      </div>
    );
  }

  const a = (id: string) => ({
    id,
    name: id,
    "aria-invalid": !!errors[id],
    "aria-describedby": errors[id] ? `${id}-err` : undefined,
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {showSummary && errorList.length > 0 && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <p className="font-semibold">Merci de vérifier les champs signalés.</p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            {errorList.map((item) => (
              <li key={item.key}>{item.message}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <F e={errors} id="name" label="Nom">
          <input
            {...a("name")}
            autoComplete="name"
            required
            placeholder="Votre nom"
            className={input}
          />
        </F>
        <F e={errors} id="company" label="Entreprise">
          <input
            {...a("company")}
            autoComplete="organization"
            required
            placeholder="Nom de l’entreprise"
            className={input}
          />
        </F>
        <F e={errors} id="phone" label="Téléphone / WhatsApp">
          <input
            {...a("phone")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder="Ex. 034 00 000 00"
            className={input}
          />
        </F>
        <F e={errors} id="email" label="E-mail" opt>
          <input
            {...a("email")}
            type="email"
            autoComplete="email"
            placeholder="vous@exemple.com"
            className={input}
          />
        </F>
        <F e={errors} id="need" label="Type de besoin">
          <select {...a("need")} defaultValue={initialNeed} required className={input}>
            <option value="" disabled>
              Choisir…
            </option>
            {needs.map((need) => (
              <option key={need}>{need}</option>
            ))}
          </select>
        </F>
        <F e={errors} id="pcs" label="Nombre de postes (approximatif)">
          <select {...a("pcs")} defaultValue={initialPcs} required className={input}>
            <option value="" disabled>
              Choisir…
            </option>
            {pcs.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </F>
      </div>

      <F e={errors} id="message" label="Décrivez votre besoin">
        <textarea
          {...a("message")}
          rows={5}
          required
          maxLength={2000}
          defaultValue={initialMessage}
          onChange={(event) => setMessageLength(event.target.value.length)}
          placeholder="Ex. Trois postes ne démarrent plus depuis ce matin, l’imprimante réseau n’est plus visible…"
          className={input}
        />
        <p className="mt-1 text-right text-xs text-slate-500">{messageLength}/2000</p>
      </F>

      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Ne pas remplir
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="consent"
            id="consent"
            required
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? "consent-err" : undefined}
            className="mt-1 h-5 w-5 rounded border-slate-400 text-tealdark focus:ring-teal"
          />
          <span className="text-sm text-slate-800">
            J’accepte que ces informations soient utilisées pour répondre à ma demande (voir la{" "}
            <a className="underline decoration-slate-400 underline-offset-2 hover:text-navy" href="/mentions-legales">
              politique de confidentialité
            </a>
            ).
          </span>
        </label>
        {errors.consent && (
          <p id="consent-err" className="mt-1 text-sm font-medium text-red-700">
            {errors.consent[0]}
          </p>
        )}
      </div>

      <button
        disabled={status === "sending"}
        aria-busy={status === "sending"}
        className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-base font-semibold text-white transition hover:bg-navydark disabled:opacity-60 sm:w-auto"
      >
        {status === "sending" ? "Envoi…" : "Envoyer ma demande"}
        {status !== "sending" && <Icon name="send" className="h-4 w-4" />}
      </button>

      {status === "fail" && (
        <div role="alert" className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          <p>
            {failMsg || "L’envoi a échoué."} Votre demande n’est pas perdue : envoyez-la directement
            par WhatsApp.
          </p>
          <a
            className="mt-2 inline-flex font-semibold underline"
            href={fallback}
            target="_blank"
            rel="noopener noreferrer"
          >
            Envoyer via WhatsApp
          </a>
        </div>
      )}
    </form>
  );
}
