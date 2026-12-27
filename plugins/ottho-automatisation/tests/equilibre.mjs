// Tests du calcul et des contrôles. Lancer : node plugins/ottho-automatisation/tests/equilibre.mjs [dossier natura-fizz du pack]
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "equilibre.mjs");
const dossier = mkdtempSync(join(tmpdir(), "ottho-equilibre-"));
let total = 0;
const lancer = (args, cwd = dossier) => {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: "utf8" });
  assert.equal(r.stderr, "", r.stderr);
  return { code: r.status, ...JSON.parse(r.stdout) };
};
const cas = (nom, f) => { try { f(); total++; } catch (e) { console.error(`ÉCHEC : ${nom}`); throw e; } };
const ecrire = (nom, contenu, ou = dossier) => { mkdirSync(dirname(join(ou, nom)), { recursive: true }); writeFileSync(join(ou, nom), contenu); return nom; };
const refuse = (args, motif, cwd) => { const r = lancer(args, cwd); assert.equal(r.code, 2); assert.match(r.refus, motif); };

// Le calcul
cas("3 bonnes tâches : 4, 2 et 3 semaines", () => {
  assert.equal(lancer(["calculer", "fois=5", "minutes=6", "creation=120"]).semaines, 4);
  assert.equal(lancer(["calculer", "fois=10", "minutes=3", "creation=60"]).semaines, 2);
  assert.equal(lancer(["calculer", "fois=1", "minutes=20", "creation=60"]).semaines, 3);
});
cas("tâche rare : 69 semaines, ou 67 avec la fréquence arrondie", () => {
  assert.equal(lancer(["calculer", "fois=2", "par=an", "minutes=90", "creation=240", "regle=variable"]).semaines, 69);
  const r = lancer(["calculer", "fois=0,04", "minutes=90", "creation=240", "regle=variable"]);
  assert.equal(r.semaines, 67);
  assert.equal(r.avis, "plus tard");
  assert.equal(r.outil, "à la main");
});
cas("jugement : pas de calcul, une personne garde la tâche", () => {
  const r = lancer(["calculer", "fois=1", "minutes=20", "creation=inconnu", "regle=jugement", "signal=contact"]);
  assert.deepEqual([r.semaines, r.avis, r.outil], [null, "non", "à la main"]);
});
cas("création inconnue : à compléter, jamais inventée", () => assert.equal(lancer(["calculer", "fois=1", "minutes=20"]).avis, "à compléter"));
cas("seuils 4 et 12", () => {
  assert.equal(lancer(["calculer", "fois=1", "minutes=10", "creation=41"]).avis, "oui, si elle te pèse");
  assert.equal(lancer(["calculer", "fois=1", "minutes=10", "creation=120"]).avis, "oui, si elle te pèse");
  assert.equal(lancer(["calculer", "fois=1", "minutes=10", "creation=121"]).avis, "plus tard");
});
cas("les trois outils", () => {
  const de = (signal) => lancer(["calculer", "fois=5", "minutes=6", "creation=120", `signal=${signal}`]).outil;
  assert.deepEqual([de("fiche"), de("contact"), de("horaire")], ["automatisation Airtable", "automatisation Brevo", "tâche planifiée locale"]);
});
cas("valeurs refusées", () => {
  refuse(["calculer", "fois=0", "minutes=6", "creation=120"], /fois doit être/);
  refuse(["calculer", "fois=souvent", "minutes=6", "creation=120"], /n'est pas un nombre/);
  refuse(["calculer", "minutes=6", "creation=120"], /fois doit être/);
  refuse(["calculer", "fois=5", "par=siècle", "minutes=6", "creation=120"], /jour, semaine, mois ou an/);
  refuse(["calculer", "fois=5", "minutes=6", "creation=120", "signal=lune"], /fiche, contact ou horaire/);
  refuse(["calculer", "cinq"], /cle="valeur"/);
  refuse([], /Commandes/);
});

// Les fichiers
const TETE = "tache,fois_par_semaine,minutes,creation_minutes,logique\n";
ecrire("taches.csv", `${TETE}"Relancer, encore",5,6,120,toujours la même\nChoisir,0.25,60,inconnu,jugement\n`);
cas("sans --resultats, aucune réponse donnée", () => {
  const r = lancer(["taches", "taches.csv"]);
  assert.equal(r.taches[0].tache, "Relancer, encore");
  assert.ok(!("semaines" in r.taches[0]) && !("avis" in r.taches[1]));
  assert.equal(lancer(["taches", "taches.csv", "--resultats"]).taches[0].semaines, 4);
});
cas("point-virgule, marque d'ordre et sauts de ligne Windows", () => {
  ecrire("excel.csv", `\uFEFF${TETE.replaceAll(",", ";").trim()}\r\nRelancer;5;6,5;120;toujours la même\r\n`);
  assert.equal(lancer(["taches", "excel.csv"]).taches[0].minutes, 6.5);
});
cas("fichiers abîmés ou incomplets", () => {
  refuse(["taches", "absent.csv"], /introuvable/);
  refuse(["taches", ecrire("vide.csv", "")], /est vide/);
  refuse(["taches", ecrire("tete.csv", TETE)], /aucune ligne/);
  refuse(["taches", ecrire("colonne.csv", "tache,minutes\nRelancer,6\n")], /manquante\(s\) : fois_par_semaine, creation_minutes, logique/);
  refuse(["taches", ecrire("coupe.csv", `${TETE}Relancer,5,6\n`)], /3 colonnes à la ligne 2, 5 attendues/);
  refuse(["taches", ecrire("guillemet.csv", `${TETE}"Relancer,5,6,120,jugement\n`)], /jamais fermé/);
  refuse(["taches", ecrire("texte.csv", `${TETE}Relancer,cinq,6,120,jugement\n`)], /ligne 2 : « cinq » n'est pas un nombre/);
  refuse(["taches", ecrire("logique.csv", `${TETE}Relancer,5,6,120,peut-être\n`)], /logique « peut-être » inconnue/);
  refuse(["taches", ecrire("accents.csv", Buffer.from(`${TETE}R\xe9pondre,5,6,120,jugement\n`, "latin1"))], /accents abîmés/);
});

// Les contacts
const CONTACTS = "prenom,nom,email,entreprise,statut,jours_depuis_contact\n";
ecrire("contacts.csv", `${CONTACTS}Ana,Roy,ana@example.com,A,devis envoyé,8\nAna,Roy,ANA@EXAMPLE.COM,A,à rappeler,1\nBo,Lin,bo@example.com,B,devis envoyé,7\nCy,Mer,,C,Devis Envoyé,30\n`);
cas("doublons sans tenir compte des majuscules, fiches sans email, seuil strict", () => {
  const r = lancer(["contacts", "contacts.csv"]);
  assert.deepEqual(r.doublons.map((g) => g.map((x) => x.ligne)), [[2, 3]]);
  assert.deepEqual(r.sans_email.map((x) => x.nom), ["Cy Mer"]);
  assert.deepEqual(r.entrent.map((x) => x.nom), ["Ana Roy", "Cy Mer"]);
  assert.deepEqual(r.n_entrent_pas.map((x) => x.nom), ["Bo Lin"]);
  assert.equal(lancer(["contacts", "contacts.csv", "jours=5"]).entrent.length, 3);
});

// Les fiches
const FICHE = "# Relancer (exercice)\n\n" + ["Déclencheur", "Données lues", "Action", "Limite", "Essai prévu", "Bouton d’arrêt", "Propriétaire", "Preuve"].map((p) => `## ${p}\n\nUne phrase.\n`).join("\n");
cas("numéro suivant, sans jamais remplacer une fiche", () => {
  assert.equal(lancer(["prochaine"]).fichier, "automatisations/fiche-01.md");
  ecrire("automatisations/fiche-01.md", FICHE);
  ecrire("automatisations/fiche-07.md", FICHE);
  assert.equal(lancer(["prochaine"]).fichier, "automatisations/fiche-08.md");
});
cas("fiche complète, puis incomplète", () => {
  assert.equal(lancer(["verifier", "automatisations/fiche-01.md"]).complete, true);
  ecrire("f2.md", FICHE.replace("## Limite\n\nUne phrase.", "## Limite\n").replace("## Propriétaire", "## Qui"));
  assert.deepEqual(lancer(["verifier", "f2.md"]).manque, ["partie « Limite » vide ou absente", "partie « Propriétaire » vide ou absente"]);
  ecrire("f3.md", `${FICHE}\n<nom du compte> \u2014 [à fournir]\n`);
  const r = lancer(["verifier", "f3.md"]);
  assert.deepEqual([r.manque.length, r.a_fournir], [2, 1]);
  refuse(["verifier", "rien.md"], /introuvable/);
});

// Les deux modes
const modes = Object.fromEntries(["entrainement", "reel"].map((mode) => {
  const ou = join(dossier, mode);
  ecrire(".ottho/profil.json", JSON.stringify({ version: 1, mode, projet: { nom: "x", fictif: mode !== "reel" } }), ou);
  for (const nom of ["taches.csv", "taches-FICTIF.csv"]) ecrire(nom, `${TETE}Relancer,5,6,120,jugement\n`, ou);
  return [mode, ou];
}));
cas("jamais de fichier fictif en vrai projet, ni l'inverse", () => {
  refuse(["taches", "taches-FICTIF.csv"], /vrai projet/, modes.reel);
  refuse(["taches", "taches.csv"], /seuls les fichiers -FICTIF/, modes.entrainement);
  assert.equal(lancer(["taches", "taches-FICTIF.csv"], modes.entrainement).code, 0);
  assert.equal(lancer(["taches", "taches.csv"], modes.reel).code, 0);
});
cas("entraînement : « (exercice) » et aucun prospect destinataire", () => {
  ecrire("f.md", FICHE.replace(" (exercice)", "").replace("## Action\n\nUne phrase.", "## Action\n\nÉcrire à lea@example.com."), modes.entrainement);
  assert.equal(lancer(["verifier", "f.md"], modes.entrainement).manque.length, 2);
});
cas("entraînement : seule l'adresse de l'élève est admise dans « Action »", () => {
  const profil = (email) => ecrire(".ottho/profil.json", JSON.stringify({ version: 1, mode: "entrainement", personne: { email_exercice: email } }), modes.entrainement);
  const juger = (action) => {
    ecrire("f.md", FICHE.replace("## Action\n\nUne phrase.", `## Action\n\n${action}`), modes.entrainement);
    return lancer(["verifier", "f.md"], modes.entrainement).manque;
  };
  profil("Eleve@exemple.test");
  assert.deepEqual(juger("Envoyer un email à eleve@exemple.test, et à personne d'autre."), []);
  assert.deepEqual(juger("Envoyer un email à [Eleve](mailto:ELEVE@exemple.test)."), []);
  const copie = juger("Un email à eleve@exemple.test, copie à un.ami@example.net.");
  assert.equal(copie.length, 1);
  assert.match(copie[0], /écrit aussi à un\.ami@example\.net : un seul destinataire/);
  const prospect = juger("Un email à hugo.terrier@example.com.");
  assert.equal(prospect.length, 1);
  assert.match(prospect[0], /écrit à un prospect \(hugo\.terrier@example\.com\)/);
  assert.equal(juger("À hugo.terrier@example.com, copie à un.ami@example.net.").length, 2);
  assert.match(juger("Un email à autre.eleve@exemple.test.")[0], /autre\.eleve@exemple\.test/);
  // Sans adresse dans le profil, rien ne prouve que celle de la fiche est la bonne.
  profil(null);
  assert.match(juger("Un email à eleve@exemple.test.")[0], /n'est pas dans le profil/);
  assert.deepEqual(juger("Un email à [à fournir]."), []);
});
cas("vrai projet : l'adresse d'un client dans « Action » n'est pas jugée ici", () => {
  ecrire("f.md", FICHE.replace("## Action\n\nUne phrase.", "## Action\n\nPréparer un brouillon pour contact@client.test."), modes.reel);
  assert.equal(lancer(["verifier", "f.md"], modes.reel).complete, true);
});

// Les fichiers du pack de l'élève, si leur dossier est donné
const pack = process.argv[2];
if (pack) {
  const copie = join(dossier, "pack");
  cpSync(join(pack, "donnees"), join(copie, "donnees"), { recursive: true });
  cas("pack : les six tâches", () => {
    const r = lancer(["taches", "donnees/taches-FICTIF.csv", "--resultats"], copie).taches;
    assert.deepEqual(r.slice(0, 3).map((t) => t.semaines), [4, 2, 3]);
    assert.ok([67, 69].includes(r[3].semaines));
    assert.deepEqual(r.slice(3).map((t) => t.avis), ["plus tard", "non", "non"]);
  });
  cas("pack : les douze fiches", () => {
    const r = lancer(["contacts", "donnees/prospects-FICTIF.csv"], copie);
    assert.equal(r.fiches, 12);
    assert.deepEqual(r.doublons.map((g) => g[0].nom), ["Oriane Delcourt"]);
    assert.deepEqual(r.sans_email.map((x) => x.nom), ["Inès Fontanel"]);
    assert.deepEqual(r.entrent.map((x) => [x.nom, x.jours]), [["Léa Marchetti", 12], ["Yann Le Guellec", 21], ["Hugo Terrier", 9]]);
    assert.deepEqual(r.n_entrent_pas.map((x) => x.nom), ["Karim Benslimane", "Aïcha Morvan"]);
  });
}
assert.ok(existsSync(SCRIPT));
console.log(`ottho-automatisation : ${total} contrôles réussis${pack ? ", pack compris" : " (pack non fourni : 2 contrôles sautés)"}.`);
