import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import {
  formatTallyWhatsAppMessage,
  type TallyWebhookPayload,
} from "@/lib/tally-whatsapp";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Relais Tally → WhatsApp (pingwa).
 *
 * Tally envoie un POST au webhook du formulaire « Devis INFO-MEDIA » sur
 * /api/tally-webhook?token=<TALLY_WEBHOOK_SECRET>. La route vérifie le jeton
 * (et la signature Tally si TALLY_SIGNING_SECRET est défini), met en forme les
 * réponses puis appelle pingwa (POST /v1/notify) qui envoie le message WhatsApp
 * au numéro qui a activé la clé PINGWA_API_KEY.
 *
 * Variables d'environnement :
 * - PINGWA_API_KEY        (obligatoire) clé pw_... reçue sur WhatsApp
 * - TALLY_WEBHOOK_SECRET  (obligatoire) jeton aléatoire présent dans l'URL Tally
 * - TALLY_SIGNING_SECRET  (optionnel)  secret de signature configuré dans Tally
 * - PINGWA_API_BASE       (tests locaux uniquement ; défaut https://pingwa.dev)
 */

const PINGWA_DEFAULT_BASE = "https://pingwa.dev";
const MAX_BODY_BYTES = 64 * 1024;
const UPSTREAM_TIMEOUT_MS = 8000;

function safeEqual(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

function json(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status });
}

function isValidTallySignature(
  rawBody: string,
  payload: TallyWebhookPayload,
  provided: string,
  signingSecret: string,
): boolean {
  if (!provided) return false;
  // Tally signe avec HMAC-SHA256 (base64). On accepte le corps brut ou sa
  // re-sérialisation compacte, comme dans l'exemple officiel Tally (Express).
  const candidates = [rawBody, JSON.stringify(payload)];
  return candidates.some((body) => {
    const expected = createHmac("sha256", signingSecret).update(body).digest("base64");
    return safeEqual(provided, expected);
  });
}

export async function POST(request: Request) {
  const apiKey = process.env.PINGWA_API_KEY?.trim();
  const webhookSecret = process.env.TALLY_WEBHOOK_SECRET?.trim();
  if (!apiKey || !webhookSecret) {
    return json({ ok: false, error: "not_configured" }, 503);
  }

  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!safeEqual(token, webhookSecret)) {
    return json({ ok: false, error: "unauthorized" }, 401);
  }

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return json({ ok: false, error: "payload_too_large" }, 413);
  }

  let payload: TallyWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as TallyWebhookPayload;
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }
  if (!payload || typeof payload !== "object") {
    return json({ ok: false, error: "invalid_payload" }, 400);
  }

  const signingSecret = process.env.TALLY_SIGNING_SECRET?.trim();
  if (signingSecret) {
    const provided = request.headers.get("tally-signature") ?? "";
    if (!isValidTallySignature(rawBody, payload, provided, signingSecret)) {
      return json({ ok: false, error: "invalid_signature" }, 401);
    }
  }

  if (payload.eventType !== "FORM_RESPONSE" || !Array.isArray(payload.data?.fields)) {
    return json({ ok: true, ignored: true }, 200);
  }

  const text = formatTallyWhatsAppMessage(payload);
  const base = (process.env.PINGWA_API_BASE?.trim() || PINGWA_DEFAULT_BASE).replace(/\/+$/, "");

  const submissionId = payload.data?.submissionId ?? payload.data?.responseId;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };
  // Évite un doublon WhatsApp si Tally réessaie après un timeout.
  if (submissionId) headers["Idempotency-Key"] = `tally-${submissionId}`;

  let upstream: Response;
  try {
    upstream = await fetch(`${base}/v1/notify`, {
      method: "POST",
      headers,
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    console.error("[tally-webhook] pingwa unreachable", error);
    return json({ ok: false, error: "upstream_unreachable" }, 502);
  }

  let upstreamBody: unknown = null;
  try {
    upstreamBody = await upstream.json();
  } catch {
    // Réponse non JSON : on se fie au code HTTP.
  }

  if (!upstream.ok) {
    console.error("[tally-webhook] pingwa refused", upstream.status, upstreamBody);
    return json(
      { ok: false, error: "whatsapp_send_failed", upstreamStatus: upstream.status },
      502,
    );
  }

  console.log("[tally-webhook] WhatsApp alert sent", {
    submissionId: submissionId ?? null,
  });
  return json({ ok: true }, 200);
}
