// Lire un fichier CSV sans dépendance. Copie identique dans ottho-automatisation et ottho-analytics.
// Accepte : virgule, point-virgule ou tabulation, guillemets, sauts de ligne Windows, lignes de commentaire en tête (#).
import { existsSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { lireMode } from "../socle/mode.mjs";

export class Refus extends Error {}
export const refuser = (message) => { throw new Refus(message); };

function decoder(chemin) {
  const octets = readFileSync(chemin);
  if (octets[0] === 0xff && octets[1] === 0xfe) return octets.toString("utf16le").slice(1); // « Texte Unicode » d'Excel
  const texte = octets.toString("utf8").replace(/^\uFEFF/, "");
  if (texte.includes("\u0000")) refuser(`${basename(chemin)} n'est pas un fichier CSV : c'est peut-être un classeur. Exporte-le en CSV.`);
  if (texte.includes("\uFFFD")) refuser(`${basename(chemin)} a des accents abîmés. Exporte-le à nouveau en CSV UTF-8.`);
  return texte;
}

function decouper(texte, separateur, nom) {
  const lignes = [];
  let ligne = [], champ = "", entreGuillemets = false, numero = 1, debut = 1;
  const clore = () => {
    ligne.push(champ);
    if (ligne.length > 1 || ligne[0].trim() !== "") lignes.push({ numero: debut, champs: ligne });
    ligne = []; champ = "";
  };
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (c === "\n") numero++;
    if (entreGuillemets) {
      if (c !== '"') champ += c;
      else if (texte[i + 1] === '"') { champ += '"'; i++; }
      else entreGuillemets = false;
    } else if (c === '"' && champ === "") entreGuillemets = true;
    else if (c === separateur) { ligne.push(champ); champ = ""; }
    else if (c === "\n") { clore(); debut = numero; }
    else if (c !== "\r") champ += c;
  }
  if (entreGuillemets) refuser(`${nom} est abîmé : un guillemet ouvert à partir de la ligne ${debut} n'est jamais fermé.`);
  clore();
  return lignes;
}

/** Jamais un chiffre inventé dans un vrai bilan, jamais une vraie donnée dans un exercice. */
export function controlerMode(chemin, mode = lireMode(process.cwd()).mode) {
  const fictif = /-FICTIF\b/i.test(basename(chemin));
  if (mode === "reel" && fictif) refuser(`${basename(chemin)} contient des données inventées pour l'exercice. Ce dossier est un vrai projet : prends tes propres fichiers.`);
  if (mode === "entrainement" && !fictif) refuser(`${basename(chemin)} n'est pas un fichier de l'exercice. En entraînement, seuls les fichiers -FICTIF sont lus.`);
}

/** Rend { colonnes, lignes } ; chaque ligne porte son numéro dans `_ligne`. */
export function lireCsv(chemin, colonnesAttendues = []) {
  const nom = basename(chemin);
  if (!existsSync(chemin)) refuser(`Fichier introuvable : ${chemin}`);
  controlerMode(chemin);
  const texte = decoder(chemin).replace(/^(?:#[^\n]*\n|\s*\n)+/, "");
  if (texte.trim() === "") refuser(`${nom} est vide.`);
  const entete = texte.slice(0, texte.indexOf("\n") + 1 || undefined);
  const separateur = [",", ";", "\t"].sort((a, b) => entete.split(b).length - entete.split(a).length)[0];
  const [tete, ...corps] = decouper(texte, separateur, nom);
  const colonnes = tete.champs.map((c) => c.trim());
  const manquantes = colonnesAttendues.filter((c) => !colonnes.includes(c));
  if (manquantes.length) refuser(`${nom} : colonne(s) manquante(s) : ${manquantes.join(", ")}. Colonnes lues : ${colonnes.join(", ")}.`);
  if (!corps.length) refuser(`${nom} n'a que son en-tête : aucune ligne.`);
  const lignes = corps.map(({ numero, champs }) => {
    if (champs.length !== colonnes.length) refuser(`${nom} est abîmé : ${champs.length} colonnes à la ligne ${numero}, ${colonnes.length} attendues.`);
    return { ...Object.fromEntries(colonnes.map((c, i) => [c, champs[i].trim()])), _ligne: numero };
  });
  return { colonnes, lignes };
}

/** « 1 234 », « 1234.5 » ou « 12,5 » : un nombre. Vide : null, jamais zéro. */
export function nombre(brut, ou = "") {
  const texte = String(brut ?? "").replace(/[\s\u00A0\u202F]/g, "");
  if (texte === "") return null;
  if (!/^-?\d+(?:[.,]\d+)?$/.test(texte)) refuser(`${ou}« ${brut} » n'est pas un nombre.`);
  return Number(texte.replace(",", "."));
}

/** Lit « cle=valeur » et rend un objet. */
export function options(args) {
  return Object.fromEntries(args.filter((a) => !a.startsWith("--")).map((a) => {
    const i = a.indexOf("=");
    if (i < 1) refuser(`« ${a} » : écris cle="valeur".`);
    return [a.slice(0, i), a.slice(i + 1)];
  }));
}

/** Lance la commande demandée et répond toujours en JSON. */
export function lancer(commandes) {
  const [commande, ...args] = process.argv.slice(2);
  try {
    if (!Object.hasOwn(commandes, commande ?? "")) refuser(`Commandes : ${Object.keys(commandes).join(", ")}.`);
    console.log(JSON.stringify(commandes[commande](args), null, 2));
  } catch (erreur) {
    if (!(erreur instanceof Refus)) throw erreur;
    console.log(JSON.stringify({ refus: erreur.message }, null, 2));
    process.exitCode = 2; // comme socle/ottho.mjs
  }
}
