/**
 * Mise en forme d'une réponse Tally pour une alerte WhatsApp (pingwa).
 * Le message est limité à 1000 caractères (pingwa accepte 1024 caractères max).
 */

export type TallyField = {
  key?: string;
  label?: string;
  type?: string;
  value?: unknown;
};

export type TallyWebhookPayload = {
  eventId?: string;
  eventType?: string;
  createdAt?: string;
  data?: {
    responseId?: string;
    submissionId?: string;
    respondentId?: string;
    formId?: string;
    formName?: string;
    createdAt?: string;
    fields?: TallyField[];
  };
};

export const MAX_WHATSAPP_MESSAGE_LENGTH = 1000;

const KNOWN_FIELDS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /^nom\b|nom du demandeur/, label: "👤 Nom" },
  { pattern: /entreprise|societe/, label: "🏢 Entreprise" },
  { pattern: /telephone|whatsapp|portable/, label: "📞 Téléphone / WhatsApp" },
  { pattern: /e-?mail|courriel/, label: "✉️ E-mail" },
  { pattern: /poste/, label: "💻 Postes" },
  { pattern: /type de besoin|^besoin$/, label: "🛠️ Besoin" },
  { pattern: /message|besoin detaille|description/, label: "💬 Message" },
];

function normalizeLabel(label: string): string {
  return label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) {
    return value.map(formatValue).filter(Boolean).join(", ");
  }
  if (typeof value === "string") {
    return value
      .replace(/\r\n?/g, "\n")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  if (typeof value === "boolean") return value ? "Oui" : "";
  if (typeof value === "number") return String(value);
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.text === "string") return record.text.trim();
    if (typeof record.label === "string") return record.label.trim();
  }
  return "";
}

function formatDateTime(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Indian/Antananarivo",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return "";
  }
}

function truncateMessage(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  let out = "";
  for (const char of text) {
    if (out.length + char.length > maxLength - 1) break;
    out += char;
  }
  return `${out.trimEnd()}…`;
}

/**
 * Transforme le payload webhook Tally en message lisible :
 *
 * 📋 Nouvelle demande — INFO-MEDIA
 * 🕒 28/12/2026 17:45
 * 👤 Nom : ...
 * 🏢 Entreprise : ...
 * ...
 *
 * Les champs inconnus sont conservés avec leur libellé Tally ; la case de
 * consentement est ignorée.
 */
export function formatTallyWhatsAppMessage(payload: TallyWebhookPayload): string {
  const data = payload.data ?? {};
  const fields = Array.isArray(data.fields) ? data.fields : [];
  const lines: string[] = ["📋 Nouvelle demande — INFO-MEDIA"];

  const when = formatDateTime(data.createdAt ?? payload.createdAt);
  if (when) lines.push(`🕒 ${when}`);

  for (const field of fields) {
    const rawLabel = typeof field.label === "string" ? field.label.trim() : "";
    if (!rawLabel) continue;
    const normalized = normalizeLabel(rawLabel);
    if (/accepte|consent/.test(normalized)) continue;

    const value = formatValue(field.value);
    if (!value) continue;

    const known = KNOWN_FIELDS.find(({ pattern }) => pattern.test(normalized));
    lines.push(`${known ? known.label : `• ${rawLabel}`} : ${value}`);
  }

  return truncateMessage(lines.join("\n"), MAX_WHATSAPP_MESSAGE_LENGTH);
}
