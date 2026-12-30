import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { buildTallyEmail } from "@/lib/tally-email";
import { formatTallyNtfyMessage, NTFY_PRIORITY } from "@/lib/tally-ntfy";
import {
  formatTallyWhatsAppMessage,
  type TallyWebhookPayload,
} from "@/lib/tally-whatsapp";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Relais des réponses du formulaire Tally « Devis INFO-MEDIA ».
 *
 * Tally envoie un POST sur /api/tally-webhook?token=<TALLY_WEBHOOK_SECRET>.
 * La route vérifie le jeton (et la signature Tally si TALLY_SIGNING_SECRET est
 * défini), puis prévient les canaux configurés :
 * - WhatsApp via pingwa : PINGWA_API_KEY (obligatoire pour WhatsApp)
 * - e-mail via Brevo : BREVO_API_KEY + BREVO_SENDER_EMAIL + TALLY_EMAIL_RECIPIENTS
 * - notification push ntfy.sh : NTFY_TOPIC (le nom du topic fait office de secret)
 *
 * Si un canal échoue mais qu'un autre réussit, la route répond quand même 200
 * (Tally ne réessaie pas et les canaux déjà servis n'envoient pas de doublon) ;
 * elle ne répond 502 que si tous les canaux configurés échouent.
 *
 * Variables d'environnement :
 * - TALLY_WEBHOOK_SECRET    (obligatoire) jeton aléatoire présent dans l'URL Tally
 * - PINGWA_API_KEY          (optionnel)   clé pw_... pour les alertes WhatsApp
 * - TALLY_EMAIL_RECIPIENTS  (optionnel)   adresses e-mail séparées par des virgules
 * - BREVO_API_KEY           (optionnel)   clé API Brevo (Transactional email = All)
 * - BREVO_SENDER_EMAIL      (optionnel)   expéditeur vérifié dans Brevo
 * - BREVO_SENDER_NAME       (optionnel ; défaut « INFO-MEDIA »)
 * - NTFY_TOPIC              (optionnel)   topic ntfy (a-z, A-Z, 0-9, _ et -, 64 max)
 * - NTFY_SERVER             (optionnel ; défaut https://ntfy.sh)
 * - TALLY_SIGNING_SECRET    (optionnel)   secret de signature Tally
 * - PINGWA_API_BASE / BREVO_API_BASE : tests locaux uniquement
 */

const PINGWA_DEFAULT_BASE = "https://pingwa.dev";
const BREVO_DEFAULT_BASE = "https://api.brevo.com";
const NTFY_DEFAULT_SERVER = "https://ntfy.sh";
const MAX_BODY_BYTES = 64 * 1024;
const UPSTREAM_TIMEOUT_MS = 8000;
const EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;
// Un topic ntfy ne contient que ces caractères ; on refuse le reste (pas
// d'URL ou de chemin détourné via la variable d'environnement).
const NTFY_TOPIC_RE = /^[A-Za-z0-9_-]{1,64}$/;

type ChannelName = "whatsapp" | "email" | "ntfy";

type ChannelResult = { ok: boolean; status?: number };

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

function parseRecipients(raw: string | undefined): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const recipients: string[] = [];
  for (const part of raw.split(/[,;\s]+/)) {
    const email = part.trim();
    if (!email || !EMAIL_RE.test(email)) continue;
    const lower = email.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    recipients.push(email);
  }
  return recipients;
}

async function sendWhatsApp(
  payload: TallyWebhookPayload,
  apiKey: string,
  submissionId: string | undefined,
): Promise<ChannelResult> {
  const base = (process.env.PINGWA_API_BASE?.trim() || PINGWA_DEFAULT_BASE).replace(/\/+$/, "");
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
      body: JSON.stringify({ text: formatTallyWhatsAppMessage(payload) }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    console.error("[tally-webhook] pingwa unreachable", error);
    return { ok: false };
  }

  let upstreamBody: unknown = null;
  try {
    upstreamBody = await upstream.json();
  } catch {
    // Réponse non JSON : on se fie au code HTTP.
  }

  if (!upstream.ok) {
    console.error("[tally-webhook] pingwa refused", upstream.status, upstreamBody);
    return { ok: false, status: upstream.status };
  }
  return { ok: true, status: upstream.status };
}

async function sendEmail(
  payload: TallyWebhookPayload,
  apiKey: string,
  senderEmail: string,
  senderName: string,
  recipients: string[],
): Promise<ChannelResult> {
  const base = (process.env.BREVO_API_BASE?.trim() || BREVO_DEFAULT_BASE).replace(/\/+$/, "");
  const email = buildTallyEmail(payload);
  const body: Record<string, unknown> = {
    sender: { name: senderName, email: senderEmail },
    to: recipients.map((address) => ({ email: address })),
    subject: email.subject,
    htmlContent: email.html,
    textContent: email.text,
  };
  // Répondre à la notification écrit directement au demandeur.
  if (email.replyTo) body.replyTo = { email: email.replyTo };

  let upstream: Response;
  try {
    upstream = await fetch(`${base}/v3/smtp/email`, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    console.error("[tally-webhook] Brevo unreachable", error);
    return { ok: false };
  }

  let upstreamBody: unknown = null;
  try {
    upstreamBody = await upstream.json();
  } catch {
    // Réponse non JSON : on se fie au code HTTP.
  }

  if (!upstream.ok) {
    console.error("[tally-webhook] Brevo refused", upstream.status, upstreamBody);
    return { ok: false, status: upstream.status };
  }
  return { ok: true, status: upstream.status };
}

async function sendNtfy(
  payload: TallyWebhookPayload,
  topic: string,
  server: string,
): Promise<ChannelResult> {
  const base = (server || NTFY_DEFAULT_SERVER).trim().replace(/\/+$/, "");
  const { title, message } = formatTallyNtfyMessage(payload);

  let upstream: Response;
  try {
    // Publication JSON : l'en-tête HTTP `Title` ne transporte pas fiablement
    // les accents, le corps JSON est en UTF-8.
    upstream = await fetch(`${base}/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        Accept: "application/json",
      },
      body: JSON.stringify({ topic, title, message, priority: NTFY_PRIORITY }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    console.error("[tally-webhook] ntfy unreachable", error);
    return { ok: false };
  }

  let upstreamBody: unknown = null;
  try {
    upstreamBody = await upstream.json();
  } catch {
    // Réponse non JSON : on se fie au code HTTP.
  }

  if (!upstream.ok) {
    console.error("[tally-webhook] ntfy refused", upstream.status, upstreamBody);
    return { ok: false, status: upstream.status };
  }
  return { ok: true, status: upstream.status };
}

export async function POST(request: Request) {
  const webhookSecret = process.env.TALLY_WEBHOOK_SECRET?.trim();
  const pingwaApiKey = process.env.PINGWA_API_KEY?.trim();
  const brevoApiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || "INFO-MEDIA";
  const recipients = parseRecipients(process.env.TALLY_EMAIL_RECIPIENTS);
  const ntfyTopicRaw = process.env.NTFY_TOPIC?.trim();
  const ntfyTopic = ntfyTopicRaw && NTFY_TOPIC_RE.test(ntfyTopicRaw) ? ntfyTopicRaw : undefined;
  const ntfyServer = process.env.NTFY_SERVER?.trim() || NTFY_DEFAULT_SERVER;

  const whatsappEnabled = Boolean(pingwaApiKey);
  const emailEnabled = Boolean(
    brevoApiKey && senderEmail && EMAIL_RE.test(senderEmail) && recipients.length > 0,
  );
  const ntfyEnabled = Boolean(ntfyTopic);

  if (!webhookSecret || (!whatsappEnabled && !emailEnabled && !ntfyEnabled)) {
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

  const submissionId = payload.data?.submissionId ?? payload.data?.responseId;
  const deliveries: Array<Promise<ChannelResult & { channel: ChannelName }>> = [];

  if (whatsappEnabled && pingwaApiKey) {
    deliveries.push(
      sendWhatsApp(payload, pingwaApiKey, submissionId).then((result) => ({
        ...result,
        channel: "whatsapp" as const,
      })),
    );
  }
  if (emailEnabled && brevoApiKey && senderEmail) {
    deliveries.push(
      sendEmail(payload, brevoApiKey, senderEmail, senderName, recipients).then((result) => ({
        ...result,
        channel: "email" as const,
      })),
    );
  }
  if (ntfyEnabled && ntfyTopic) {
    deliveries.push(
      sendNtfy(payload, ntfyTopic, ntfyServer).then((result) => ({
        ...result,
        channel: "ntfy" as const,
      })),
    );
  }

  const results = await Promise.all(deliveries);
  const channels: Record<string, { ok: boolean; status?: number }> = {};
  for (const result of results) {
    channels[result.channel] = result.status ? { ok: result.ok, status: result.status } : { ok: result.ok };
  }
  const anyOk = results.some((result) => result.ok);

  if (!anyOk) {
    console.error("[tally-webhook] all channels failed", {
      submissionId: submissionId ?? null,
      channels,
    });
    return json({ ok: false, error: "delivery_failed", channels }, 502);
  }

  console.log("[tally-webhook] alerts delivered", {
    submissionId: submissionId ?? null,
    channels,
  });
  return json({ ok: true, channels }, 200);
}
