// La voie « Aucun des deux » : ni Buffer ni Treg, et aucun skill ne réclame un compte.
// Lancer : node plugins/ottho-marketing/tests/sans-compte.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN = join(dirname(fileURLToPath(import.meta.url)), "..");
const skill = (nom) => readFileSync(join(PLUGIN, "skills", nom, "SKILL.md"), "utf8");
const VOIE = "« Aucun des deux »";
let total = 0;
const cas = (nom, f) => { try { f(); total++; } catch (e) { console.error(`ÉCHEC : ${nom}`); throw e; } };

// L'état, avec les commandes écrites dans start
const dossier = mkdtempSync(join(tmpdir(), "ottho-sans-compte-"));
const ottho = (...args) => {
  const r = spawnSync(process.execPath, [join(PLUGIN, "socle", "ottho.mjs"), ...args], { cwd: dossier, encoding: "utf8" });
  assert.equal(r.stderr, "", r.stderr);
  return { code: r.status, ...JSON.parse(r.stdout) };
};
cas("la commande de start enregistre le choix, le profil reste valide", () => {
  const commande = skill("start").match(/`OTTHO (noter publication saute voie="aucun")`/);
  assert.ok(commande, "start n'enregistre pas la voie");
  ottho("demarrer", "reel");
  for (const e of ["positionnement", "panel", "voix", "calendrier", "blog"]) ottho("noter", e, "fait");
  assert.equal(ottho("lire").prochaine, "publication");
  assert.equal(ottho("noter", "publication", "saute", "voie=aucun").code, 0);
  const etat = ottho("lire");
  assert.equal(etat.profil.outils.publication, null);
  assert.equal(etat.etapes.publication, "saute");
  assert.equal(etat.prochaine, "diffuser", "l'étape Buffer et Treg est encore proposée");
  assert.equal(ottho("profil", "outils.email=texte").code, 0);
});
cas("changer d'avis marche dans les deux sens", () => {
  assert.equal(ottho("profil", "outils.publication=buffer", "outils.statistiques=buffer").code, 0);
  ottho("noter", "publication", "a_faire");
  assert.equal(ottho("lire").prochaine, "publication");
  assert.equal(ottho("profil", "outils.publication=null", "outils.statistiques=null", "--accord").code, 0);
  ottho("noter", "publication", "saute", "voie=aucun");
  const { profil, etapes } = ottho("lire");
  assert.deepEqual([profil.outils.publication, profil.outils.statistiques, etapes.publication], [null, null, "saute"]);
});

// Les textes
cas("« Tes posts » a quatre réponses, dont « Aucun des deux » et sa suite", () => {
  const options = skill("start").match(/\*\*Question, `Tes posts`\*\*.*\n((?:- .*\n)+)/)[1].trim().split("\n");
  assert.equal(options.length, 4);
  assert.match(options[3], /^- Aucun des deux : .*posts\.md.*à la main.*chiffres dans chaque réseau/);
});
cas("la règle commune interdit de réclamer un compte", () => {
  const regles = readFileSync(join(PLUGIN, "references", "regles.md"), "utf8");
  assert.match(regles, /`outils\.publication` vide et étape `publication` à `saute`/);
  assert.match(regles, /Ne réclame ni compte, ni branchement, ni `buffer\.json`, ni `treg\.json`/);
});
cas("diffuser, routine et bilan ont leur voie sans compte", () => {
  for (const nom of ["diffuser", "routine", "bilan"]) assert.ok(skill(nom).includes(VOIE), `${nom} ignore la voie`);
  assert.match(skill("diffuser"), /## \d+\. La sortie, vrai projet sans Buffer ni Treg\n[\s\S]*?posts\.md/);
  assert.match(skill("routine"), /Étape 6, voie Treg, voie « Aucun des deux » ou entraînement :\n\n```text\n6\. Écris les posts dans [^\n]*posts\.md\.\n   N'appelle ni Treg ni Buffer\./);
  assert.match(skill("bilan"), /\*\*Voie « Aucun des deux »\*\*[^\n]*Ne réclame ni Buffer ni Treg/);
});
cas("programmer ne dépend ni de Buffer ni de Treg", () => assert.doesNotMatch(skill("programmer"), /buffer|treg/i));

console.log(`ottho-marketing : ${total} contrôles réussis.`);
