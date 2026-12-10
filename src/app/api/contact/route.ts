import { NextResponse } from "next/server";
import { Resend } from "resend";
import { contactSchema } from "@/lib/schema";

const hits = new Map<string, number[]>(); // limitation basique, par instance serveur
const limited = (ip: string) => {
  const now = Date.now(), recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  recent.push(now); hits.set(ip, recent);
  return recent.length > 5;
};

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }

  if (typeof body.website === "string" && body.website !== "") return NextResponse.json({ ok: true }); // honeypot
  if (typeof body.t !== "number" || Date.now() - body.t < 3000) return NextResponse.json({ ok: false, error: "Veuillez réessayer dans un instant." }, { status: 400 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnu";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "Trop de demandes. Réessayez plus tard ou contactez-nous par téléphone." }, { status: 429 });

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, fieldErrors: parsed.error.flatten().fieldErrors }, { status: 422 });

  const key = process.env.RESEND_API_KEY, to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to) return NextResponse.json({ ok: false, error: "Envoi indisponible." }, { status: 503 });

  const d = parsed.data;
  const text = [`Nom : ${d.name}`, `Entreprise : ${d.company}`, `Téléphone : ${d.phone}`, `E-mail : ${d.email || "—"}`, `Besoin : ${d.need}`, `Postes (approx.) : ${d.pcs}`, "", d.message].join("\n");
  try {
    const { error } = await new Resend(key).emails.send({
      from: process.env.CONTACT_FROM_EMAIL ?? "INFO-MEDIA iTech <onboarding@resend.dev>",
      to, replyTo: d.email || undefined, subject: `Demande de devis — ${d.company} (${d.need})`, text,
    });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Envoi impossible." }, { status: 502 });
  }
}
