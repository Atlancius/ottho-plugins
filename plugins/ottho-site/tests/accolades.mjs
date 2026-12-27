// Brevo exécute {{ }}, {% %} et {# #} dans l'objet et le corps d'un email. Un visiteur ne doit pas pouvoir en écrire.
// Lancer : node plugins/ottho-site/tests/accolades.mjs. Brevo est simulé, aucun email ne part.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const OUTIL = join(dirname(fileURLToPath(import.meta.url)), "..", "outils", "gabarits.mjs");
const BALISE = /\{[{%#]|[}%#]\}/;
let total = 0;
const cas = async (nom, f) => { try { await f(); total++; } catch (e) { console.error(`ÉCHEC : ${nom}`); throw e; } };

/** La fonction telle que l'élève la reçoit : posée par gabarits.mjs, dans les deux modes. */
async function poser(mode, route) {
  const dossier = mkdtempSync(join(tmpdir(), "ottho-accolades-"));
  mkdirSync(join(dossier, ".ottho"));
  writeFileSync(join(dossier, ".ottho", "profil.json"), JSON.stringify({ mode, projet: { nom: "Atelier Témoin" } }));
  for (const commande of ["base", "formulaire"]) {
    const r = spawnSync(process.execPath, [OUTIL, commande], { cwd: dossier, encoding: "utf8" });
    assert.equal(r.status, 0, r.stdout + r.stderr);
  }
  const essais = spawnSync(process.execPath, ["--test"], { cwd: join(dossier, "site"), encoding: "utf8", env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
  assert.equal(essais.status, 0, essais.stdout);
  return (await import(pathToFileURL(join(dossier, "site", "api", `${route}.js`)))).default;
}

Object.assign(process.env, { BREVO_API_KEY: "cle-de-test-sans-valeur", DESTINATAIRE: "eleve@example.com", EXPEDITEUR: "expediteur@example.com" });
let recus = [];
globalThis.fetch = async (_, o) => { recus.push(JSON.parse(o.body)); return Response.json({}, { status: 201 }); };
let ip = 0;
const demander = (fonction, corps) => { recus = []; return fonction.fetch(new Request("https://exercice.test/api/x", { method: "POST", headers: { "content-type": "application/json", host: "exercice.test", "x-forwarded-for": `192.0.2.${++ip}` }, body: JSON.stringify(corps) })); };

const PIEGES = ["{{ contact.EMAIL }}", "{% if x %}", "{# note #}", "{{{x}}}", "{{", "}}", "{%", "{\u0000{ x }\u0000}", "{%%}"];
for (const [mode, route, bonne, champs] of [
  ["entrainement", "revendeur", { nom: "Zoé", etablissement: "Café", type: "café", ville: "Lyon", email: "zoe@example.com", message: "Bonjour" }, ["nom", "etablissement", "ville", "message"]],
  ["reel", "contact", { nom: "Zoé", email: "zoe@example.com", message: "Bonjour" }, ["nom", "message"]],
]) {
  const fonction = await poser(mode, route);
  await cas(`${mode} : aucune balise de Brevo ne passe, dans aucun champ`, async () => {
    for (const champ of champs) for (const piege of PIEGES) {
      assert.equal((await demander(fonction, { ...bonne, [champ]: `a ${piege} b` })).status, 200, `${champ} ${piege}`);
      const { subject, htmlContent, textContent, replyTo } = recus[0];
      for (const [ou, v] of Object.entries({ subject, htmlContent, textContent, repondre: replyTo.name })) assert.ok(!BALISE.test(v), `${champ}, ${ou} : ${v}`);
    }
  });
  await cas(`${mode} : une adresse email avec une balise est refusée`, async () => {
    const r = await demander(fonction, { ...bonne, email: "{{contact.EMAIL}}@example.com" });
    assert.equal(r.status, 400);
    assert.deepEqual((await r.json()).champs, ["email"]);
    assert.equal(recus.length, 0);
  });
  await cas(`${mode} : le texte reste lisible, et une accolade seule ne change pas`, async () => {
    await demander(fonction, { ...bonne, message: "{{ prix }} et {menthe} à 100%" });
    assert.ok(recus[0].textContent.includes("{ { prix } } et {menthe} à 100%"));
  });
  await cas(`${mode} : un message à la longueur permise passe encore`, async () => {
    assert.equal((await demander(fonction, { ...bonne, message: "{".repeat(1500) })).status, 200);
  });
}

console.log(`accolades : ${total} cas réussis`);
