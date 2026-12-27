// Le contrôle avant mise en ligne : une valeur oubliée dans .env.example est signalée, jamais affichée.
// Lancer : node plugins/ottho-site/tests/avant.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "..", "outils", "controle.mjs");
// Fausses clés, montées en deux morceaux : ce fichier ne doit ressembler à aucun secret.
const BREVO = "xkeysib-" + "0".repeat(24);
const AUTRE = "valeur-" + "inventee-42";
let total = 0;
const cas = (nom, f) => { try { f(); total++; } catch (e) { console.error(`ÉCHEC : ${nom}`); throw e; } };

function controler(fichiers) {
  const dossier = mkdtempSync(join(tmpdir(), "ottho-avant-"));
  mkdirSync(join(dossier, ".ottho"));
  mkdirSync(join(dossier, "site"));
  writeFileSync(join(dossier, ".ottho", "profil.json"), JSON.stringify({ mode: "entrainement" }));
  writeFileSync(join(dossier, "site", "index.html"), "<!doctype html><html lang=\"fr\"><head><title>Essai</title></head><body><h1>Essai</h1></body></html>");
  for (const [nom, contenu] of Object.entries(fichiers)) writeFileSync(join(dossier, "site", nom), contenu);
  const sortie = spawnSync(process.execPath, [SCRIPT, "avant"], { cwd: dossier, encoding: "utf8" });
  const { controles } = JSON.parse(sortie.stdout);
  return { ligne: controles.find((c) => /Aucune clé/.test(c.controle)), tout: sortie.stdout + sortie.stderr };
}

cas("les trois noms sans valeur : contrôle vert", () => {
  assert.equal(controler({ ".env.example": "# Copie ce fichier\nBREVO_API_KEY=\nDESTINATAIRE=\nEXPEDITEUR=\n" }).ligne.ok, true);
  assert.equal(controler({ ".env.example": "BREVO_API_KEY=\"\"\r\nDESTINATAIRE= # ton adresse\r\n" }).ligne.ok, true);
});
cas("une clé Brevo dans .env.example : bloquée, fichier et variable nommés, valeur jamais affichée", () => {
  const { ligne, tout } = controler({ ".env.example": `BREVO_API_KEY=${BREVO}\nDESTINATAIRE=\n` });
  assert.equal(ligne.ok, false);
  assert.equal(ligne.bloquant, true);
  assert.equal(ligne.total, 1);
  assert.match(ligne.a_corriger[0], /\.env\.example : BREVO_API_KEY/);
  assert.ok(!tout.includes(BREVO));
});
cas("une clé d'une forme inconnue : trouvée par le nom de la variable", () => {
  const { ligne, tout } = controler({ ".env.example": `export BREVO_API_KEY = '${AUTRE}'\n` });
  assert.equal(ligne.ok, false);
  assert.match(ligne.a_corriger[0], /BREVO_API_KEY/);
  assert.ok(!tout.includes(AUTRE));
});
cas("une clé perdue dans un commentaire ou sous un autre nom : trouvée par sa forme", () => {
  for (const contenu of [`# ma clé : ${BREVO}\nBREVO_API_KEY=\n`, `DESTINATAIRE=${BREVO}\n`]) {
    const { ligne, tout } = controler({ ".env.example": contenu });
    assert.equal(ligne.ok, false);
    assert.match(ligne.a_corriger[0], /^\.env\.example/);
    assert.ok(!tout.includes(BREVO));
  }
});
cas("la vraie clé à sa place, dans .env.local : ce n'est pas une faute", () => {
  assert.equal(controler({ ".env.local": `BREVO_API_KEY=${BREVO}\n`, ".env.example": "BREVO_API_KEY=\n" }).ligne.ok, true);
});
cas("une clé dans un script : toujours trouvée, comme avant", () => {
  const { ligne, tout } = controler({ "formulaire.js": `const cle = "${BREVO}";\n` });
  assert.deepEqual(ligne.a_corriger, ["formulaire.js"]);
  assert.ok(!tout.includes(BREVO));
});

console.log(`avant : ${total} cas réussis`);
