// Les mesures d'une page : ce que le code voit, ce que l'écran voit, et les mêmes outils pour l'avant et l'après.
// Lancer : node plugins/ottho-design/tests/mesures.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN = join(dirname(fileURLToPath(import.meta.url)), "..");
const dossier = mkdtempSync(join(tmpdir(), "ottho-mesures-"));
let total = 0;
const cas = (nom, f) => { try { f(); total++; } catch (e) { console.error(`ÉCHEC : ${nom}`); throw e; } };
const lancer = (outil, args, options = []) => {
  const r = spawnSync(process.execPath, [...options, join(PLUGIN, "outils", outil), ...args], { cwd: dossier, encoding: "utf8" });
  return { code: r.status, brut: r.stdout, ...JSON.parse(r.stdout) };
};
/** Le texte d'une partie d'un skill, de son titre au titre suivant. */
const partie = (skill, titre) => {
  const texte = readFileSync(join(PLUGIN, "skills", skill, "SKILL.md"), "utf8");
  const debut = texte.indexOf(`\n## ${titre}`);
  assert.ok(debut >= 0, `${skill} : partie « ${titre} » absente`);
  const fin = texte.indexOf("\n## ", debut + 4);
  return texte.slice(debut, fin < 0 ? undefined : fin);
};

// Une page aux couleurs de la charte. L'accroche est jaune, et le fond papier vient d'une autre règle : 1,43 de contraste à l'écran.
mkdirSync(join(dossier, "design"));
writeFileSync(join(dossier, "DESIGN.md"), "# Charte\n\n## Les couleurs\n\n| Nom | Code | Rôle |\n|---|---|---|\n| Encre | #13241C | texte |\n| Papier | #F6F1E6 | fond |\n| Citron | #F2CB3D | aplat |\n\n## Les polices\n\n| Police | Usage |\n|---|---|\n| Georgia | tout |\n");
const page = (accroche) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Essai</title><style>
:root{--encre:#13241C;--papier:#F6F1E6;--citron:#F2CB3D}
body{margin:0;background:var(--papier);color:var(--encre);font-family:Georgia,serif}
.accroche{color:var(${accroche})}
</style></head><body><main><h1>Citron</h1><p class="accroche">Un citron pressé, des bulles fines.</p><p>Une phrase lisible pour comparer.</p></main></body></html>`;
writeFileSync(join(dossier, "design", "pale.html"), page("--citron"));
writeFileSync(join(dossier, "design", "lisible.html"), page("--encre"));

cas("comparer : « conforme » ne parle pas pour l'écran", () => {
  const r = lancer("charte.mjs", ["comparer", "design/pale.html"]);
  assert.equal(r.conforme, true, "la lecture du code seule ne voit pas ce texte pâle");
  assert.match(r.reste_a_mesurer ?? "", /contrastes à l'écran.*regard\.mjs design\/pale\.html/s);
  // Dit juste après « conforme », avant toute liste vide.
  const cles = Object.keys(JSON.parse(r.brut));
  assert.equal(cles.indexOf("reste_a_mesurer"), cles.indexOf("conforme") + 1);
  assert.ok(!("contrastes_faibles" in r), "une liste vide sans précision se lit « zéro texte trop pâle »");
});

const vu = lancer("regard.mjs", ["design/pale.html"]);
const navigateur = !/Aucun navigateur|Node est trop ancien/.test(vu.refus ?? "");
if (navigateur) {
  cas("regard : un seul chiffre par page, le même texte compté une fois en grand et au téléphone", () => {
    assert.equal(vu.refus, undefined, vu.refus);
    assert.equal(vu.vues["1440"].textes_peu_lisibles.length, 1);
    assert.equal(vu.vues["390"].textes_peu_lisibles.length, 1);
    assert.equal(vu.textes_trop_pales, 1);
    assert.equal(lancer("regard.mjs", ["design/lisible.html"]).textes_trop_pales, 0);
  });
} else console.log(`Mesure à l'écran non testée : ${vu.refus}`);

cas("regard sans navigateur utilisable : jamais un zéro", () => {
  const r = lancer("regard.mjs", ["design/pale.html"], ["--no-experimental-websocket"]);
  assert.equal(r.code, 2);
  assert.equal(r.textes_trop_pales, "non mesuré");
});

cas("critique : le chiffre des textes trop pâles vient de l'écran", () => {
  const t = partie("critique", "2.");
  assert.match(t, /un seul chiffre par page/i);
  assert.match(t, /textes_trop_pales/);
  assert.match(t, /n'écris (?:jamais|pas) zéro/i);
});

cas("page : l'avant et l'après passent par les mêmes outils", () => {
  const t = partie("page", "3.");
  const mesurees = (outil) => [...t.matchAll(new RegExp(`${outil} (design/parfum-\\w+\\.html)`, "g"))].map((m) => m[1]).sort();
  const deux = ["design/parfum-apres.html", "design/parfum-avant.html"];
  assert.deepEqual(mesurees('charte\\.mjs" comparer'), deux);
  assert.deepEqual(mesurees('regard\\.mjs"'), deux);
  assert.match(t, /captures des deux pages/i);
});

cas("rendu du module : chaque chiffre vient du bon outil", () => {
  const t = partie("start", "5.");
  assert.match(t, /textes trop pâles/i);
  assert.match(t, /`textes_trop_pales` de `REGARD`/);
});

console.log(`mesures : ${total} cas réussis`);
