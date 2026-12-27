// Brevo est simulé : aucun email ne part pendant ces tests.
import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import revendeur from "../api/revendeur.js";

const CLE = "cle-de-test-sans-valeur";
const BONNE = {
  nom: "Zoé Exemple",
  etablissement: "Le Café Témoin",
  type: "café",
  ville: "Lyon",
  email: "zoe@example.com",
  message: "Bonjour,\nje voudrais goûter Citron.",
};

let brevo;
let journal;
let numero = 0;

function reponseBrevo(status = 201, contenu = { messageId: "<simule@example.com>" }) {
  return async () => Response.json(contenu, { status });
}

// Une adresse IP neuve par appel, sauf si le test en fixe une : le compteur ne mélange pas les tests.
function demander(corps, { methode = "POST", ip = `192.0.2.${++numero}`, entetes = {} } = {}) {
  const options = { method: methode, headers: { "content-type": "application/json", host: "exercice.test", "x-forwarded-for": ip, ...entetes } };
  if (methode !== "GET" && methode !== "HEAD") options.body = typeof corps === "string" ? corps : JSON.stringify(corps);
  return revendeur.fetch(new Request("https://exercice.test/api/revendeur", options));
}

const envoi = (n = 0) => JSON.parse(brevo.mock.calls[n].arguments[1].body);

beforeEach(() => {
  process.env.BREVO_API_KEY = CLE;
  process.env.DESTINATAIRE = "eleve@example.com";
  process.env.EXPEDITEUR = "expediteur@example.com";
  brevo = mock.method(globalThis, "fetch", reponseBrevo());
  journal = mock.method(console, "error", () => {});
});
afterEach(() => mock.restoreAll());

test("une demande complète part une fois, vers l'élève seulement", async () => {
  const r = await demander(BONNE);
  assert.equal(r.status, 200);
  assert.equal(brevo.mock.callCount(), 1);
  assert.equal(brevo.mock.calls[0].arguments[0], "https://api.brevo.com/v3/smtp/email");
  assert.equal(brevo.mock.calls[0].arguments[1].headers["api-key"], CLE);
  assert.deepEqual(envoi().to, [{ email: "eleve@example.com" }]);
  assert.equal(envoi().replyTo.email, "zoe@example.com");
  assert.equal(envoi().cc, undefined);
  assert.equal(envoi().bcc, undefined);
});

test("le visiteur ne peut pas choisir le destinataire", async () => {
  await demander({ ...BONNE, to: "victime@example.com", destinataire: "victime@example.com", DESTINATAIRE: "victime@example.com" });
  assert.deepEqual(envoi().to, [{ email: "eleve@example.com" }]);
  assert.ok(!brevo.mock.calls[0].arguments[1].body.includes("victime"));
});

test("les autres méthodes sont refusées", async () => {
  for (const methode of ["GET", "HEAD", "PUT", "PATCH", "DELETE", "OPTIONS"]) {
    const r = await demander(BONNE, { methode });
    assert.equal(r.status, 405, methode);
    assert.equal(r.headers.get("allow"), "POST");
  }
  assert.equal(brevo.mock.callCount(), 0);
});

test("le HTML arrive en texte, pas en mise en forme", async () => {
  await demander({ ...BONNE, nom: "<b>Zoé</b>", message: `<img src=x onerror="alert('x')"> & fin` });
  const { htmlContent } = envoi();
  assert.ok(htmlContent.includes("&lt;b&gt;Zoé&lt;/b&gt;"));
  assert.ok(htmlContent.includes("&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt; &amp; fin"));
  assert.ok(!htmlContent.includes("<img") && !htmlContent.includes("<b>"));
});

test("les retours à la ligne ne passent que dans le message", async () => {
  await demander({ ...BONNE, etablissement: "Café\r\nBcc: victime@example.com", message: "une\ndeux" });
  assert.ok(!/[\r\n]/.test(envoi().subject));
  assert.ok(envoi().htmlContent.includes("une<br>deux"));
});

test("un champ vide, trop long, d'un mauvais type ou hors liste est signalé", async () => {
  const cas = {
    nom: ["", "   ", "a".repeat(81), 42, ["a"], { a: 1 }],
    etablissement: ["", "a".repeat(121)],
    ville: ["", "a".repeat(81)],
    type: ["", "banque", null],
    email: ["", "zoe", "zoe@example", "a@b.fr, c@d.fr", "a@b.fr\nc@d.fr", `${"a".repeat(250)}@b.fr`],
    message: ["a".repeat(1501), 12],
  };
  for (const [champ, valeurs] of Object.entries(cas)) {
    for (const valeur of valeurs) {
      const r = await demander({ ...BONNE, [champ]: valeur });
      assert.equal(r.status, 400, `${champ} = ${JSON.stringify(valeur)}`);
      assert.deepEqual((await r.json()).champs, [champ]);
    }
  }
  assert.equal(brevo.mock.callCount(), 0);
});

test("le message est facultatif", async () => {
  const { message, ...sansMessage } = BONNE;
  assert.equal((await demander(sansMessage)).status, 200);
});

test("le champ piège donne la réponse normale, sans envoi", async () => {
  const normale = await (await demander(BONNE)).json();
  const r = await demander({ ...BONNE, site_web: "https://robot.example" });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), normale);
  assert.equal(brevo.mock.callCount(), 1);
});

test("une rafale reçoit 429 à la sixième demande", async () => {
  const codes = [];
  for (let i = 0; i < 10; i++) codes.push((await demander(BONNE, { ip: "198.51.100.7" })).status);
  assert.deepEqual(codes, [200, 200, 200, 200, 200, 429, 429, 429, 429, 429]);
  assert.equal(brevo.mock.callCount(), 5);
  assert.equal((await demander(BONNE, { ip: "198.51.100.8" })).status, 200, "une autre personne passe");
});

test("le compteur se rouvre après une minute", async () => {
  mock.timers.enable({ apis: ["Date"], now: Date.now() });
  for (let i = 0; i < 6; i++) await demander(BONNE, { ip: "198.51.100.9" });
  mock.timers.tick(60_001);
  const r = await demander(BONNE, { ip: "198.51.100.9" });
  mock.timers.reset();
  assert.equal(r.status, 200);
});

test("un refus de Brevo ne devient jamais un succès, ni une fuite", async () => {
  for (const [status, code] of [[400, "invalid_parameter"], [401, "unauthorized"], [402, "not_enough_credits"], [500, "x"], [200, "inattendu"]]) {
    brevo.mock.mockImplementation(reponseBrevo(status, { code, message: `secret ${CLE}` }));
    const r = await demander(BONNE);
    const texte = await r.text();
    assert.equal(r.status, 502, String(status));
    assert.ok(!texte.includes("Brevo") && !texte.includes(code) && !texte.includes(CLE));
  }
});

test("Brevo injoignable : réponse neutre", async () => {
  brevo.mock.mockImplementation(async () => { throw new DOMException("trop long", "TimeoutError"); });
  assert.equal((await demander(BONNE)).status, 502);
});

test("un réglage absent ou douteux bloque l'envoi", async () => {
  for (const [nom, valeur] of [["BREVO_API_KEY", ""], ["DESTINATAIRE", ""], ["DESTINATAIRE", "a@example.com, b@example.com"], ["EXPEDITEUR", "rien"]]) {
    const avant = process.env[nom];
    process.env[nom] = valeur;
    const r = await demander(BONNE);
    process.env[nom] = avant;
    assert.equal(r.status, 500, `${nom} = « ${valeur} »`);
    assert.ok(!(await r.text()).includes(nom));
  }
  assert.equal(brevo.mock.callCount(), 0);
});

test("le journal ne contient ni la clé ni les données de la personne", async () => {
  brevo.mock.mockImplementation(reponseBrevo(400, { code: "invalid_parameter", message: `zoe@example.com ${CLE}` }));
  await demander(BONNE);
  const ecrit = JSON.stringify(journal.mock.calls.map((c) => c.arguments));
  assert.ok(ecrit.includes("invalid_parameter"));
  assert.ok(!ecrit.includes(CLE) && !ecrit.includes("zoe") && !ecrit.includes("Témoin"));
});

test("les demandes illisibles, trop lourdes ou venues d'un autre site sont refusées", async () => {
  assert.equal((await demander("{cassé")).status, 400);
  assert.equal((await demander("[]")).status, 400);
  assert.equal((await demander("null")).status, 400);
  assert.equal((await demander(BONNE, { entetes: { "content-type": "text/plain" } })).status, 415);
  assert.equal((await demander({ ...BONNE, message: "a".repeat(20_000) })).status, 413);
  assert.equal((await demander(BONNE, { entetes: { origin: "https://ailleurs.example" } })).status, 403);
  assert.equal((await demander(BONNE, { entetes: { origin: "null" } })).status, 403);
  assert.equal((await demander(BONNE, { entetes: { origin: "https://exercice.test" } })).status, 200);
  assert.equal(brevo.mock.callCount(), 1);
});

test("les réponses ne sont jamais mises en cache", async () => {
  assert.equal((await demander(BONNE)).headers.get("cache-control"), "no-store");
});
