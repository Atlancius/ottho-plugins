// Outil d'état, joué dans de vrais dossiers temporaires. Lancé par tests/check.mjs.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const OUTIL = fileURLToPath(new URL("../plugins/ottho-marketing/socle/ottho.mjs", import.meta.url));

export function lancer(verifier) {
  const base = mkdtempSync(join(tmpdir(), "ottho-etat-"));
  const dossier = (nom) => { const d = join(base, nom); mkdirSync(d, { recursive: true }); return d; };
  const jouer = (cwd, ...args) => {
    const r = spawnSync(process.execPath, [OUTIL, ...args], { cwd, encoding: "utf8" });
    try { return { code: r.status, ...JSON.parse(r.stdout) }; } catch { return { code: r.status, erreur: r.stderr }; }
  };
  const profil = (d) => JSON.parse(readFileSync(join(d, ".ottho", "profil.json"), "utf8"));

  // Pages du plugin
  const brut = (...args) => spawnSync(process.execPath, [OUTIL, ...args], { cwd: base, encoding: "utf8" });
  const ouverture = brut("ouvrir").stdout;
  verifier(ouverture.includes("# Mener l'assistant") && ouverture.includes("# Règles du plugin") && ouverture.includes('"mode": null'), "pages : ouvrir donne la conduite, les règles et l'état");
  verifier(!ouverture.includes("${CLAUDE_PLUGIN_ROOT}") && ouverture.length < 28000, `pages : chemins remplacés, sortie sous la limite d'affichage (${ouverture.length} caractères)`);
  verifier(brut("page", "references/images.md").status === 0 && brut("page", "../../README.md").status === 2 && brut("page", "parcours.json").status === 2, "pages : seulement les pages du plugin");

  // Entraînement
  const e = dossier("natura-fizz");
  verifier(jouer(e, "lire").mode === null, "état : dossier neuf, mode inconnu");
  verifier(!existsSync(join(e, ".ottho")), "état : lire n'écrit rien");
  verifier(jouer(e, "demarrer", "entrainement").mode === "entrainement" && profil(e).projet.fictif, "état : entraînement démarré sur Natura Fizz");
  verifier(jouer(e, "demarrer", "reel").code === 2 && profil(e).mode === "entrainement", "état : un dossier d'entraînement ne devient pas réel");
  verifier(jouer(e, "profil", "mode=reel").code === 2, "état : le mode ne se change pas par le profil");
  verifier(jouer(e, "profil", "personne.niveau=debutant", "outils.en_place=buffer|brevo").code === 0 && profil(e).outils.en_place.length === 2, "état : profil rempli");
  verifier(jouer(e, "profil", "personne.niveau=code").code === 2, "état : valeur déjà remplie protégée");
  verifier(jouer(e, "profil", "personne.niveau=code", "--accord").code === 0, "état : valeur changée avec accord");
  verifier(jouer(e, "profil", "personne.niveau=expert", "--accord").code === 2, "état : valeur hors schéma refusée");
  for (const voie of ["google", "export"]) verifier(jouer(e, "profil", `outils.statistiques=${voie}`, "--accord").code === 0, `état : statistiques « ${voie} » admises`);
  verifier(jouer(e, "profil", `outils.images=sk-${"a".repeat(24)}`, "--accord").code === 2, "état : secret refusé");
  jouer(e, "noter", "panel", "en_cours", "client1_peur=l'apéro, \"trop sucré\"");
  jouer(e, "noter", "panel", "en_cours", "client1_fuite=100 % healthy");
  const reprise = jouer(e, "lire");
  verifier(reprise.en_cours?.etape === "panel" && Object.keys(reprise.en_cours.reponses).length === 2, "état : reprise d'une étape en cours avec ses réponses");
  verifier(jouer(join(e), "noter", "panel", "fait").code === 0 && jouer(e, "lire").en_cours === null, "état : étape terminée");
  jouer(e, "noter", "panel", "a_faire");
  jouer(e, "noter", "panel", "en_cours");
  verifier(Object.keys(jouer(e, "lire").en_cours.reponses).length === 0, "état : recommencer efface les réponses");
  verifier(jouer(e, "noter", "inconnue", "fait").code === 2, "état : étape inconnue refusée");
  mkdirSync(join(e, "site"));
  verifier(jouer(join(e, "site"), "lire").mode === "entrainement", "état : profil trouvé depuis un sous-dossier");

  // Champ inconnu et profil illisible
  writeFileSync(join(e, ".ottho", "profil.json"), JSON.stringify({ ...profil(e), autre_plugin: { a: 1 } }));
  jouer(e, "profil", "personne.prenom=Lou");
  verifier(profil(e).autre_plugin?.a === 1, "état : champ inconnu conservé");
  const c = dossier("casse");
  mkdirSync(join(c, ".ottho"));
  writeFileSync(join(c, ".ottho", "profil.json"), "{ mode");
  verifier(jouer(c, "lire").mode === "entrainement", "état : profil illisible lu comme entraînement");

  // Vrai projet
  const r = dossier("mon-projet");
  verifier(jouer(r, "demarrer", "reel", "nom=Atelier Lou").mode === "reel" && profil(r).projet.nom === "Atelier Lou", "état : vrai projet démarré");
  verifier(!/natura|fizz|soda|#0B3B2E/i.test(readFileSync(join(r, ".ottho", "profil.json"), "utf8")), "état : aucun reste de Natura Fizz dans un profil réel");
  verifier(jouer(r, "melange").propre === true, "mélange : dossier propre");
  writeFileSync(join(r, "reemploi.md"), "Vu avec Natura Fizz\n");
  verifier(jouer(r, "melange").propre === true, "mélange : le carnet est ignoré");
  writeFileSync(join(r, "page.html"), "<p>ok</p>\n<style>a{color:#0b3b2e}</style>\n");
  const m = jouer(r, "melange");
  verifier(m.code === 1 && m.traces[0]?.fichier === "page.html" && m.traces[0]?.ligne === 2, "mélange : couleur de Natura Fizz trouvée, fichier et ligne");
  const s = dossier("copie");
  writeFileSync(join(s, "brief.md"), "# Natura Fizz\n");
  verifier(jouer(s, "demarrer", "reel").code === 2 && !existsSync(join(s, ".ottho")), "état : pas de vrai projet dans un dossier d'exercice");
  verifier(jouer(homedir(), "demarrer", "entrainement").code === 2, "état : dossier personnel refusé");

  // Reprise d'un avancement de la version 2
  const a = dossier("ancien");
  mkdirSync(join(a, ".marketing"));
  writeFileSync(join(a, ".marketing", "etat.json"), JSON.stringify({ version: 2, activite: "coach sportif", etapes: { positionnement: "fait", buffer: "fait" }, outils: { images: "article", email: "brevo" }, skills_perso: { voix: "ma-voix" } }));
  verifier(jouer(a, "lire").ancien_etat?.activite === "coach sportif", "état : ancien avancement signalé");
  const repris = jouer(a, "demarrer", "reel");
  verifier(repris.etapes?.publication === "fait" && profil(a).ton.skill_voix === "ma-voix" && profil(a).activite.phrase === "coach sportif", "état : ancien avancement repris, étape buffer devenue publication");
  jouer(a, "noter", "panel", "fait");
  const etat = JSON.parse(readFileSync(join(a, ".marketing", "etat.json"), "utf8"));
  verifier(etat.version === 3 && etat.etapes.publication === "fait" && !("buffer" in etat.etapes) && etat.activite === "coach sportif", "état : passage en version 3 sans perte");
}
