/**
 * Mise en forme des réponses du formulaire Tally pour les alertes
 * (WhatsApp via pingwa et e-mail via Brevo).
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

export type TallyKnownKey =
  | "name"
  | "company"
  | "phone"
  | "email"
  | "seats"
  | "need"
  | "message";

export type TallyAnswer = {
  key?: TallyKnownKey;
  label: string;
  value: string;
  emoji?: string;
};

export const MAX_WHATSAPP_MESSAGE_LENGTH = 1000;

const KNOWN_FIELDS: Array<{ pattern: RegExp; key: TallyKnownKey; label: string; emoji: string }> = [
  { pattern: /^nom\b|nom du demandeur/, key: "name", label: "Nom", emoji: "👤" },
  { pattern: /entreprise|societe/, key: "company", label: "Entreprise", emoji: "🏢" },
  { pattern: /telephone|whatsapp|portable/, key: "phone", label: "Téléphone / WhatsApp", emoji: "📞" },
  { pattern: /e-?mail|courriel/, key: "email", label: "E-mail", emoji: "✉️" },
  { pattern: /poste/, key: "seats", label: "Postes", emoji: "💻" },
  { pattern: /type de besoin|^besoin$/, key: "need", label: "Besoin", emoji: "🛠️" },
  { pattern: /message|besoin detaille|description/, key: "message", label: "Message", emoji: "💬" },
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

/**
 * Réponses utiles du formulaire, dans l'ordre, sans la case de consentement.
 * Les champs inconnus sont conservés avec leur libellé Tally.
 */
export function collectTallyAnswers(payload: TallyWebhookPayload): TallyAnswer[] {
  const fields = Array.isArray(payload.data?.fields) ? payload.data.fields : [];
  const answers: TallyAnswer[] = [];

  for (const field of fields) {
    const rawLabel = typeof field.label === "string" ? field.label.trim() : "";
    if (!rawLabel) continue;
    const normalized = normalizeLabel(rawLabel);
    if (/accepte|consent/.test(normalized)) continue;

    const value = formatValue(field.value);
    if (!value) continue;

    const known = KNOWN_FIELDS.find(({ pattern }) => pattern.test(normalized));
    if (known) {
      answers.push({ key: known.key, label: known.label, value, emoji: known.emoji });
    } else {
      answers.push({ label: rawLabel, value });
    }
  }

  return answers;
}

/** Date et heure de réception, à l'heure de Madagascar. */
export function formatTallyDate(iso?: string): string {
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
 * Transforme le payload webhook Tally en message WhatsApp lisible :
 *
 * 📋 Nouvelle demande — INFO-MEDIA
 * 🕒 28/12/2026 17:45
 * 👤 Nom : ...
 * 🏢 Entreprise : ...
 * ...
 */
export function formatTallyWhatsAppMessage(payload: TallyWebhookPayload): string {
  const lines: string[] = ["📋 Nouvelle demande — INFO-MEDIA"];

  const when = formatTallyDate(payload.data?.createdAt ?? payload.createdAt);
  if (when) lines.push(`🕒 ${when}`);

  for (const answer of collectTallyAnswers(payload)) {
    const label = answer.emoji ? `${answer.emoji} ${answer.label}` : `• ${answer.label}`;
    lines.push(`${label} : ${answer.value}`);
  }

  return truncateMessage(lines.join("\n"), MAX_WHATSAPP_MESSAGE_LENGTH);
}
