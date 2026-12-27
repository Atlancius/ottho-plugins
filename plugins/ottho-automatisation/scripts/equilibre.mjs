// Qu'est-ce que j'automatise ? Le calcul, le conseil et les contrôles. Sans dépendance, lecture seule.
// Se lance depuis le dossier de l'élève :
//   node equilibre.mjs taches <fichier.csv> [--resultats]
//   node equilibre.mjs calculer fois=5 [par=semaine|jour|mois|an] minutes=6 creation=120 [regle=fixe|variable|jugement] [signal=fiche|contact|horaire]
//   node equilibre.mjs contacts <fichier.csv> [statut="devis envoyé"] [jours=7]
//   node equilibre.mjs prochaine
//   node equilibre.mjs verifier <fiche.md>
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { lireMode } from "../socle/mode.mjs";
import { lancer, lireCsv, nombre, options, refuser } from "./csv.mjs";

const PAR_SEMAINE = { jour: 5, semaine: 1, mois: 12 / 52, an: 1 / 52 };
const DOSSIER = "automatisations";
const sansAccent = (texte) => texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const arrondi = (n, decimales = 2) => Number(n.toFixed(decimales));

/** Semaines avant que le temps gagné rembourse le temps passé à construire. */
export function semaines({ fois, par = "semaine", minutes, creation }) {
  if (!(par in PAR_SEMAINE)) refuser(`par=${par} : écris jour, semaine, mois ou an.`);
  for (const [nom, valeur] of Object.entries({ fois, minutes, creation })) if (!(valeur > 0)) refuser(`${nom} doit être un nombre plus grand que zéro.`);
  return creation / (fois * PAR_SEMAINE[par] * minutes);
}

export function avis(nbSemaines, regle) {
  if (regle === "jugement") return { avis: "non", raison: "Cette tâche demande de lire, de peser et de décider. Une personne la garde." };
  if (nbSemaines == null) return { avis: "à compléter", raison: "Il manque le temps de création : donne une estimation, même large." };
  if (nbSemaines <= 4) return { avis: "oui", raison: "Le temps passé à construire est remboursé en un mois ou moins." };
  if (nbSemaines <= 12) return { avis: "oui, si elle te pèse", raison: "Le temps est remboursé en un à trois mois. Un oubli qui coûte cher peut suffire à décider." };
  return { avis: "plus tard", raison: "Il faut plus de trois mois pour rembourser le temps passé. Garde-la à la main et refais le calcul si elle revient plus souvent." };
}

export function outil(decision, signal) {
  if (["non", "plus tard"].includes(decision)) return { outil: "à la main", pourquoi: "Rien à construire pour l'instant." };
  return {
    fiche: { outil: "automatisation Airtable", pourquoi: "Le signal est une fiche qui change. Airtable la surveille, même ordinateur éteint." },
    contact: { outil: "automatisation Brevo", pourquoi: "Le signal est un contact qui a accepté tes emails et qui doit en recevoir un. C'est le métier de Brevo." },
    horaire: { outil: "tâche planifiée locale", pourquoi: "Le signal est l'heure, et il faut lire, résumer ou rédiger. Claude le fait sur ton ordinateur, qui doit être allumé." },
  }[signal] ?? { outil: null, pourquoi: "Dis ce qui déclenche la tâche : fiche, contact ou horaire." };
}

export function calculer(args) {
  const o = options(args);
  const regle = o.regle ?? "fixe";
  if (!["fixe", "variable", "jugement"].includes(regle)) refuser(`regle=${regle} : écris fixe, variable ou jugement.`);
  if (o.signal && !["fiche", "contact", "horaire"].includes(o.signal)) refuser(`signal=${o.signal} : écris fiche, contact ou horaire.`);
  const fois = nombre(o.fois, "fois : "), minutes = nombre(o.minutes, "minutes : ");
  const creation = /^(|inconnu|\?)$/i.test(o.creation ?? "") ? null : nombre(o.creation, "creation : ");
  const par = o.par ?? "semaine";
  const n = regle === "jugement" || creation == null ? null : semaines({ fois, par, minutes, creation });
  const decision = avis(n, regle);
  return {
    minutes_par_semaine: fois > 0 && minutes > 0 && par in PAR_SEMAINE ? arrondi(fois * PAR_SEMAINE[par] * minutes) : null,
    semaines: n == null ? null : Math.round(n),
    formule: n == null ? null : `${creation} / (${arrondi(fois * PAR_SEMAINE[par], 4)} fois par semaine x ${minutes} minutes)`,
    ...decision,
    ...outil(decision.avis, o.signal),
    limite: "Le calcul ne compte pas le temps d'entretien : ajoute-le à la création si l'outil change souvent.",
  };
}

const REGLES = { "toujours la meme": "fixe", "change un peu": "variable", jugement: "jugement" };

export function taches(args) {
  const { lignes } = lireCsv(args.find((a) => !a.startsWith("--")) ?? refuser("Donne le fichier des tâches."), ["tache", "fois_par_semaine", "minutes", "creation_minutes", "logique"]);
  const montrer = args.includes("--resultats");
  return {
    // Sans --resultats, l'élève calcule d'abord : rien ne donne la réponse à sa place.
    taches: lignes.map((l) => {
      const regle = REGLES[sansAccent(l.logique)] ?? refuser(`Ligne ${l._ligne} : logique « ${l.logique} » inconnue. Écris : toujours la même, change un peu, ou jugement.`);
      const ou = `ligne ${l._ligne} : `;
      const base = { tache: l.tache, fois_par_semaine: nombre(l.fois_par_semaine, ou), minutes: nombre(l.minutes, ou), creation_minutes: /^inconnu$/i.test(l.creation_minutes) ? null : nombre(l.creation_minutes, ou), logique: l.logique };
      if (!montrer) return base;
      const n = regle === "jugement" || base.creation_minutes == null ? null : semaines({ fois: base.fois_par_semaine, minutes: base.minutes, creation: base.creation_minutes });
      return { ...base, semaines: n == null ? null : Math.round(n), ...avis(n, regle) };
    }),
  };
}

export function contacts(args) {
  const [fichier, ...reste] = args;
  const o = options(reste);
  const statut = o.statut ?? "devis envoyé", seuil = nombre(o.jours ?? "7", "jours : ");
  const { lignes } = lireCsv(fichier ?? refuser("Donne le fichier des contacts."), ["prenom", "nom", "email", "statut", "jours_depuis_contact"]);
  const qui = (l) => ({ ligne: l._ligne, nom: `${l.prenom} ${l.nom}`.trim(), email: l.email || null });
  const groupes = new Map();
  for (const l of lignes) {
    const email = l.email.toLowerCase();
    const cle = email || `sans email ${sansAccent(`${l.prenom} ${l.nom} ${l.entreprise ?? ""}`)}`;
    groupes.set(cle, [...(groupes.get(cle) ?? []), l]);
  }
  const suivis = lignes.filter((l) => sansAccent(l.statut) === sansAccent(statut));
  const enRetard = suivis.filter((l) => (nombre(l.jours_depuis_contact, `ligne ${l._ligne} : `) ?? 0) > seuil);
  return {
    fiches: lignes.length,
    doublons: [...groupes.values()].filter((g) => g.length > 1).map((g) => g.map(qui)),
    sans_email: lignes.filter((l) => !l.email).map(qui),
    regle: `statut « ${statut} » et plus de ${seuil} jours sans contact`,
    entrent: enRetard.map((l) => ({ ...qui(l), jours: Number(l.jours_depuis_contact) })),
    n_entrent_pas: suivis.filter((l) => !enRetard.includes(l)).map((l) => ({ ...qui(l), jours: Number(l.jours_depuis_contact) })),
  };
}

/** Le numéro suivant : une fiche existante n'est jamais remplacée. */
export function prochaine() {
  const numeros = existsSync(DOSSIER) ? readdirSync(DOSSIER).map((n) => Number(/^fiche-(\d+)\.md$/i.exec(n)?.[1] ?? 0)) : [];
  const suivant = Math.max(0, ...numeros) + 1;
  return { fichier: `${DOSSIER}/fiche-${String(suivant).padStart(2, "0")}.md`, deja: numeros.filter(Boolean).length };
}

const PARTIES = ["Déclencheur", "Données lues", "Action", "Limite", "Essai prévu", "Bouton d'arrêt", "Propriétaire", "Preuve"];

const adressesDans = (texte) => [...new Set(texte.toLowerCase().match(/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu) ?? [])];

/** Entraînement : toute adresse de « Action » autre que celle de l'élève est un second destinataire. */
function destinataires(action, eleve) {
  const [moi] = adressesDans(String(eleve ?? ""));
  const autres = adressesDans(action).filter((a) => a !== moi);
  const prospects = autres.filter((a) => a.endsWith("@example.com"));
  const inconnues = autres.filter((a) => !prospects.includes(a));
  const manque = [];
  if (prospects.length) manque.push(`l'action écrit à un prospect (${prospects.join(", ")}) : un seul destinataire, l'adresse de l'élève`);
  if (inconnues.length && moi) manque.push(`l'action écrit aussi à ${inconnues.join(", ")} : un seul destinataire, l'adresse de l'élève`);
  if (inconnues.length && !moi) manque.push(`l'action écrit à ${inconnues.join(", ")}, mais l'adresse de l'élève n'est pas dans le profil : demande-la, note-la dans personne.email_exercice, puis relance ce contrôle`);
  return manque;
}

export function verifier([fichier]) {
  if (!fichier || !existsSync(fichier)) refuser(`Fiche introuvable : ${fichier ?? "donne son chemin"}.`);
  const texte = readFileSync(fichier, "utf8").replaceAll("\u2019", "'");
  const parties = Object.fromEntries(texte.split(/^## /m).slice(1).map((bloc) => {
    const fin = bloc.indexOf("\n");
    return [sansAccent(bloc.slice(0, fin < 0 ? undefined : fin).trim()), fin < 0 ? "" : bloc.slice(fin + 1).trim()];
  }));
  const manque = PARTIES.filter((p) => !parties[sansAccent(p)]).map((p) => `partie « ${p} » vide ou absente`);
  if (/[\u2013\u2014]/.test(texte)) manque.push("tiret long : remplace-le par une virgule, deux-points ou un point");
  if (/<(?!https?:)[^>\n]{3,}>/.test(texte)) manque.push("une consigne entre chevrons est restée dans la fiche");
  const { mode, profil } = lireMode(process.cwd());
  if (mode === "entrainement") {
    if (!/\(exercice\)/i.test(texte)) manque.push("la mention « (exercice) » dans le titre");
    manque.push(...destinataires(parties["action"] ?? "", profil?.personne?.email_exercice));
  }
  return { fichier: basename(fichier), complete: manque.length === 0, manque, a_fournir: (texte.match(/\[à fournir\]/gi) ?? []).length };
}

if (basename(process.argv[1] ?? "") === "equilibre.mjs") lancer({ taches, calculer, contacts, prochaine, verifier });
