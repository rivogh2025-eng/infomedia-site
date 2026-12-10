"use client";
import { useRef, useState, type FormEvent } from "react";
import { contactSchema } from "@/lib/schema";
import { needs, pcs, wa } from "@/lib/site";

type Errors = Record<string, string[] | undefined>;
const input = "mt-1 w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-base text-slate-900";

function F({ id, label, children, opt, e }: { id: string; label: string; children: React.ReactNode; opt?: boolean; e: Errors }) {
  return (
    <div><label htmlFor={id} className="block font-medium text-navy">{label}{opt && <span className="font-normal text-slate-600"> (facultatif)</span>}</label>{children}
      {e[id] && <p id={`${id}-err`} className="mt-1 text-sm font-medium text-red-700">{e[id]![0]}</p>}</div>
  );
}

export default function ContactForm() {
  const started = useRef(Date.now());
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "fail">("idle");
  const [failMsg, setFailMsg] = useState("");
  const [fallback, setFallback] = useState(wa());

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = { name: fd.get("name"), company: fd.get("company"), phone: fd.get("phone"), email: fd.get("email") ?? "", need: fd.get("need"), pcs: fd.get("pcs"), message: fd.get("message"), consent: fd.get("consent") === "on" };
    const r = contactSchema.safeParse(data);
    if (!r.success) { setErrors(r.error.flatten().fieldErrors); return; }
    setErrors({}); setStatus("sending");
    setFallback(wa(`Bonjour, je suis ${r.data.name} (${r.data.company}). Besoin : ${r.data.need}. ${r.data.message}`.slice(0, 900)));
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, website: fd.get("website"), t: started.current }) });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.ok) { setStatus("ok"); (e.target as HTMLFormElement).reset(); return; }
      if (res.status === 422 && j.fieldErrors) { setErrors(j.fieldErrors); setStatus("idle"); return; }
      setFailMsg(j.error ?? ""); setStatus("fail");
    } catch { setFailMsg(""); setStatus("fail"); }
  }

  if (status === "ok") return <div role="status" className="rounded-2xl border border-teal bg-white p-6"><h2 className="text-xl font-bold text-navy">Merci, votre demande est bien envoyée.</h2><p className="mt-2 text-slate-700">Nous vous répondrons dès que possible, par téléphone ou WhatsApp.</p></div>;

  const a = (id: string) => ({ id, name: id, "aria-invalid": !!errors[id], "aria-describedby": errors[id] ? `${id}-err` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="grid gap-5 sm:grid-cols-2">
        <F e={errors} id="name" label="Nom"><input {...a("name")} autoComplete="name" className={input} /></F>
        <F e={errors} id="company" label="Entreprise"><input {...a("company")} autoComplete="organization" className={input} /></F>
        <F e={errors} id="phone" label="Téléphone / WhatsApp"><input {...a("phone")} type="tel" autoComplete="tel" className={input} /></F>
        <F e={errors} id="email" label="E-mail" opt><input {...a("email")} type="email" autoComplete="email" className={input} /></F>
        <F e={errors} id="need" label="Type de besoin"><select {...a("need")} defaultValue="" className={input}><option value="" disabled>Choisir…</option>{needs.map((n) => <option key={n}>{n}</option>)}</select></F>
        <F e={errors} id="pcs" label="Nombre de postes (approximatif)"><select {...a("pcs")} defaultValue="" className={input}><option value="" disabled>Choisir…</option>{pcs.map((n) => <option key={n}>{n}</option>)}</select></F>
      </div>
      <F e={errors} id="message" label="Décrivez votre besoin"><textarea {...a("message")} rows={5} className={input} /></F>
      <div className="absolute -left-[9999px]" aria-hidden="true"><label>Ne pas remplir<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div><label className="flex items-start gap-3"><input type="checkbox" name="consent" id="consent" aria-invalid={!!errors.consent} className="mt-1 h-5 w-5" /><span className="text-sm text-slate-800">J’accepte que ces informations soient utilisées pour répondre à ma demande (voir la <a className="underline" href="/mentions-legales">politique de confidentialité</a>).</span></label>
        {errors.consent && <p className="mt-1 text-sm font-medium text-red-700">{errors.consent[0]}</p>}</div>
      <button disabled={status === "sending"} className="min-h-[48px] w-full rounded-lg bg-navy px-6 py-3 text-base font-semibold text-white hover:bg-[#10243a] disabled:opacity-60 sm:w-auto">{status === "sending" ? "Envoi…" : "Envoyer ma demande"}</button>
      {status === "fail" && <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900"><p>{failMsg || "L’envoi a échoué."} Votre demande n’est pas perdue : envoyez-la directement par WhatsApp.</p><a className="mt-2 inline-block font-semibold underline" href={fallback} target="_blank" rel="noopener noreferrer">Envoyer via WhatsApp</a></div>}
    </form>
  );
}
