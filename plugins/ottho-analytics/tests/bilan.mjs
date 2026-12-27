// Tests de la lecture, des totaux et des écarts. Lancer : node plugins/ottho-analytics/tests/bilan.mjs [dossier natura-fizz du pack]
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "bilan.mjs");
const dossier = mkdtempSync(join(tmpdir(), "ottho-bilan-"));
let total = 0;
const lancer = (args, cwd = dossier) => {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: "utf8" });
  assert.equal(r.stderr, "", r.stderr);
  return { code: r.status, ...JSON.parse(r.stdout) };
};
const cas = (nom, f) => { try { f(); total++; } catch (e) { console.error(`ÉCHEC : ${nom}`); throw e; } };
const ecrire = (nom, contenu, ou = dossier) => { mkdirSync(dirname(join(ou, nom)), { recursive: true }); writeFileSync(join(ou, nom), contenu); return nom; };
const refuse = (args, motif, cwd) => { const r = lancer(args, cwd); assert.equal(r.code, 2); assert.match(r.refus, motif); };
const chiffre = (r, cle) => r.chiffres.find((c) => c.cle === cle);
const jours = (mois, n, ligne) => Array.from({ length: n }, (_, i) => ligne(`${mois}-${String(i + 1).padStart(2, "0")}`, i + 1)).join("");

// Un petit site inventé. Mars : 10 visites Google par jour. Avril : la mesure baisse le 16, les clics montent, 3 essais le 10.
const GA4 = "date,canal,source,page_destination,sessions,temps_engagement_s,generate_lead\n";
ecrire("d/ga4.csv", GA4
  + jours("2026-03", 31, (d, j) => `${d},Recherche naturelle,google,/,10,60,${j === 5 ? 1 : 0}\n`)
  + jours("2026-04", 30, (d, j) => `${d},Recherche naturelle,google,/,${j < 16 ? 10 : 5},60,${j === 8 ? 1 : 0}\n`)
  + "2026-04-10,Direct,(direct),/contact,12,2,3\n2026-04-12,Réseaux sociaux,linkedin,/,4,50,0\n2026-04-13,Réseaux sociaux,LinkedIn,/,3,50,0\n");
ecrire("d/search-console.csv", "date,requete,page,clics,impressions,position\n"
  + jours("2026-03", 31, (d) => `${d},"pain, levain",/pain,12,100,4\n`)
  + jours("2026-04", 28, (d, j) => `${d},"pain, levain",/pain,${j === 1 ? 0 : 1},${j === 1 ? 300 : 100},${j === 1 ? 2 : 6}\n${d},four à bois,/four,14,200,12\n`));
ecrire("d/demandes-crm.csv", "date,source_declaree\n2026-03-05,Google\n2026-04-08,Google\n2026-04-20,LinkedIn\n");
ecrire("d/buffer-posts.csv", "date,reseau,impressions,reactions,commentaires,clics\n2026-03-02,LinkedIn,100,1,0,2\n2026-04-02,LinkedIn,900,50,9,1\n2026-04-19,LinkedIn,200,3,1,20\n2026-04-05,Instagram,300,3,1,\n");

cas("contrôle : période, cases vides, sources et colonnes absentes", () => {
  const r = lancer(["controler", "d"]);
  const s = Object.fromEntries(r.sources.map((x) => [x.fichier, x]));
  assert.deepEqual([s["search-console.csv"].du, s["search-console.csv"].au], ["2026-03-01", "2026-04-28"]);
  assert.deepEqual(s["buffer-posts.csv"].cases_vides, { clics: 1 });
  assert.deepEqual(s["ga4.csv"].colonnes_absentes, ["inscriptions"]);
  assert.deepEqual(r.sources_absentes, ["brevo-campagnes.csv (Newsletter)"]);
});
cas("totaux et comparaison au mois d'avant", () => {
  const r = lancer(["mois", "d"]);
  assert.deepEqual([r.mois, r.avant], ["2026-04", "2026-03"]);
  assert.deepEqual([chiffre(r, "demandes").mois, chiffre(r, "demandes_ga4").mois], [2, 4]);
  assert.deepEqual([chiffre(r, "visites").mois, chiffre(r, "visites").avant, chiffre(r, "visites").pour_cent], [244, 310, -21]);
  assert.equal(chiffre(r, "clics_google").jusqu_au, "2026-04-28");
  assert.deepEqual(chiffre(r, "clics_google").par_jour, { mois: 15, avant: 12 });
});
cas("réactions et commentaires comptés par réseau", () => {
  const r = lancer(["mois", "d"]);
  assert.deepEqual([chiffre(r, "reactions_linkedin").mois, chiffre(r, "reactions_linkedin").avant, chiffre(r, "commentaires_linkedin").mois], [53, 1, 10]);
});
cas("petit nombre : pas de pourcentage", () => {
  const d = chiffre(lancer(["mois", "d"]), "demandes");
  assert.equal(d.pour_cent, null);
  assert.match(d.lecture, /petit nombre/);
});
cas("case vide et colonne absente : null, jamais zéro", () => {
  const r = lancer(["mois", "d"]);
  assert.equal(chiffre(r, "clics_instagram").mois, null);
  assert.equal(chiffre(r, "inscriptions").mois, null);
});
cas("mois d'avant hors du fichier : null, pas zéro", () => assert.equal(chiffre(lancer(["mois", "d", "mois=2026-03"]), "visites").avant, null));
cas("passage de janvier à décembre", () => {
  ecrire("an/demandes-crm.csv", "date\n2025-12-31\n2026-01-01\n2026-01-02\n");
  const d = chiffre(lancer(["mois", "an"]), "demandes");
  assert.deepEqual([d.mois, d.avant], [2, 1]);
});
cas("sans suivi des demandes : c'est dit", () => {
  ecrire("seul/ga4.csv", `${GA4}2026-04-01,Direct,(direct),/,3,60,1\n`);
  const r = lancer(["mois", "seul"]);
  assert.match(r.demandes_sans_suivi, /non disponible/);
  assert.match(r.peu_de_visites, /200/);
  assert.deepEqual(lancer(["ecarts", "seul"]).ecarts.map((e) => e.ecart), ["fin"]);
});

cas("les huit écarts : un constat et une question, sans l'explication", () => {
  const r = lancer(["ecarts", "d"]);
  assert.deepEqual(r.ecarts.map((e) => e.ecart), ["demandes", "google", "pics", "noms", "courtes", "posts", "fin", "petits"]);
  for (const e of r.ecarts) assert.match(e.question, /\?$/);
  assert.doesNotMatch(JSON.stringify(r.ecarts), /2026-|essai|équipe|bandeau|linkedin/);
});
cas("aucun écart quand rien ne cloche", () => {
  ecrire("ok/ga4.csv", GA4 + jours("2026-03", 31, (d) => `${d},Direct,(direct),/,5,60,0\n`) + jours("2026-04", 30, (d) => `${d},Direct,(direct),/,5,60,0\n`));
  assert.deepEqual(lancer(["ecarts", "ok"]).ecarts, []);
  refuse(["creuser", "ok", "ecart=demandes"], /aucun écart/);
});
cas("deux niveaux d'indice", () => {
  const un = lancer(["creuser", "d", "ecart=demandes"]), deux = lancer(["creuser", "d", "ecart=demandes", "niveau=2"]);
  assert.deepEqual(un.jour_par_jour.find((j) => j.jour === "2026-04-10"), { jour: "2026-04-10", google_analytics: 3, suivi: 0 });
  assert.ok(!("jour_le_plus_different" in un));
  assert.deepEqual([deux.jour_le_plus_different.jour, deux.jour_le_plus_different.ou[0].page], ["2026-04-10", "/contact"]);
  assert.deepEqual(lancer(["creuser", "d", "ecart=noms", "niveau=2"]).ecritures[0].map((x) => x.visites), [4, 3]);
  refuse(["creuser", "d", "ecart=lune"], /choisis demandes/);
  refuse(["creuser", "d", "ecart=noms", "niveau=3"], /niveau=1 ou niveau=2/);
});
cas("position moyenne pondérée par les affichages", () => {
  const r = lancer(["recherches", "d"]);
  assert.deepEqual([r.au_bord_de_la_premiere_page[0].requete, r.au_bord_de_la_premiere_page[0].position], ["four à bois", 12]);
  assert.equal(r.les_plus_affichees.find((x) => x.requete === "pain, levain").position, 5.6);
});
cas("position absente ou exportée à zéro : ignorée, jamais une première place", () => {
  ecrire("zero/recherches.csv", "date,requete,clics,impressions,position\n2026-04-01,brioche,0,100,12\n2026-04-02,brioche,0,100,0\n2026-04-03,brioche,0,100,\n2026-04-01,tarte,0,300,0\n");
  const r = lancer(["recherches", "zero"]), position = (q) => r.les_plus_affichees.find((x) => x.requete === q).position;
  assert.deepEqual([position("brioche"), position("tarte")], [12, null]);
  assert.deepEqual(r.bien_placees_peu_cliquees, []);
  assert.deepEqual(r.au_bord_de_la_premiere_page.map((x) => x.requete), ["brioche"]);
});
cas("recherches exportées à part : lues, jamais ajoutées aux totaux", () => {
  ecrire("part/search-console.csv", "date,clics,impressions\n2026-04-01,9,90\n");
  refuse(["recherches", "part"], /requete et position/);
  ecrire("part/recherches.csv", "date,requete,clics,impressions,position\n2026-04-01,pain,4,50,11\n");
  assert.equal(lancer(["recherches", "part"]).au_bord_de_la_premiere_page[0].requete, "pain");
  assert.equal(chiffre(lancer(["mois", "part"]), "clics_google").mois, 9);
});

cas("fichiers abîmés ou incomplets", () => {
  const avec = (contenu, motif, nom = "ga4.csv") => { ecrire(`x/${nom}`, contenu); refuse(["controler", "x"], motif); ecrire(`x/${nom}`, `${GA4}2026-04-01,Direct,(direct),/,3,60,1\n`); };
  refuse(["controler", "absent"], /Dossier introuvable/);
  mkdirSync(join(dossier, "rien")); refuse(["controler", "rien"], /Aucun fichier reconnu/);
  avec("", /est vide/);
  avec(GA4, /aucune ligne/);
  avec("date,canal,sessions\n2026-04-01,Direct,3\n", /manquante\(s\) : source/);
  avec(`${GA4}2026-04-01,Direct,(direct),/\n`, /4 colonnes à la ligne 2, 7 attendues/);
  avec(`${GA4}2026-04-01,"Direct,(direct),/,3,60,1\n`, /jamais fermé/);
  avec(`${GA4}2026-04-31,Direct,(direct),/,3,60,1\n`, /n'est pas une date/);
  avec(`${GA4}2026-04-01,Direct,(direct),/,trois,60,1\n`, /ligne 2 : « trois » n'est pas un nombre/);
  avec(`${GA4}2026-04-01,Direct,(direct),/,"1,234",60,1\n`, /ambigu/);
  avec(Buffer.from("PK\u0003\u0004\u0000\u0000"), /classeur/);
  ecrire("x/ga4-FICTIF.csv", GA4); refuse(["controler", "x"], /une seule des deux/);
});
cas("mois demandé absent ou mal écrit", () => {
  refuse(["mois", "d", "mois=2026-09"], /Aucune ligne pour 2026-09/);
  refuse(["mois", "d", "mois=avril"], /AAAA-MM/);
});

// Le bilan écrit
const bilan = (demandes, plus = "") => `# Bilan inventé, avril 2026\n\n## Trois chiffres prouvés\n\n| Chiffre | Avril | Mars | Preuve |\n|---|---|---|---|\n| Demandes | ${demandes} | 1 | demandes-crm.csv |\n| Visites | 244 | 310 | ga4.csv |\n| Clics Google | 419 | 372 | search-console.csv |\n\n## Ma décision\n\nUne.\n\n## Ce que je refuse de conclure\n\nUne.\n${plus}`;
cas("bilan : les demandes du suivi, pas celles de Google Analytics", () => {
  ecrire("b.md", bilan(2));
  assert.deepEqual(lancer(["verifier", "b.md", "d"]), { code: 0, fichier: "b.md", mois: "2026-04", complet: true, manque: [], a_revoir: [] });
  ecrire("b.md", bilan(4));
  assert.match(lancer(["verifier", "b.md", "d"]).manque[0], /en compte 2/);
});
cas("bilan : preuve, chiffre introuvable, partie vide, tiret long", () => {
  ecrire("b.md", bilan(2, "\n\u2014\n").replace("| 244 |", "| 999 |").replace("search-console.csv", "mon idée").replace("## Ma décision\n\nUne.", "## Ma décision\n"));
  const r = lancer(["verifier", "b.md", "d"]);
  assert.equal(r.manque.length, 3);
  assert.match(r.a_revoir[0], /999/);
});

// Les deux modes et la conversion d'un export
const mode = (nom) => { const ou = join(dossier, `mode-${nom}`); ecrire(".ottho/profil.json", JSON.stringify({ version: 1, mode: nom, projet: { nom: "x", fictif: nom !== "reel" } }), ou); return ou; };
const reel = mode("reel"), exercice = mode("entrainement");
cas("jamais de fichier fictif en vrai projet, ni l'inverse", () => {
  for (const ou of [reel, exercice]) for (const nom of ["v/ga4.csv", "f/ga4-FICTIF.csv"]) ecrire(nom, `${GA4}2026-04-01,Direct,(direct),/,3,60,1\n`, ou);
  refuse(["controler", "f"], /inventées pour l'exercice/, reel);
  refuse(["controler", "v"], /seuls les fichiers -FICTIF/, exercice);
  assert.equal(lancer(["controler", "v"], reel).code, 0);
  assert.equal(lancer(["controler", "f"], exercice).code, 0);
  refuse(["convertir", "ga4", "v/ga4.csv", "date=date"], /déjà prêts/, exercice);
});
cas("export converti : commentaires, dates, point-virgule, valeur fixe", () => {
  ecrire("e1.csv", "# ----\n# Rapport\n\nJour;Vues;Ouvertures du lien\n20260301;1 200;4\n01/04/2026;300;\n", reel);
  const r = lancer(["convertir", "buffer-posts", "e1.csv", "date=Jour", "impressions=Vues", "clics=Ouvertures du lien", "reseau==LinkedIn"], reel);
  assert.deepEqual(r, { code: 0, ecrit: "analytics/donnees/buffer-posts.csv", lignes: 2, mois: ["2026-03", "2026-04"] });
  assert.equal(readFileSync(join(reel, "analytics/donnees/buffer-posts.csv"), "utf8"), "date,reseau,impressions,clics\n2026-03-01,LinkedIn,1200,4\n2026-04-01,LinkedIn,300,\n");
});
cas("un mois déjà présent n'est remplacé que sur demande", () => {
  ecrire("e2.csv", "Jour,Vues,C\n2026-04-02,500,5\n", reel);
  const args = ["convertir", "buffer-posts", "e2.csv", "date=Jour", "impressions=Vues", "clics=C", "reseau==LinkedIn"];
  refuse(args, /contient déjà 2026-04/, reel);
  assert.equal(lancer([...args, "--remplacer"], reel).lignes, 2);
  assert.match(readFileSync(join(reel, "analytics/donnees/buffer-posts.csv"), "utf8"), /2026-03-01,LinkedIn,1200,4\n2026-04-02,LinkedIn,500,5\n$/);
});
cas("export sans date, champ inconnu, colonne oubliée", () => {
  ecrire("e3.csv", "Canal,Visites\nDirect,12\n", reel);
  refuse(["convertir", "ga4", "e3.csv", "canal=Canal", "source=Canal", "sessions=Visites"], /mois=AAAA-MM/, reel);
  refuse(["convertir", "ga4", "e3.csv", "mois=2026-04", "sessions=Visites"], /canal, source/, reel);
  refuse(["convertir", "ga4", "e3.csv", "mois=2026-04", "visites=Visites"], /Champ inconnu visites/, reel);
  assert.equal(lancer(["convertir", "ga4", "e3.csv", "mois=2026-04", "canal=Canal", "source=Canal", "sessions=Visites"], reel).lignes, 1);
});

// Les fichiers du pack de l'élève, si leur dossier est donné
const pack = process.argv[2];
if (pack) {
  const copie = join(dossier, "pack"), D = "donnees/analytics";
  cpSync(join(pack, "donnees"), join(copie, "donnees"), { recursive: true });
  const paire = (r, cle) => { const c = chiffre(r, cle); return [c.avant, c.mois]; };
  cas("pack : octobre et septembre", () => {
    const r = lancer(["mois", D], copie);
    assert.equal(r.mois, "2026-10");
    assert.deepEqual(["demandes", "demandes_ga4", "visites", "clics_google", "inscriptions", "affichages_linkedin", "affichages_instagram", "reactions_linkedin", "reactions_instagram", "clics_newsletter"].map((c) => paire(r, c)), [[8, 9], [5, 10], [362, 384], [240, 262], [18, 16], [1900, 7100], [5200, 5100], [53, 270], [289, 320], [65, 75]]);
    assert.deepEqual(chiffre(r, "clics_google").par_jour, { mois: 9, avant: 8 });
    assert.deepEqual(r.visites_par_canal.find((c) => c.nom === "Recherche naturelle"), { nom: "Recherche naturelle", mois: 118, avant: 151 });
  });
  cas("pack : août", () => {
    const r = lancer(["mois", D, "mois=2026-09"], copie);
    assert.deepEqual(["demandes", "demandes_ga4", "visites", "clics_google"].map((c) => paire(r, c)[0]), [5, 3, 277, 210]);
  });
  cas("pack : tous les pièges sont signalés, aucun n'est expliqué", () => {
    const r = lancer(["ecarts", D], copie);
    assert.deepEqual(r.ecarts.map((e) => e.ecart), ["demandes", "google", "pics", "noms", "courtes", "posts", "fin", "petits"]);
    assert.deepEqual(lancer(["creuser", D, "ecart=pics"], copie).jours.filter((j) => j.canal === "Direct").map((j) => [j.jour, j.visites]), [["2026-09-15", 41], ["2026-10-06", 27], ["2026-10-07", 15]]);
    assert.equal(lancer(["creuser", D, "ecart=demandes", "niveau=2"], copie).jour_le_plus_different.demandes, 4);
  });
  cas("pack : les deux occasions", () => {
    const r = lancer(["recherches", D], copie), a = r.au_bord_de_la_premiere_page[0], b = r.bien_placees_peu_cliquees[0];
    assert.deepEqual([a.requete, a.affichages, a.position, a.clics], ["mocktail framboise sans alcool", 480, 11.4, 7]);
    assert.deepEqual([b.requete, b.affichages, b.position, b.clics], ["boisson mangue passion", 905, 3.6, 9]);
  });
}
console.log(`ottho-analytics : ${total} contrôles réussis${pack ? ", pack compris" : " (pack non fourni : 4 contrôles sautés)"}.`);
