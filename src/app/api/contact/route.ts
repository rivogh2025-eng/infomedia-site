import { NextResponse } from "next/server";
import { Resend } from "resend";
import { contactSchema } from "@/lib/schema";
import {
  createLead,
  formatLeadText,
  notifyGoogleSheet,
  notifyWhatsApp,
  type Delivery,
  type Lead,
} from "@/lib/notify";

export const runtime = "nodejs";

const hits = new Map<string, number[]>(); // limitation basique, par instance serveur
const limited = (ip: string) => {
  const now = Date.now(), recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  recent.push(now); hits.set(ip, recent);
  return recent.length > 5;
};

function resendReason(error: { name?: string; statusCode?: number }): string {
  const name = typeof error.name === "string" && /^[a-z0-9_]{1,40}$/i.test(error.name) ? error.name : "erreur_api";
  return typeof error.statusCode === "number" ? `${name}_${error.statusCode}` : name;
}

async function sendEmail(lead: Lead, key: string | undefined, to: string | undefined): Promise<Delivery> {
  const apiKey = key?.trim();
  const recipient = to?.trim();
  if (!apiKey || !recipient) return { channel: "email", configured: false, ok: false, reason: "non_configure" };
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.CONTACT_FROM_EMAIL?.trim() || "INFO-MEDIA iTech <onboarding@resend.dev>",
      to: recipient,
      replyTo: lead.email || undefined,
      subject: `Demande de devis ${lead.ref} — ${lead.company} (${lead.need})`,
      text: formatLeadText(lead),
    });
    if (error) return { channel: "email", configured: true, ok: false, reason: resendReason(error) };
    return { channel: "email", configured: true, ok: true };
  } catch {
    return { channel: "email", configured: true, ok: false, reason: "exception_resend" };
  }
}

function deliverySummary(deliveries: Delivery[]): string {
  return deliveries
    .map((d) =>
      !d.configured
        ? `${d.channel}:non configuré`
        : d.ok
          ? `${d.channel}:ok`
          : `${d.channel}:échec(${d.reason ?? "inconnu"})`,
    )
    .join(", ");
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }

  if (typeof body.website === "string" && body.website !== "") return NextResponse.json({ ok: true }); // honeypot
  if (typeof body.t !== "number" || Date.now() - body.t < 3000) return NextResponse.json({ ok: false, error: "Veuillez réessayer dans un instant." }, { status: 400 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnu";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "Trop de demandes. Réessayez plus tard ou contactez-nous par téléphone." }, { status: 429 });

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, fieldErrors: parsed.error.flatten().fieldErrors }, { status: 422 });

  const lead = createLead(parsed.data);

  // Les canaux configurés sont prévenus en parallèle : e-mail (Resend), Google Sheets, WhatsApp.
  const deliveries = await Promise.all([
    sendEmail(lead, process.env.RESEND_API_KEY, process.env.CONTACT_TO_EMAIL),
    notifyGoogleSheet(lead),
    notifyWhatsApp(lead),
  ]);

  if (deliveries.some((d) => d.ok)) {
    // Journal sans données personnelles : seuls les canaux configurés en échec sont consignés.
    const failed = deliveries.some((d) => d.configured && !d.ok);
    if (failed) console.warn(`[contact] demande remise avec un canal en échec — ${deliverySummary(deliveries)}`);
    return NextResponse.json({ ok: true });
  }
  if (!deliveries.some((d) => d.configured)) {
    console.error(`[contact] aucun canal configuré — ${deliverySummary(deliveries)}`);
    return NextResponse.json({ ok: false, error: "Envoi indisponible." }, { status: 503 });
  }

  // Journal sans données personnelles : canaux et codes d'échec uniquement.
  console.error(`[contact] aucun canal n'a pu remettre la demande — ${deliverySummary(deliveries)}`);
  return NextResponse.json({ ok: false, error: "Envoi impossible." }, { status: 502 });
}
