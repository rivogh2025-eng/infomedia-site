/**
 * Mise en forme d'une réponse Tally en e-mail (texte + HTML) pour Brevo.
 * L'e-mail n'est pas tronqué (contrairement à l'alerte WhatsApp).
 */

import {
  collectTallyAnswers,
  formatTallyDate,
  type TallyWebhookPayload,
} from "./tally-whatsapp";

export type TallyEmailContent = {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
};

const EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function htmlValue(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, "<br>");
}

function cleanHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
}

export function buildTallyEmail(payload: TallyWebhookPayload): TallyEmailContent {
  const answers = collectTallyAnswers(payload);
  const name = answers.find((answer) => answer.key === "name")?.value ?? "";
  const emailCandidate = answers.find((answer) => answer.key === "email")?.value ?? "";
  const replyTo = EMAIL_RE.test(emailCandidate) ? emailCandidate : undefined;
  const when = formatTallyDate(payload.data?.createdAt ?? payload.createdAt);

  const shortName = cleanHeader(name).slice(0, 80);
  const subject = cleanHeader(
    shortName ? `Nouvelle demande de devis — ${shortName}` : "Nouvelle demande de devis — INFO-MEDIA",
  );

  const textLines = ["Nouvelle demande de devis — INFO-MEDIA"];
  if (when) textLines.push(when);
  textLines.push("");
  for (const answer of answers) textLines.push(`${answer.label} : ${answer.value}`);
  if (replyTo) {
    textLines.push("", "Répondez directement à cet e-mail pour répondre au demandeur.");
  }
  const text = textLines.join("\n");

  const rows = answers
    .map(
      (answer) =>
        `<tr>` +
        `<td style="padding:11px 14px 11px 0;border-bottom:1px solid #edf2f7;width:34%;vertical-align:top;font-size:12px;line-height:1.5;color:#64748b;text-transform:uppercase;letter-spacing:.04em;">${escapeHtml(answer.label)}</td>` +
        `<td style="padding:11px 0;border-bottom:1px solid #edf2f7;vertical-align:top;font-size:15px;line-height:1.55;color:#0f172a;">${htmlValue(answer.value)}</td>` +
        `</tr>`,
    )
    .join("");

  const html =
    `<!doctype html>` +
    `<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>` +
    `<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">` +
    `<div style="max-width:640px;margin:0 auto;padding:24px 14px;">` +
    `<div style="background:#0b1f3a;color:#ffffff;padding:22px 24px;border-radius:12px 12px 0 0;">` +
    `<div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#5ec8c0;font-weight:bold;">INFO-MEDIA</div>` +
    `<div style="font-size:21px;line-height:1.3;font-weight:bold;margin-top:8px;">Nouvelle demande de devis</div>` +
    (when ? `<div style="font-size:13px;color:#cbd5e1;margin-top:8px;">${escapeHtml(when)}</div>` : "") +
    `</div>` +
    `<div style="background:#ffffff;border:1px solid #e2e8f0;border-top:0;border-radius:0 0 12px 12px;padding:8px 24px 22px;">` +
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">${rows}</table>` +
    (replyTo
      ? `<div style="margin-top:18px;padding:12px 16px;background:#f0fdfa;border-left:3px solid #0f8f8a;font-size:13px;line-height:1.5;color:#334155;">Répondez directement à cet e-mail pour répondre au demandeur (${escapeHtml(replyTo)}).</div>`
      : "") +
    `<div style="margin-top:18px;font-size:12px;line-height:1.5;color:#94a3b8;">Alerte automatique envoyée depuis le formulaire du site infomedia-site.vercel.app. Retrouvez toutes les réponses dans Tally.</div>` +
    `</div></div></body></html>`;

  return replyTo ? { subject, text, html, replyTo } : { subject, text, html };
}
