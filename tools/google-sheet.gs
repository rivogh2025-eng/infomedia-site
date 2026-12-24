/**
 * INFO-MEDIA iTech — réception des demandes du formulaire → Google Sheets.
 *
 * Installation (5 minutes) :
 *  1. Créer un Google Sheet (ou ouvrir celui qui doit recevoir les demandes).
 *  2. Dans ce fichier : Extensions → Apps Script, effacer le contenu par défaut,
 *     coller ce script, puis remplacer SECRET par une longue phrase secrète.
 *  3. Déployer → Nouveau déploiement → type « Application web » :
 *       - Exécuter en tant que : moi
 *       - Qui a accès : tout le monde
 *     puis copier l'URL du déploiement (elle finit par /exec).
 *  4. Sur Vercel (ou dans .env.local), définir :
 *       GOOGLE_SHEETS_WEBHOOK_URL = l'URL copiée
 *       GOOGLE_SHEETS_SECRET     = le même SECRET que ci-dessous
 *
 * Le script accepte uniquement les POST contenant le bon secret, ajoute une ligne
 * par demande (sans doublon de référence) et répond en JSON { ok: true }.
 * Après modification du script : Déployer → Gérer les déploiements → Modifier → Nouvelle version.
 */

const SECRET = "REMPLACEZ_MOI_PAR_UNE_LONGUE_PHRASE_SECRETE";
const SHEET_NAME = "Demandes";
const HEADERS = [
  "Référence",
  "Reçue le (Antananarivo)",
  "Nom",
  "Entreprise",
  "Téléphone",
  "E-mail",
  "Besoin",
  "Postes (approx.)",
  "Message",
  "Source",
];
const COLUMN_WIDTHS = [160, 140, 150, 180, 125, 210, 230, 110, 430, 90];
const TIME_ZONE = "Indian/Antananarivo";

function doGet() {
  return json_({ ok: true, service: "info-media-contact" });
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return json_({ ok: false, error: "Corps de requête vide." });
    }

    var body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (err) {
      return json_({ ok: false, error: "JSON invalide." });
    }

    if (!SECRET || SECRET.indexOf("REMPLACEZ_MOI") === 0 || body.secret !== SECRET) {
      return json_({ ok: false, error: "Non autorisé." });
    }

    var lead = body.lead || {};
    var required = ["ref", "name", "company", "phone", "need", "message"];
    for (var i = 0; i < required.length; i++) {
      if (!lead[required[i]] || typeof lead[required[i]] !== "string") {
        return json_({ ok: false, error: "Champ manquant : " + required[i] });
      }
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      var sheet = getOrCreateSheet_(SpreadsheetApp.getActiveSpreadsheet());
      var lastRow = sheet.getLastRow();

      // Évite les doublons si le script est relancé pour la même demande.
      if (lastRow > 1) {
        var refs = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
        for (var j = 0; j < refs.length; j++) {
          if (refs[j][0] === lead.ref) {
            return json_({ ok: true, ref: lead.ref, duplicate: true });
          }
        }
      }

      sheet.appendRow([
        safe_(lead.ref),
        formatDate_(lead.receivedAt),
        safe_(lead.name),
        safe_(lead.company),
        safe_(lead.phone),
        safe_(lead.email || ""),
        safe_(lead.need),
        safe_(lead.pcs || ""),
        safe_(lead.message),
        safe_(lead.source || "site-web"),
      ]);
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }

    return json_({ ok: true, ref: lead.ref });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function getOrCreateSheet_(spreadsheet) {
  if (!spreadsheet) throw new Error("Script non lié à un classeur (Extensions → Apps Script).");
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);

  // Tout est stocké en texte pour conserver les numéros de téléphone et éviter les formules.
  sheet.getRange("A:J").setNumberFormat("@");

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight("bold")
      .setBackground("#17324D")
      .setFontColor("#FFFFFF");
    for (var c = 0; c < COLUMN_WIDTHS.length; c++) {
      sheet.setColumnWidth(c + 1, COLUMN_WIDTHS[c]);
    }
    sheet.getRange("I:I").setWrap(true);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function formatDate_(iso) {
  var date = iso ? new Date(iso) : new Date();
  if (isNaN(date.getTime())) date = new Date();
  return Utilities.formatDate(date, TIME_ZONE, "dd/MM/yyyy HH:mm");
}

/** Neutralise les débuts de texte interprétables comme formules par Sheets. */
function safe_(value) {
  var text = value == null ? "" : String(value);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function json_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
