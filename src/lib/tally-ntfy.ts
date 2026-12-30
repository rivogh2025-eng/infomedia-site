/**
 * Mise en forme « version courte » des réponses Tally pour la notification
 * push ntfy.sh : pas de contenu détaillé du message ni d'adresse e-mail, car
 * les notifications transitent et restent en cache 12 h sur le serveur ntfy
 * (le détail complet reste dans l'e-mail d'alerte Brevo).
 */

import {
  collectTallyAnswers,
  formatTallyDate,
  type TallyKnownKey,
  type TallyWebhookPayload,
} from "./tally-whatsapp";

export const NTFY_TITLE = "Nouvelle demande de devis — INFO-MEDIA";
/** Priorité ntfy 4 (high) : la notification s'affiche en pop-over sur Android. */
export const NTFY_PRIORITY = 4;
export const MAX_NTFY_MESSAGE_LENGTH = 500;

export type TallyPushNotification = {
  title: string;
  message: string;
};

function singleLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  let out = "";
  for (const char of text) {
    if (out.length + char.length > maxLength - 1) break;
    out += char;
  }
  return `${out.trimEnd()}…`;
}

export function formatTallyNtfyMessage(payload: TallyWebhookPayload): TallyPushNotification {
  const answers = collectTallyAnswers(payload);
  const byKey = (key: TallyKnownKey): string => {
    const value = answers.find((answer) => answer.key === key)?.value ?? "";
    return singleLine(value);
  };

  const lines: string[] = [];
  const when = formatTallyDate(payload.data?.createdAt ?? payload.createdAt);
  if (when) lines.push(`🕒 ${when}`);

  const name = byKey("name");
  if (name) lines.push(`👤 Nom : ${name}`);
  const company = byKey("company");
  if (company) lines.push(`🏢 Entreprise : ${company}`);
  const phone = byKey("phone");
  if (phone) lines.push(`📞 Téléphone : ${phone}`);
  const need = byKey("need");
  if (need) lines.push(`🛠️ Besoin : ${need}`);

  if (lines.length === 0) lines.push("Nouvelle réponse au formulaire de devis.");
  lines.push("✉️ Détails complets dans l'e-mail d'alerte.");

  return {
    title: NTFY_TITLE,
    message: truncate(lines.join("\n"), MAX_NTFY_MESSAGE_LENGTH),
  };
}
