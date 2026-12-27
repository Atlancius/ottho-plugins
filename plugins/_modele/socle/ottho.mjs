// Socle Ottho : lire et écrire le profil du dossier et l'avancement du plugin.
// Sans dépendance. Se lance depuis le dossier de l'élève :
//   node ottho.mjs ouvrir            (conduite de l'assistant, règles du plugin, état)
//   node ottho.mjs lire              (état seul)
//   node ottho.mjs page <fichier>    (une page du plugin)
//   node ottho.mjs demarrer entrainement|reel [nom="Nom du projet"]
//   node ottho.mjs noter <etape> a_faire|en_cours|fait|saute [cle="réponse" ...]
//   node ottho.mjs profil champ.sous_champ="valeur" ... [--accord]
//   node ottho.mjs melange
// Règles : fusion sans écrasement, champ inconnu gardé, mode figé, aucun secret.
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { lireJson, lireMode } from "./mode.mjs";

const SOCLE = dirname(fileURLToPath(import.meta.url));
const PARCOURS = join(SOCLE, "..", "parcours.json");
const STATUTS = ["a_faire", "en_cours", "fait", "saute"];
const SYSTEMES = { win32: "windows", darwin: "macos" };
const SECRET = /(sk-[A-Za-z0-9_-]{16,}|xkeysib-|re_[A-Za-z0-9]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|eyJ[\w-]{20,}\.|Bearer\s+\S{16,})/;

class Refus extends Error {}
const refuser = (message) => { throw new Refus(message); };
const systeme = () => SYSTEMES[process.platform] ?? "linux";
const aujourdhui = () => new Date().toLocaleDateString("fr-CA");

function parcoursDuPlugin() {
  if (!existsSync(PARCOURS)) refuser("parcours.json manque à la racine du plugin.");
  return lireJson(PARCOURS);
}

function ecrire(chemin, objet) {
  mkdirSync(dirname(chemin), { recursive: true });
  const provisoire = `${chemin}.tmp`;
  writeFileSync(provisoire, JSON.stringify(objet, null, 2) + "\n", "utf8");
  renameSync(provisoire, chemin); // jamais de fichier à moitié écrit si la session coupe
}

/** Le dossier de travail est celui qui porte le profil, sinon le dossier courant. */
function contexte() {
  const profil = lireMode(process.cwd());
  const racine = profil.chemin ? dirname(dirname(profil.chemin)) : process.cwd();
  const parcours = parcoursDuPlugin();
  const cheminEtat = join(racine, parcours.etat);
  let etat = null;
  if (existsSync(cheminEtat)) {
    try { etat = lireJson(cheminEtat); } catch { refuser(`${parcours.etat} est illisible. Montre-le à l'élève avant d'y toucher.`); }
  }
  return { ...profil, racine, parcours, cheminEtat, etat };
}

/** Statut d'une étape, y compris sous son ancien nom (repris d'une version précédente). */
function statutDe(etape, etat) {
  const etapes = etat?.etapes ?? {};
  return etapes[etape.cle] ?? etapes[etape.ancien_nom] ?? "a_faire";
}

// Validation : le sous-ensemble de JSON Schema dont le profil a besoin.
export function erreursDeSchema(schema, valeur, chemin = "profil") {
  const type = valeur === null ? "null" : Array.isArray(valeur) ? "array" : Number.isInteger(valeur) ? "integer" : typeof valeur;
  const admis = [].concat(schema.type ?? []);
  if (admis.length && !admis.includes(type) && !(type === "integer" && admis.includes("number"))) return [`${chemin} : ${admis.join(" ou ")} attendu`];
  if (schema.enum && !schema.enum.includes(valeur)) return [`${chemin} : valeurs possibles ${schema.enum.filter((v) => v !== null).join(", ")}`];
  const erreurs = [];
  if (type === "array" && schema.items) valeur.forEach((v, i) => erreurs.push(...erreursDeSchema(schema.items, v, `${chemin}[${i}]`)));
  if (type === "object") {
    for (const cle of schema.required ?? []) if (!(cle in valeur)) erreurs.push(`${chemin}.${cle} manque`);
    for (const [cle, sous] of Object.entries(schema.properties ?? {})) if (cle in valeur) erreurs.push(...erreursDeSchema(sous, valeur[cle], `${chemin}.${cle}`));
  }
  return erreurs;
}

const schemaDuProfil = () => lireJson(join(SOCLE, "profil.schema.json"));

function paires(args) {
  return args.filter((a) => !a.startsWith("--")).map((a) => {
    const i = a.indexOf("=");
    if (i < 1) refuser(`« ${a} » : écris cle="valeur".`);
    if (SECRET.test(a)) refuser("Cette valeur ressemble à une clé ou un jeton : elle ne s'écrit pas dans un fichier du projet.");
    return [a.slice(0, i), a.slice(i + 1)];
  });
}

function lire() {
  const c = contexte();
  const personne = c.profil?.personne ?? {};
  const etapes = c.parcours.etapes.map((e) => ({ ...e, statut: statutDe(e, c.etat) }));
  const enCours = etapes.find((e) => e.statut === "en_cours") ?? null;
  const obligatoires = etapes.filter((e) => !e.facultatif);
  const suite = !c.mode
    ? "Mode inconnu. Première question : entraînement sur Natura Fizz (recommandé), ou vrai projet ?"
    : !c.lisible
      ? "Profil illisible : reste en entraînement et montre le fichier à l'élève."
      : enCours
        ? `Étape « ${enCours.titre} » en cours : propose reprendre, recommencer, ou voir l'avancement.`
        : personne.niveau == null
          ? "Diagnostic à faire (une seule fois), puis première étape."
          : "Annonce le mode en une ligne, puis propose la prochaine étape.";
  return {
    a_faire: suite,
    mode: c.mode,
    dossier: basename(c.racine),
    systeme: systeme(),
    profil: c.profil,
    avancement: `${obligatoires.filter((e) => ["fait", "saute"].includes(e.statut)).length} étape(s) sur ${obligatoires.length}`,
    etapes: Object.fromEntries(etapes.map((e) => [e.cle, e.statut])),
    en_cours: enCours && { etape: enCours.cle, reponses: c.etat?.reponses?.[enCours.cle] ?? {} },
    prochaine: etapes.find((e) => e.statut === "a_faire" && !e.facultatif)?.cle ?? null,
    ancien_etat: !c.profil && c.etat ? { activite: c.etat.activite ?? null, outils: c.etat.outils ?? {} } : undefined,
    pack: c.mode === "entrainement" ? { brief: existsSync(join(c.racine, "brief", "brief-marque.md")), carnet: existsSync(join(c.racine, "reemploi.md")) } : undefined,
  };
}

function demarrer([mode, ...args]) {
  if (!["entrainement", "reel"].includes(mode)) refuser("Écris : demarrer entrainement, ou demarrer reel.");
  const c = contexte();
  if (c.mode && c.lisible) {
    if (c.mode !== mode) refuser(`Ce dossier est en mode ${c.mode === "reel" ? "vrai projet" : "entraînement"} et y reste. ${mode === "reel" ? "Pour ton vrai projet : un nouveau dossier vide, une nouvelle session, et seulement ton carnet reemploi.md." : "Pour t'entraîner : ouvre le dossier natura-fizz."}`);
    return { deja: true, ...lire() };
  }
  if (resolve(process.cwd()) === resolve(homedir())) refuser("Tu es dans ton dossier personnel : le mode s'appliquerait à tous tes projets. Ouvre d'abord le dossier du projet.");
  const options = Object.fromEntries(paires(args));
  if (mode === "reel") {
    const traces = chercherMelange(process.cwd());
    if (traces.length) refuser(`Ce dossier contient des traces de Natura Fizz (${traces[0].fichier}). Un dossier d'exercice ne devient pas un vrai projet : ouvre un nouveau dossier vide.`);
  }
  const ancien = c.etat ?? {};
  const profil = lireJson(join(SOCLE, "natura-fizz.json"));
  if (mode === "reel") {
    Object.assign(profil, {
      mode: "reel",
      projet: { nom: options.nom ?? basename(process.cwd()), fictif: false, url: null },
      personne: { ...profil.personne, budget_mensuel_eur: null },
      activite: { phrase: ancien.activite ?? null, cible: null, offre: null, objectif: null },
      ton: { adresse: null, adjectifs: [], a_eviter: [], skill_voix: ancien.skills_perso?.voix ?? null, skill_panel: ancien.skills_perso?.panel ?? null },
      outils: { assistant: ancien.runtime ?? [], en_place: [], images: ancien.outils?.images ?? null, publication: null, statistiques: ancien.outils?.statistiques ?? null, email: ancien.outils?.email ?? null, blog: ancien.outils?.blog ?? null, hebergement: null },
      documents: { brief: null, positionnement: existsSync("positionnement.md") ? "positionnement.md" : null, charte: null, cocon: null, reemploi: existsSync("reemploi.md") ? "reemploi.md" : null },
    });
  }
  profil.personne.systeme = systeme();
  profil.cree_le = aujourdhui();
  profil.mis_a_jour = { date: aujourdhui(), par: c.parcours.plugin };
  const chemin = c.chemin ?? join(process.cwd(), ".ottho", "profil.json");
  if (existsSync(chemin)) renameSync(chemin, `${chemin}.illisible`);
  ecrire(chemin, profil);
  return lire();
}

function noter([cle, statut, ...args]) {
  const c = contexte();
  const etape = c.parcours.etapes.find((e) => e.cle === cle);
  if (!etape) refuser(`Étape inconnue « ${cle} ». Étapes : ${c.parcours.etapes.map((e) => e.cle).join(", ")}.`);
  if (!STATUTS.includes(statut)) refuser(`Statut inconnu « ${statut} ». Statuts : ${STATUTS.join(", ")}.`);
  const etat = c.etat ?? {};
  etat.version = 3;
  etat.plugin = c.parcours.plugin;
  etat.etapes = { ...Object.fromEntries(c.parcours.etapes.map((e) => [e.cle, statutDe(e, etat)])), ...etat.etapes, [cle]: statut };
  for (const e of c.parcours.etapes) delete etat.etapes[e.ancien_nom];
  if (statut === "a_faire" && etat.reponses?.[cle]) delete etat.reponses[cle]; // recommencer repart de zéro
  const reponses = Object.fromEntries(paires(args));
  if (Object.keys(reponses).length) etat.reponses = { ...etat.reponses, [cle]: { ...etat.reponses?.[cle], ...reponses } };
  etat.mis_a_jour = aujourdhui();
  ecrire(c.cheminEtat, etat);
  return { ecrit: c.parcours.etat, etape: cle, statut, reponses: etat.reponses?.[cle] ?? {} };
}

function profilCommande(args) {
  const c = contexte();
  if (!c.profil) refuser("Aucun profil lisible : lance d'abord « demarrer ».");
  const schema = schemaDuProfil();
  const accord = args.includes("--accord");
  const ecrits = [];
  for (const [champ, brut] of paires(args)) {
    const cles = champ.split(".");
    if (cles[0] === "mode") refuser("Le mode appartient au dossier : il ne change pas.");
    if (cles.length !== 2) refuser(`« ${champ} » : écris section.champ, par exemple personne.niveau.`);
    const [section, cle] = cles;
    const types = [].concat(schema.properties[section]?.properties?.[cle]?.type ?? "string");
    const valeur = brut === "null" ? null
      : types.includes("array") ? brut.split("|").map((v) => v.trim()).filter(Boolean)
        : types.includes("number") ? Number(brut.replace(",", "."))
          : types.includes("boolean") ? brut === "true" : brut;
    const avant = c.profil[section]?.[cle];
    const rempli = avant != null && !(Array.isArray(avant) && avant.length === 0);
    if (rempli && JSON.stringify(avant) !== JSON.stringify(valeur) && !accord) refuser(`${champ} vaut déjà « ${[].concat(avant).join(", ")} ». Demande à l'élève s'il veut le changer, puis relance avec --accord.`);
    c.profil[section] = { ...c.profil[section], [cle]: valeur };
    ecrits.push(champ);
  }
  const erreurs = erreursDeSchema(schema, c.profil);
  if (erreurs.length) refuser(erreurs.join(" ; "));
  c.profil.mis_a_jour = { date: aujourdhui(), par: c.parcours.plugin };
  ecrire(c.chemin, c.profil);
  return { ecrit: ".ottho/profil.json", champs: ecrits };
}

const TRACES = [/natura[\s_-]?fizz/i, /la nature a du p[ée]tillant/i, /#0B3B2E|#F6F1E6|#C2A15A/i, /@example\.com/i, /@resend\.dev/i, /\b01[\s.]?99[\s.]?00\b/, /\b06[\s.]?39[\s.]?98\b/, /marque fictive, exercice de formation/i, /-FICTIF\b/];
const TEXTES = new Set([".md", ".mdx", ".txt", ".html", ".htm", ".css", ".js", ".mjs", ".ts", ".tsx", ".jsx", ".json", ".csv", ".yml", ".yaml", ".xml", ".svg", ".toml"]);
const IGNORES = new Set(["node_modules", ".git", ".next", "dist", ".vercel", "reemploi.md"]);

function chercherMelange(racine) {
  const traces = [];
  const visiter = (dossier) => {
    for (const nom of readdirSync(dossier)) {
      if (IGNORES.has(nom)) continue; // le carnet peut nommer la formation, pas le projet
      const chemin = join(dossier, nom);
      const infos = statSync(chemin, { throwIfNoEntry: false });
      if (!infos) continue;
      if (infos.isDirectory()) visiter(chemin);
      else if (TEXTES.has(extname(nom).toLowerCase()) && infos.size < 2_000_000) {
        readFileSync(chemin, "utf8").split("\n").forEach((ligne, i) => {
          const motif = TRACES.find((t) => t.test(ligne));
          if (motif) traces.push({ fichier: relative(racine, chemin).replaceAll("\\", "/"), ligne: i + 1, extrait: ligne.trim().slice(0, 120) });
        });
      }
    }
  };
  visiter(racine);
  return traces;
}

function melange() {
  const c = contexte();
  if (c.mode !== "reel") return { inutile: "Ce contrôle sert dans un dossier de vrai projet." };
  const traces = chercherMelange(c.racine);
  const personnels = [".claude", ".agents"].flatMap((d) => {
    const dossier = join(homedir(), d, "skills");
    return existsSync(dossier) ? readdirSync(dossier).filter((n) => n.startsWith("natura-fizz")).map((n) => join("~", d, "skills", n)) : [];
  });
  if (traces.length || personnels.length) process.exitCode = 1;
  return { propre: !traces.length && !personnels.length, total: traces.length, traces: traces.slice(0, 20), skills_personnels: personnels };
}

/**
 * Affiche des pages du plugin. Les lire par cette commande évite à l'élève une demande
 * d'autorisation par fichier : le dossier du plugin est hors de son projet.
 */
function page(chemins) {
  const racine = resolve(SOCLE, "..");
  return chemins.map((chemin) => {
    const complet = resolve(racine, chemin);
    if (!complet.startsWith(racine + sep) || extname(complet) !== ".md" || !existsSync(complet)) refuser(`Page inconnue « ${chemin} ». Exemples : socle/profil.md, references/regles.md.`);
    return `\n<!-- ${chemin} -->\n\n${readFileSync(complet, "utf8").replaceAll("${CLAUDE_PLUGIN_ROOT}", racine.replaceAll("\\", "/"))}`;
  }).join("\n");
}

function ouvrir() {
  const regles = existsSync(join(SOCLE, "..", "references", "regles.md")) ? ["references/regles.md"] : [];
  return `${page(["socle/assistant.md", ...regles])}\n<!-- état du dossier -->\n\n${JSON.stringify(lire(), null, 2)}`;
}

const COMMANDES = { ouvrir, page, lire, demarrer, noter, profil: profilCommande, melange };

if (basename(process.argv[1] ?? "") === "ottho.mjs") {
  const [commande, ...args] = process.argv.slice(2);
  try {
    if (!COMMANDES[commande]) refuser(`Commandes : ${Object.keys(COMMANDES).join(", ")}.`);
    const reponse = COMMANDES[commande](args);
    console.log(typeof reponse === "string" ? reponse : JSON.stringify(reponse, null, 2));
  } catch (erreur) {
    if (!(erreur instanceof Refus)) throw erreur;
    console.log(JSON.stringify({ refus: erreur.message }, null, 2));
    process.exitCode = 2;
  }
}
