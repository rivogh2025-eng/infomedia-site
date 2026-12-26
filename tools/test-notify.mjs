/* Vérifie l'envoi du formulaire vers Web3Forms, sans vraies requêtes externes.
   Usage : npm run build && node tools/test-notify.mjs */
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

// ---------- Faux service Web3Forms ----------
const state = { calls: [] };
function reset() {
  state.calls = [];
}

const mock = http.createServer((req, res) => {
  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", () => {
    const url = new URL(req.url ?? "/", "http://mock");
    const raw = Buffer.concat(chunks).toString("utf8");
    let body = null;
    try {
      body = JSON.parse(raw);
    } catch {
      body = null;
    }
    if (url.pathname === "/submit") {
      state.calls.push({ method: req.method, path: url.pathname, headers: req.headers, body });
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ success: true, message: "Email sent successfully!" }));
      return;
    }
    if (url.pathname === "/fail") {
      state.calls.push({ method: req.method, path: url.pathname, headers: req.headers, body });
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ success: false, message: "Server error" }));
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
    WEB3FORMS_ENDPOINT: `http://127.0.0.1:${mockPort}/submit`,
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
async function runTests() {
  console.log("\n1. Demande valide → Web3Forms ok");
  {
    reset();
    const app = await startApp();
    apps.push(app);
    const res = await postContact(app.baseUrl, makePayload());
    ok("réponse 200 ok", res.status === 200 && res.json.ok === true, JSON.stringify(res));
    ok("Web3Forms appelé une fois", state.calls.length === 1, `appels=${state.calls.length}`);
    const call = state.calls[0];
    ok("Web3Forms : méthode POST", call?.method === "POST", `méthode=${call?.method}`);
    ok("Web3Forms : access_key transmis", call?.body?.access_key === "cd4e7984-99bc-4272-ad5e-c2d9f3b369ba", `key=${call?.body?.access_key}`);
    ok("Web3Forms : champs de la demande présents", call?.body?.name === "Camille Test" && call?.body?.company === "Entreprise Test");
  }

  console.log("\n2. Demande invalide n'appelle aucun canal");
  {
    reset();
    const bad = await postContact(apps[0].baseUrl, makePayload({ message: "court" }));
    ok("réponse 422", bad.status === 422 && bad.json.ok === false, JSON.stringify(bad));
    ok("aucun canal appelé", state.calls.length === 0, `appels=${state.calls.length}`);
  }

  console.log("\n3. Web3Forms en échec → 503");
  {
    reset();
    const app = await startApp({ WEB3FORMS_ENDPOINT: `http://127.0.0.1:${mockPort}/fail` });
    apps.push(app);
    const res = await postContact(app.baseUrl, makePayload());
    ok("réponse 503", res.status === 503, `${res.status}`);
    ok("appel unique à Web3Forms", state.calls.length === 1, `appels=${state.calls.length}`);
    ok("aucune donnée personnelle renvoyée au client", res.json.error === "Envoi indisponible.");
  }

  for (const app of apps.splice(0)) stopApp(app.child);
  await new Promise((resolve) => mock.close(resolve));

  console.log(`\nRésultat : ${pass} test(s) réussi(s), ${fail} échec(s).`);
  process.exit(fail ? 1 : 0);
}

runTests();
