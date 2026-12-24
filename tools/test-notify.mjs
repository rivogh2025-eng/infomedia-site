/* Vérifie l'envoi du formulaire vers Google Sheets et WhatsApp, sans vraies clés.
   Usage : npm run build && node tools/test-notify.mjs
   Le script démarre un faux service Google Sheets / WhatsApp / CallMeBot, puis le site
   construit (`next start`) avec des variables d'environnement pointant vers ce faux service. */
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
if (!existsSync(path.join(root, ".next", "BUILD_ID"))) {
  console.error("Lancez d'abord : npm run build");
  process.exit(1);
}

let pass = 0;
let fail = 0;
function ok(name, condition, detail = "") {
  if (condition) {
    pass++;
    console.log("  PASS  " + name);
  } else {
    fail++;
    console.log("  FAIL  " + name + (detail ? " — " + detail : ""));
  }
}

// ---------- Faux services distants ----------
const state = {
  calls: [],
  sheetStatus: 200,
  sheetOk: true,
  metaStatus: 200,
  callmeStatus: 200,
  callmeBody: "Message sent",
};
function reset() {
  state.calls = [];
  state.sheetStatus = 200;
  state.sheetOk = true;
  state.metaStatus = 200;
  state.callmeStatus = 200;
  state.callmeBody = "Message sent";
}
const callsOf = (channel) => state.calls.filter((call) => call.channel === channel);

const mock = http.createServer((req, res) => {
  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", () => {
    const url = new URL(req.url ?? "/", "http://mock");
    const raw = Buffer.concat(chunks).toString("utf8");
    const call = {
      method: req.method,
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      headers: req.headers,
      raw,
    };
    if (url.pathname === "/sheet") {
      try {
        call.body = JSON.parse(raw);
      } catch {
        call.body = null;
      }
      state.calls.push({ channel: "sheet", ...call });
      res.writeHead(state.sheetStatus, { "Content-Type": "application/json" });
      res.end(JSON.stringify(state.sheetOk ? { ok: true } : { ok: false, error: "Non autorisé." }));
      return;
    }
    if (url.pathname === "/meta/v21.0/123456789/messages") {
      call.body = JSON.parse(raw);
      state.calls.push({ channel: "meta", ...call });
      res.writeHead(state.metaStatus, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify(
          state.metaStatus < 300
            ? { messages: [{ id: "wamid.test" }] }
            : { error: { message: "Erreur simulée" } },
        ),
      );
      return;
    }
    if (url.pathname === "/callmebot") {
      state.calls.push({ channel: "callmebot", ...call });
      res.writeHead(state.callmeStatus, { "Content-Type": "text/plain" });
      res.end(state.callmeBody);
      return;
    }
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("not found");
  });
});
await new Promise((resolve) => mock.listen(0, "127.0.0.1", resolve));
const mockPort = mock.address().port;

// ---------- Démarrage du site ----------
async function freePort() {
  const probe = http.createServer();
  await new Promise((resolve) => probe.listen(0, "127.0.0.1", resolve));
  const port = probe.address().port;
  await new Promise((resolve) => probe.close(resolve));
  return port;
}

function stopApp(child) {
  if (!child || child.exitCode !== null) return;
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    child.kill("SIGTERM");
  }
}

async function startApp(overrides = {}) {
  const port = await freePort();
  const env = {
    ...process.env,
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
    // Aucun e-mail dans ce test : seuls Sheets et WhatsApp sont simulés.
    RESEND_API_KEY: "",
    CONTACT_TO_EMAIL: "",
    GOOGLE_SHEETS_WEBHOOK_URL: "",
    GOOGLE_SHEETS_SECRET: "",
    WHATSAPP_ACCESS_TOKEN: "",
    WHATSAPP_PHONE_NUMBER_ID: "",
    WHATSAPP_TO: "",
    WHATSAPP_TEMPLATE_NAME: "",
    WHATSAPP_TEMPLATE_LANG: "",
    CALLMEBOT_APIKEY: "",
    CALLMEBOT_PHONE: "",
    WHATSAPP_API_BASE: `http://127.0.0.1:${mockPort}/meta`,
    CALLMEBOT_API_URL: `http://127.0.0.1:${mockPort}/callmebot`,
    ...overrides,
  };
  const child = spawn(process.execPath, [nextBin, "start", "-p", String(port)], {
    cwd: root,
    env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let logs = "";
  child.stdout.on("data", (chunk) => (logs += chunk));
  child.stderr.on("data", (chunk) => (logs += chunk));
  const baseUrl = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error("Serveur arrêté :\n" + logs);
    try {
      const res = await fetch(baseUrl + "/", { signal: AbortSignal.timeout(1500) });
      if (res.ok) return { child, baseUrl, logs: () => logs };
    } catch {
      // Le serveur démarre encore.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  stopApp(child);
  throw new Error("Serveur non démarré :\n" + logs.slice(-800));
}

// ---------- Requêtes vers /api/contact ----------
let ipCounter = 0;
function makePayload(overrides = {}) {
  return {
    name: "Camille Test",
    company: "Entreprise Test",
    phone: "034 00 000 00",
    email: "camille@example.com",
    need: "Dépannage / intervention",
    pcs: "1 à 5",
    message: "Trois postes ne démarrent plus depuis ce matin.",
    consent: true,
    website: "",
    t: Date.now() - 5000,
    ...overrides,
  };
}
async function postContact(baseUrl, body) {
  const res = await fetch(baseUrl + "/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": `10.0.0.${++ipCounter}`,
    },
    body: JSON.stringify(body),
  });
  return { status: res.status, json: await res.json().catch(() => ({})) };
}

const apps = [];
try {
  console.log("\n1. Meta (modèle validé) + Google Sheets");
  {
    reset();
    const app = await startApp({
      GOOGLE_SHEETS_WEBHOOK_URL: `http://127.0.0.1:${mockPort}/sheet`,
      GOOGLE_SHEETS_SECRET: "secret-sheet-test",
      WHATSAPP_ACCESS_TOKEN: "token-meta-test",
      WHATSAPP_PHONE_NUMBER_ID: "123456789",
      WHATSAPP_TO: "034 00 000 00", // numéro local : doit devenir 261340000000
      WHATSAPP_TEMPLATE_NAME: "demande_devis",
      WHATSAPP_TEMPLATE_LANG: "fr",
      CALLMEBOT_APIKEY: "cle-callmebot-test",
    });
    apps.push(app);
    const res = await postContact(app.baseUrl, makePayload());
    ok("réponse 200 ok", res.status === 200 && res.json.ok === true, JSON.stringify(res));

    const sheets = callsOf("sheet");
    const metas = callsOf("meta");
    const callmes = callsOf("callmebot");
    ok("Google Sheets appelé une fois", sheets.length === 1, `appels=${sheets.length}`);
    ok("Meta appelé une fois", metas.length === 1, `appels=${metas.length}`);
    ok("CallMeBot non appelé quand Meta réussit", callmes.length === 0, `appels=${callmes.length}`);

    const sheet = sheets[0];
    ok("Sheets : POST JSON avec le secret", sheet?.method === "POST" && sheet?.body?.secret === "secret-sheet-test");
    const lead = sheet?.body?.lead ?? {};
    ok("Sheets : référence structurée", /^IM-\d{8}-[A-Z0-9]{4}$/.test(lead.ref ?? ""), lead.ref);
    ok(
      "Sheets : tous les champs de la demande",
      lead.name === "Camille Test" &&
        lead.company === "Entreprise Test" &&
        lead.phone === "034 00 000 00" &&
        lead.email === "camille@example.com" &&
        lead.need === "Dépannage / intervention" &&
        lead.pcs === "1 à 5" &&
        lead.message === "Trois postes ne démarrent plus depuis ce matin." &&
        lead.source === "site-web" &&
        !Number.isNaN(Date.parse(lead.receivedAt)),
      JSON.stringify(lead),
    );

    const meta = metas[0];
    ok("Meta : jeton et numéro de téléphone", meta?.headers?.authorization === "Bearer token-meta-test" && meta?.path === "/meta/v21.0/123456789/messages");
    ok("Meta : destinataire normalisé", meta?.body?.to === "261340000000", meta?.body?.to);
    ok(
      "Meta : modèle validé demandé",
      meta?.body?.type === "template" &&
        meta?.body?.template?.name === "demande_devis" &&
        meta?.body?.template?.language?.code === "fr",
      JSON.stringify(meta?.body?.template),
    );
    const params = (meta?.body?.template?.components?.[0]?.parameters ?? []).map((p) => p.text);
    ok(
      "Meta : 7 variables structurées dans l'ordre",
      JSON.stringify(params) ===
        JSON.stringify([
          "Camille Test (Entreprise Test)",
          "034 00 000 00",
          "camille@example.com",
          "Dépannage / intervention",
          "1 à 5",
          "Trois postes ne démarrent plus depuis ce matin.",
          lead.ref,
        ]),
      JSON.stringify(params),
    );

    console.log("\nValidation : une demande invalide n'appelle aucun canal");
    reset();
    const bad = await postContact(app.baseUrl, makePayload({ message: "court" }));
    ok("réponse 422", bad.status === 422 && bad.json.ok === false, JSON.stringify(bad));
    ok("aucun canal appelé", state.calls.length === 0, `appels=${state.calls.length}`);
  }

  console.log("\n2. Meta en échec → repli CallMeBot + Google Sheets");
  {
    reset();
    const app = apps[0];
    state.metaStatus = 500;
    const res = await postContact(
      app.baseUrl,
      makePayload({
        name: "Rakoto Test",
        company: "Société Exemple",
        phone: "+261 34 00 000 00",
        email: "",
        message: "Besoin d'un devis pour une maintenance mensuelle.",
      }),
    );
    ok("réponse 200 ok grâce au repli", res.status === 200 && res.json.ok === true, JSON.stringify(res));
    ok("Google Sheets appelé", callsOf("sheet").length === 1);
    ok("Meta appelé puis en échec", callsOf("meta").length === 1);
    const callmes = callsOf("callmebot");
    ok("CallMeBot appelé une fois", callmes.length === 1, `appels=${callmes.length}`);
    const query = callmes[0]?.query ?? {};
    ok("CallMeBot : numéro et clé", query.phone === "+261339484160" && query.apikey === "cle-callmebot-test", `${query.phone} / ${query.apikey}`);
    const text = query.text ?? "";
    ok(
      "CallMeBot : message WhatsApp structuré",
      text.includes("*Nouvelle demande de devis* — IM-") &&
        text.includes("*Nom :* Rakoto Test") &&
        text.includes("*Entreprise :* Société Exemple") &&
        text.includes("*Téléphone :* +261 34 00 000 00") &&
        text.includes("*E-mail :* —") &&
        text.includes("*Besoin :* Dépannage / intervention") &&
        text.includes("*Postes (approx.) :* 1 à 5") &&
        text.includes("*Message :*\nBesoin d'un devis pour une maintenance mensuelle."),
      text,
    );
    const sheetLead = callsOf("sheet")[0]?.body?.lead;
    ok("Sheets : e-mail vide conservé", sheetLead?.email === "" && sheetLead?.name === "Rakoto Test", JSON.stringify(sheetLead));
  }

  console.log("\n3. Tous les canaux configurés en échec");
  {
    reset();
    const app = apps[0];
    state.metaStatus = 500;
    state.callmeStatus = 500;
    state.sheetOk = false;
    const res = await postContact(app.baseUrl, makePayload({ name: "Client Confidentiel" }));
    ok("réponse 502", res.status === 502 && res.json.ok === false, JSON.stringify(res));
    ok("les 3 canaux ont été tentés", callsOf("sheet").length === 1 && callsOf("meta").length === 1 && callsOf("callmebot").length === 1);
    await new Promise((resolve) => setTimeout(resolve, 150));
    const failureLog = app.logs();
    ok("échec journalisé sans données personnelles", failureLog.includes("aucun canal n'a pu remettre la demande") && !failureLog.includes("Client Confidentiel"));
    ok(
      "journal : code d'échec par canal",
      failureLog.includes("email:non configuré") &&
        failureLog.includes("sheet:échec(Non autorisé.)") &&
        failureLog.includes("whatsapp:échec(meta:http_500;callmebot:http_500)"),
      failureLog,
    );
  }

  for (const app of apps.splice(0)) stopApp(app.child);

  console.log("\n4. Google Sheets seul (sans WhatsApp)");
  {
    reset();
    const app = await startApp({
      GOOGLE_SHEETS_WEBHOOK_URL: `http://127.0.0.1:${mockPort}/sheet`,
      GOOGLE_SHEETS_SECRET: "secret-sheet-test",
    });
    apps.push(app);
    const res = await postContact(app.baseUrl, makePayload());
    ok("réponse 200 ok", res.status === 200 && res.json.ok === true, JSON.stringify(res));
    ok("Sheets appelé, WhatsApp non configuré donc non appelé", callsOf("sheet").length === 1 && callsOf("meta").length === 0 && callsOf("callmebot").length === 0);
  }

  console.log("\n5. Meta sans modèle (message texte structuré, dans la fenêtre de 24 h)");
  {
    reset();
    const app = await startApp({
      WHATSAPP_ACCESS_TOKEN: "token-meta-test",
      WHATSAPP_PHONE_NUMBER_ID: "123456789",
      WHATSAPP_TO: "261339484160",
    });
    apps.push(app);
    const res = await postContact(app.baseUrl, makePayload());
    ok("réponse 200 ok", res.status === 200 && res.json.ok === true, JSON.stringify(res));
    const meta = callsOf("meta")[0];
    const text = meta?.body?.text?.body ?? "";
    ok(
      "Meta : message texte structuré",
      meta?.body?.type === "text" &&
        meta?.body?.text?.preview_url === false &&
        text.includes("*Nouvelle demande de devis* — IM-") &&
        text.includes("*Nom :* Camille Test") &&
        text.includes("*Besoin :* Dépannage / intervention") &&
        text.includes("*Postes (approx.) :* 1 à 5"),
      text,
    );
    ok("aucun autre canal appelé", callsOf("sheet").length === 0 && callsOf("callmebot").length === 0);
  }
} finally {
  for (const app of apps.splice(0)) stopApp(app.child);
  await new Promise((resolve) => mock.close(resolve));
}

console.log(`\nRésultat : ${pass} test(s) réussi(s), ${fail} échec(s).`);
process.exit(fail ? 1 : 0);
