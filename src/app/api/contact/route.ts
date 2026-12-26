import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/schema";
import { createLead, type Delivery, notifyWeb3Forms } from "@/lib/notify";

export const runtime = "nodejs";

const hits = new Map<string, number[]>();
const limited = (ip: string) => {
  const now = Date.now(), recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  recent.push(now); hits.set(ip, recent);
  return recent.length > 5;
};

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }

  // Honeypot
  if (typeof body.website === "string" && body.website !== "") return NextResponse.json({ ok: true });
  // Délai minimum 3 s
  if (typeof body.t !== "number" || Date.now() - body.t < 3000) return NextResponse.json({ ok: false, error: "Veuillez réessayer dans un instant." }, { status: 400 });
  // Limitation IP : 5 envois / 10 min par instance
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnu";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "Trop de demandes. Réessayez plus tard ou contactez-nous par téléphone." }, { status: 429 });

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, fieldErrors: parsed.error.flatten().fieldErrors }, { status: 422 });

  const lead = createLead(parsed.data);

  // Envoi unique vers Web3Forms
  const delivery: Delivery = await notifyWeb3Forms(lead);

  if (delivery.ok) {
    console.warn(`[contact] demande remise — ${delivery.channel}:ok`);
    return NextResponse.json({ ok: true });
  }

  console.error(`[contact] échec Web3Forms — ${delivery.channel}:échec(${delivery.reason})`);
  return NextResponse.json({ ok: false, error: "Envoi indisponible." }, { status: 503 });
}
