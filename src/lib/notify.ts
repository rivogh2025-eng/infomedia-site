import type { ContactInput } from "./schema";
import { site } from "./site";

/** Demande structurée, prête à être envoyée par e-mail, WhatsApp ou Google Sheets. */
export type Lead = {
  ref: string;
  receivedAt: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  need: string;
  pcs: string;
  message: string;
  source: string;
};

export type Delivery = {
  channel: "email" | "sheet" | "whatsapp" | "tally" | "web3forms";
  configured: boolean;
  ok: boolean;
  /** Code technique court, sans donnée personnelle, pour les journaux Vercel. */
  reason?: string;
};

const TIMEOUT_MS = 7000;
const TIME_ZONE = "Indian/Antananarivo";

/** Construit la demande à partir des champs validés par zod. */
export function createLead(input: ContactInput, now = new Date()): Lead {
  const date = now.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "X");
  return {
    ref: `IM-${date}-${suffix}`,
    receivedAt: now.toISOString(),
    name: input.name,
    company: input.company,
    phone: input.phone,
    email: input.email,
    need: input.need,
    pcs: input.pcs,
    message: input.message,
    source: "site-web",
  };
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      timeZone: TIME_ZONE,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function clip(value: string, max: number): string {
  if (value.length <= max) return value;
  return value.slice(0, Math.max(0, max - 1)).trimEnd() + "…";
}

/** Code court et sans donnée personnelle pour comprendre un échec dans les journaux. */
function networkReason(error: unknown): string {
  if (error && typeof error === "object" && "name" in error) {
    const name = String((error as { name?: unknown }).name ?? "");
    if (name === "TimeoutError" || name === "AbortError") return "timeout";
  }
  return "reseau";
}

/** Numéro au format international sans « + » (un numéro local en 0… passe en 261…). */
function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits.startsWith("0") ? `261${digits.slice(1)}` : digits;
}

/** Texte lisible envoyé par e-mail. */
export function formatLeadText(lead: Lead): string {
  return [
    `Nouvelle demande de devis — ${lead.ref}`,
    `Reçue le : ${formatDate(lead.receivedAt)} (heure d’Antananarivo)`,
    "",
    `Nom : ${lead.name}`,
    `Entreprise : ${lead.company}`,
    `Téléphone : ${lead.phone}`,
    `E-mail : ${lead.email || "—"}`,
    `Besoin : ${lead.need}`,
    `Postes (approx.) : ${lead.pcs}`,
    `Source : ${lead.source}`,
    "",
    "Message :",
    lead.message,
  ].join("\n");
}

/** Message WhatsApp structuré (gras WhatsApp avec des astérisques). */
export function formatLeadWhatsApp(lead: Lead, messageMax = 3000): string {
  return [
    `*Nouvelle demande de devis* — ${lead.ref}`,
    `*Reçue le :* ${formatDate(lead.receivedAt)}`,
    "",
    `*Nom :* ${lead.name}`,
    `*Entreprise :* ${lead.company}`,
    `*Téléphone :* ${lead.phone}`,
    `*E-mail :* ${lead.email || "—"}`,
    `*Besoin :* ${lead.need}`,
    `*Postes (approx.) :* ${lead.pcs}`,
    "",
    "*Message :*",
    clip(lead.message, messageMax),
  ].join("\n");
}

/**
 * Ajoute une ligne dans le Google Sheet via le script Apps Script (tools/google-sheet.gs).
 * Le script répond toujours en JSON : { ok: true } ou { ok: false, error }.
 */
export async function notifyGoogleSheet(lead: Lead): Promise<Delivery> {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  if (!url) return { channel: "sheet", configured: false, ok: false, reason: "non_configure" };
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // L'URL /exec du script est le secret : elle n'est jamais exposée au navigateur.
      body: JSON.stringify({ lead }),
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { channel: "sheet", configured: true, ok: false, reason: `http_${res.status}` };
    const payload = (await res.json().catch(() => null)) as { ok?: boolean; code?: string; error?: string } | null;
    if (payload?.ok === true) return { channel: "sheet", configured: true, ok: true };
    const reason =
      (typeof payload?.code === "string" && payload.code) ||
      (typeof payload?.error === "string" && clip(payload.error, 90)) ||
      "reponse_invalide";
    return { channel: "sheet", configured: true, ok: false, reason };
  } catch (error) {
    return { channel: "sheet", configured: true, ok: false, reason: networkReason(error) };
  }
}

/** Envoie la demande à Tally via leur API publique. */
export async function notifyTally(lead: Lead): Promise<Delivery> {
  const apikey = process.env.TALLY_API_KEY?.trim();
  if (!apikey) return { channel: "tally", configured: false, ok: false, reason: "non_configure" };

  const url = `https://api.tally.so/v1/forms/${apikey}/responses`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { channel: "tally", configured: true, ok: false, reason: `http_${res.status}` };
    }
    return { channel: "tally", configured: true, ok: true };
  } catch (error) {
    return { channel: "tally", configured: true, ok: false, reason: "reseau" };
  }
}

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
// Clé publique Web3Forms (conçue pour être exposée côté client, cf. app.web3forms.com).
const WEB3FORMS_ACCESS_KEY = "cd4e7984-99bc-4272-ad5e-c2d9f3b369ba";

/** URL d'envoi : par défaut Web3Forms, surcharge possible uniquement vers Web3Forms ou un serveur local (tests). */
function web3formsEndpoint(): string {
  const raw = process.env.WEB3FORMS_ENDPOINT?.trim();
  if (!raw) return WEB3FORMS_ENDPOINT;
  try {
    const url = new URL(raw);
    if (
      (url.protocol === "https:" || url.protocol === "http:") &&
      ["api.web3forms.com", "127.0.0.1", "localhost"].includes(url.hostname)
    ) {
      return raw;
    }
  } catch {
    // URL invalide : on utilise l'adresse officielle.
  }
  return WEB3FORMS_ENDPOINT;
}

/** Envoie la demande à Web3Forms (https://api.web3forms.com/submit). */
export async function notifyWeb3Forms(lead: Lead): Promise<Delivery> {
  const accessKey = WEB3FORMS_ACCESS_KEY;
  const endpoint = web3formsEndpoint();
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `Demande de devis ${lead.ref} — ${lead.company} (${lead.need})`,
        from_name: `${lead.name} (${lead.company})`,
        replyto: lead.email || undefined,
        ref: lead.ref,
        name: lead.name,
        company: lead.company,
        phone: lead.phone,
        email: lead.email || "—",
        need: lead.need,
        pcs: lead.pcs,
        message: lead.message,
        source: lead.source,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { channel: "web3forms", configured: true, ok: false, reason: `http_${res.status}` };
    const payload = (await res.json().catch(() => null)) as { success?: boolean; message?: string } | null;
    if (payload?.success === false) {
      return {
        channel: "web3forms",
        configured: true,
        ok: false,
        reason: typeof payload.message === "string" ? clip(payload.message, 80) : "reponse_invalide",
      };
    }
    return { channel: "web3forms", configured: true, ok: true };
  } catch (error) {
    return { channel: "web3forms", configured: true, ok: false, reason: networkReason(error) };
  }
}

async function sendMetaMessage(lead: Lead, token: string, phoneId: string): Promise<{ ok: boolean; reason?: string }> {
  const base = (process.env.WHATSAPP_API_BASE?.trim() || "https://graph.facebook.com").replace(/\/+$/, "");
  const to = normalizePhone(process.env.WHATSAPP_TO?.trim() || site.whatsapp.number);
  const template = process.env.WHATSAPP_TEMPLATE_NAME?.trim();

  // Modèle validé par Meta (7 variables dans l'ordre : nom, téléphone, e-mail, besoin, postes, message, référence).
  // Obligatoire pour écrire à un numéro qui n'a pas contacté le compte WhatsApp Business depuis moins de 24 h.
  const payload = template
    ? {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG?.trim() || "fr" },
          components: [
            {
              type: "body",
              parameters: [
                { type: "text", text: clip(`${lead.name} (${lead.company})`, 120) },
                { type: "text", text: clip(lead.phone, 40) },
                { type: "text", text: clip(lead.email || "—", 120) },
                { type: "text", text: clip(lead.need, 90) },
                { type: "text", text: clip(lead.pcs, 20) },
                { type: "text", text: clip(lead.message, 500) },
                { type: "text", text: clip(lead.ref, 40) },
              ],
            },
          ],
        },
      }
    : {
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { preview_url: false, body: clip(formatLeadWhatsApp(lead, 3600), 4096) },
      };

  const res = await fetch(`${base}/v21.0/${phoneId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.ok) return { ok: true };
  const data = (await res.json().catch(() => null)) as { error?: { code?: number } } | null;
  const metaCode = typeof data?.error?.code === "number" ? `_meta_${data.error.code}` : "";
  return { ok: false, reason: `http_${res.status}${metaCode}` };
}

async function sendCallMeBot(lead: Lead, apikey: string): Promise<{ ok: boolean; reason?: string }> {
  const base = process.env.CALLMEBOT_API_URL?.trim() || "https://api.callmebot.com/whatsapp.php";
  const phone = `+${normalizePhone(process.env.CALLMEBOT_PHONE?.trim() || site.whatsapp.number)}`;
  const url =
    `${base}?phone=${encodeURIComponent(phone)}` +
    `&text=${encodeURIComponent(formatLeadWhatsApp(lead, 700))}` +
    `&apikey=${encodeURIComponent(apikey)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) return { ok: false, reason: `http_${res.status}` };
  // CallMeBot répond parfois 200 avec un texte commençant par « ERROR ».
  const text = await res.text().catch(() => "");
  if (/^\s*error/i.test(text)) return { ok: false, reason: "callmebot_refuse" };
  return { ok: true };
}

/**
 * Notifie l'entreprise sur WhatsApp.
 * - WhatsApp Cloud API (Meta) si WHATSAPP_ACCESS_TOKEN + WHATSAPP_PHONE_NUMBER_ID sont définis
 *   (avec WHATSAPP_TEMPLATE_NAME pour un modèle validé, sinon message texte) ;
 * - sinon, ou en repli, CallMeBot si CALLMEBOT_APIKEY est défini.
 */
export async function notifyWhatsApp(lead: Lead): Promise<Delivery> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const metaReady = Boolean(token && phoneId);
  const apikey = process.env.CALLMEBOT_APIKEY?.trim();
  if (!metaReady && !apikey) return { channel: "whatsapp", configured: false, ok: false, reason: "non_configure" };

  const reasons: string[] = [];
  if (metaReady) {
    try {
      const meta = await sendMetaMessage(lead, token as string, phoneId as string);
      if (meta.ok) return { channel: "whatsapp", configured: true, ok: true };
      reasons.push(`meta:${meta.reason ?? "echec"}`);
    } catch (error) {
      // On tente le repli CallMeBot s'il est configuré.
      reasons.push(`meta:${networkReason(error)}`);
    }
  }
  if (apikey) {
    try {
      const callme = await sendCallMeBot(lead, apikey);
      if (callme.ok) return { channel: "whatsapp", configured: true, ok: true };
      reasons.push(`callmebot:${callme.reason ?? "echec"}`);
    } catch (error) {
      reasons.push(`callmebot:${networkReason(error)}`);
    }
  }
  return { channel: "whatsapp", configured: true, ok: false, reason: reasons.join(";") || "echec" };
}
