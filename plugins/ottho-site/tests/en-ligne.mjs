// La relecture du site publié : un en-tête `noindex` ajouté par Vercel ne prouve rien sur l'adresse courte.
// Lancer : node plugins/ottho-site/tests/en-ligne.mjs
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "..", "outils", "controle.mjs");
let total = 0;
const cas = async (nom, f) => { try { await f(); total++; } catch (e) { console.error(`ÉCHEC : ${nom}`); throw e; } };

/** Un site publié. `ajoute` : l'hébergeur pose lui-même `x-robots-tag: noindex`, comme Vercel sur ses adresses longues. */
async function relire({ mode, robots, reglage, ajoute, sansDossier }) {
  const dossier = mkdtempSync(join(tmpdir(), "ottho-en-ligne-"));
  mkdirSync(join(dossier, ".ottho"));
  mkdirSync(join(dossier, "site"));
  writeFileSync(join(dossier, ".ottho", "profil.json"), JSON.stringify({ mode }));
  const html = `<!doctype html><html lang="fr"><head><title>Essai</title>${robots ? '<meta name="robots" content="noindex">' : ""}</head><body>${mode === "entrainement" ? "<p>Marque fictive, exercice de formation</p>" : ""}<h1>Essai</h1></body></html>`;
  if (!sansDossier) writeFileSync(join(dossier, "site", "index.html"), html);
  if (reglage) writeFileSync(join(dossier, "site", "vercel.json"), JSON.stringify({ headers: [{ source: "/(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }] }));
  const serveur = createServer((q, r) => {
    const trouvee = ["/", "/index.html"].includes(q.url);
    r.writeHead(trouvee ? 200 : 404, { "content-type": "text/html", ...((ajoute || reglage) && { "x-robots-tag": "noindex" }) });
    r.end(trouvee ? html : "absente");
  });
  await new Promise((ok) => serveur.listen(0, "127.0.0.1", ok));
  try {
    const sortie = await new Promise((ok) => execFile(process.execPath, [SCRIPT, "en-ligne", `http://127.0.0.1:${serveur.address().port}/`], { cwd: dossier }, (_, s) => ok(s)));
    return JSON.parse(sortie).controles.find((c) => /noindex/.test(c.controle));
  } finally { serveur.close(); }
}

await cas("entraînement : en-tête posé par l'hébergeur seul, le contrôle le dit", async () => {
  const c = await relire({ mode: "entrainement", robots: true, reglage: false, ajoute: true });
  assert.equal(c.ok, false);
  assert.match(c.a_corriger.join(" "), /vercel\.json/);
});
await cas("entraînement : en-tête réglé dans vercel.json, contrôle vert", async () => {
  assert.equal((await relire({ mode: "entrainement", robots: true, reglage: true, ajoute: true })).ok, true);
});
await cas("vrai projet : l'adresse longue de Vercel est reconnue, le site n'est pas accusé", async () => {
  const c = await relire({ mode: "reel", robots: false, reglage: false, ajoute: true });
  assert.equal(c.ok, false);
  assert.match(c.a_corriger.join(" "), /Settings, Domains/);
});
await cas("vrai projet : noindex resté dans vercel.json, la cause est nommée", async () => {
  const c = await relire({ mode: "reel", robots: false, reglage: true, ajoute: false });
  assert.match(c.a_corriger.join(" "), /encore dans vercel\.json/);
});
await cas("vrai projet : rien nulle part, contrôle vert", async () => {
  assert.equal((await relire({ mode: "reel", robots: false, reglage: false, ajoute: false })).ok, true);
});
await cas("lancé hors du dossier du site : l'en-tête reçu suffit, rien n'est inventé", async () => {
  assert.equal((await relire({ mode: "entrainement", robots: true, ajoute: true, sansDossier: true })).ok, true);
});

console.log(`en-ligne : ${total} cas réussis`);
