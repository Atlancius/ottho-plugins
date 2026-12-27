// Contrôle complet du dépôt : node tests/check.mjs
// Structure, skills, menus, liens, socle, textes, outil d'état, garde-fou, tests propres aux plugins. Sans dépendance.
import { execFile } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { ecarts, plugins } from "../outils/synchroniser-socle.mjs";
import { erreursDeSchema } from "../socle/ottho.mjs";
import { lancer as testerGardeFou } from "./garde-fou.mjs";
import { lancer as testerOttho } from "./ottho.mjs";

const RACINE = fileURLToPath(new URL("..", import.meta.url));
let reussis = 0;
const echecs = [];
const verifier = (bon, libelle) => { if (bon) reussis++; else echecs.push(libelle); };
const lire = (...chemin) => readFileSync(join(RACINE, ...chemin), "utf8");
const json = (...chemin) => { try { return JSON.parse(lire(...chemin)); } catch { return null; } };

function fichiers(dossier = RACINE) {
  return readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
    if ([".git", "node_modules"].includes(e.name)) return [];
    const chemin = join(dossier, e.name);
    return e.isDirectory() ? fichiers(chemin) : [chemin];
  });
}
const TOUS = fichiers();
const nomCourt = (f) => relative(RACINE, f).replaceAll("\\", "/");

// Commandes promises aux élèves. Un plugin présent doit les avoir toutes, et aucune autre.
const COMMANDES = {
  "ottho-design": ["start", "charte", "wireframe", "maquette", "page", "critique"],
  "ottho-site": ["start", "brief", "build", "image", "formulaire", "seo-audit", "deploy", "corrige"],
  "ottho-blog": ["start", "cocon", "article", "serie", "seo-audit", "ghost", "routine", "corrige"],
  "ottho-automatisation": ["start"],
  "ottho-marketing": ["start", "positionnement", "panel", "panel-audit", "voix", "calendrier", "diffuser", "buffer", "treg", "email", "blog", "programmer", "routine", "bilan"],
  "ottho-analytics": ["start"],
};
const MODELE = "_modele";

// 1. JSON
for (const f of TOUS.filter((f) => extname(f) === ".json")) verifier(json(relative(RACINE, f)) !== null, `${nomCourt(f)} : JSON valide`);

// 2. Marketplaces
const claude = json(".claude-plugin/marketplace.json");
const codex = json(".agents/plugins/marketplace.json");
const publies = plugins().filter((p) => p !== MODELE).sort();
verifier(claude.name === "ottho-plugins" && codex.name === "ottho-plugins", "marketplaces nommées ottho-plugins");
verifier(JSON.stringify(claude.plugins.map((p) => p.name).sort()) === JSON.stringify(publies), `marketplace Claude : liste égale aux dossiers de plugins/ (${publies.join(", ")})`);
verifier(JSON.stringify(codex.plugins.map((p) => p.name).sort()) === JSON.stringify(publies), "marketplace Codex : même liste");
for (const p of claude.plugins) {
  verifier(p.source === `./plugins/${p.name}`, `${p.name} : source relative dans la marketplace Claude`);
  verifier(!("version" in p), `${p.name} : la version se met dans plugin.json, pas dans la marketplace`);
}
for (const p of codex.plugins) verifier(p.source.path === `./plugins/${p.name}` && p.policy?.installation && p.policy?.authentication && p.category, `${p.name} : entrée Codex complète`);

// 3. Socle
verifier(erreursDeSchema(json("socle/profil.schema.json"), json("socle/natura-fizz.json")).length === 0, "natura-fizz.json respecte le schéma du profil");
for (const p of plugins()) {
  const liste = ecarts(p);
  verifier(liste.length === 0, `${p} : copie du socle à jour (${liste.join(", ")}). Lance node outils/synchroniser-socle.mjs`);
}

// 4. Menus : **Question, `En-tête`** : « texte ? » puis 2 à 4 options, la recommandée en premier.
function verifierMenus(nom, texte) {
  const lignes = texte.split("\n");
  lignes.forEach((ligne, i) => {
    if (!/^\*\*Question/.test(ligne)) return;
    const m = ligne.match(/^\*\*Question(?<fait> de fait)?, `(?<entete>[^`]+)`\*\* : « .+ »$/);
    verifier(m, `${nom}:${i + 1} : question mal écrite`);
    if (!m) return;
    const options = [];
    for (let j = i + 1; /^- /.test(lignes[j] ?? ""); j++) options.push(lignes[j]);
    verifier(options.length >= 2 && options.length <= 4, `${nom}:${i + 1} : ${options.length} options, il en faut 2 à 4`);
    verifier([...m.groups.entete].length <= 12, `${nom}:${i + 1} : en-tête « ${m.groups.entete} » de plus de 12 caractères`);
    verifier(options.every((o) => o.includes(" : ")), `${nom}:${i + 1} : chaque option dit sa conséquence après « : »`);
    const recommandees = options.map((o) => o.includes("(recommandé)"));
    verifier(m.groups.fait ? !recommandees.includes(true) : recommandees[0] && !recommandees.slice(1).includes(true), `${nom}:${i + 1} : l'option recommandée est la première, et la seule`);
  });
}

// 5. Plugins et skills
const REGLE_OUTIL = 'Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)';
const schema = json("socle/profil.schema.json");
for (const p of plugins()) {
  const base = join("plugins", p);
  const mc = json(base, ".claude-plugin/plugin.json");
  const mx = json(base, ".codex-plugin/plugin.json");
  const parcours = json(base, "parcours.json");
  const nom = p === MODELE ? "ottho-modele" : p;
  verifier(mc?.name === nom && mx?.name === nom && parcours?.plugin === nom, `${p} : même nom dans les deux manifestes et parcours.json`);
  verifier(mc?.version === mx?.version && /^\d+\.\d+\.\d+$/.test(mc?.version ?? ""), `${p} : même version dans les deux manifestes`);
  verifier(mc?.hooks === "./socle/hooks-claude.json" && mx?.hooks === "./socle/hooks-codex.json", `${p} : garde-fou branché`);
  verifier(parcours?.etapes?.every((e) => /^[a-z_]+$/.test(e.cle) && e.titre && e.duree) && /^\.(ottho|marketing)\//.test(parcours.etat), `${p} : parcours.json complet`);

  const skills = readdirSync(join(RACINE, base, "skills")).sort();
  if (COMMANDES[p]) verifier(JSON.stringify(skills) === JSON.stringify([...COMMANDES[p]].sort()), `${p} : commandes du programme (${COMMANDES[p].join(", ")})`);
  else verifier(p === MODELE, `${p} : plugin inconnu, ajoute ses commandes dans tests/check.mjs`);

  const etapes = new Set(parcours.etapes.map((e) => e.cle));
  for (const s of skills) {
    const chemin = `${base}/skills/${s}/SKILL.md`.replaceAll("\\", "/");
    const texte = lire(chemin);
    const m = texte.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    verifier(m, `${chemin} : frontmatter`);
    if (!m) continue;
    const champ = (c) => m[1].match(new RegExp(`^${c}: (.*)$`, "m"))?.[1] ?? "";
    const description = champ("description").replace(/^"|"$/g, "");
    verifier(champ("name") === s, `${chemin} : name égal au dossier`);
    verifier(description.length >= 60 && description.length <= 1024, `${chemin} : description de 60 à 1024 caractères (${description.length})`);
    verifier(description.includes(`/${nom}:${s}`) && description.includes(`$${nom}:${s}`), `${chemin} : la description cite /${nom}:${s} et $${nom}:${s}`);
    verifier(champ("allowed-tools").includes(REGLE_OUTIL), `${chemin} : allowed-tools autorise l'outil d'état`);
    verifier(!/AskUserQuestion/.test(m[1]) && !/^context: fork/m.test(m[1]), `${chemin} : ni AskUserQuestion dans allowed-tools, ni context: fork (la question ne s'afficherait pas)`);
    verifier(/^# .+/m.test(m[2]) && m[2].includes('node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir'), `${chemin} : commence par la commande « ouvrir »`);
    if (["routine", "programmer", "deploy"].includes(s)) verifier(champ("disable-model-invocation") === "true", `${chemin} : se lance seulement à la main`);
  }

  for (const f of fichiers(join(RACINE, base)).filter((f) => extname(f) === ".md")) {
    const texte = readFileSync(f, "utf8");
    const nomF = nomCourt(f);
    if (nomF.includes("/socle/")) continue; // vérifié une fois, à la source
    for (const [, cible] of texte.matchAll(/(?:\$\{CLAUDE_PLUGIN_ROOT\}\/|`(?:OTTHO page )?(?=(?:references|skills|socle)\/))([\w./-]+\.(?:md|mjs|json))/g)) verifier(existsSync(join(RACINE, base, cible)), `${nomF} : ${cible} existe`);
    verifierMenus(nomF, texte);
    for (const [, cle, statut] of texte.matchAll(/OTTHO noter (\w+)(?: (\w+))?/g)) {
      verifier(etapes.has(cle), `${nomF} : étape « ${cle} » absente de parcours.json`);
      if (statut) verifier(["a_faire", "en_cours", "fait", "saute"].includes(statut), `${nomF} : statut « ${statut} » inconnu`);
    }
    for (const [, section, cle] of texte.matchAll(/`(?:OTTHO profil )?(personne|activite|ton|outils|documents)\.(\w+)/g)) verifier(schema.properties[section].properties[cle], `${nomF} : champ ${section}.${cle} absent du schéma`);
  }
}
for (const f of readdirSync(join(RACINE, "socle")).filter((f) => f.endsWith(".md"))) verifierMenus(`socle/${f}`, lire("socle", f));

// 6. Textes
const TIRETS = new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`);
const SECRETS = /(sk-[A-Za-z0-9_-]{20,}|xkeysib-[a-z0-9]{10,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY)/;
const TREG_ADMIS = ["https://treg.to/?ref=jeanfrancois-tcznw", "https://treg.to/mcp/"];
for (const f of TOUS.filter((f) => [".md", ".mjs", ".json", ""].includes(extname(f)))) {
  const nom = nomCourt(f);
  readFileSync(f, "utf8").split("\n").forEach((ligne, i) => {
    if (TIRETS.test(ligne)) verifier(false, `${nom}:${i + 1} : tiret cadratin ou demi-cadratin`);
    if (/\p{Extended_Pictographic}/u.test(ligne)) verifier(false, `${nom}:${i + 1} : emoji`);
    if (SECRETS.test(ligne) && !nom.startsWith("tests/")) verifier(false, `${nom}:${i + 1} : ressemble à un secret`);
    if (ligne.includes("[À REMPLACER") && !nom.includes(MODELE) && !["CONTRIBUER.md", "tests/check.mjs"].includes(nom)) verifier(false, `${nom}:${i + 1} : texte du modèle oublié`);
    for (const [lien] of ligne.matchAll(/https:\/\/treg\.to[^\s`"',;)]*/g)) {
      verifier(TREG_ADMIS.includes(lien), `${nom}:${i + 1} : lien Treg inattendu ${lien}`);
      if (lien.includes("ref=") && !nom.startsWith("tests/")) verifier(/lien partenaire/i.test(ligne), `${nom}:${i + 1} : mention « lien partenaire » manquante`);
    }
  });
  reussis++;
}
// Liens relatifs des pages de documentation
for (const f of TOUS.filter((f) => extname(f) === ".md" && !nomCourt(f).startsWith("plugins/"))) {
  for (const [, cible] of readFileSync(f, "utf8").matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g)) verifier(existsSync(join(f, "..", decodeURI(cible))), `${nomCourt(f)} : lien ${cible}`);
}
for (const f of ["README.md", "CONTRIBUER.md", "LICENSE", "JOURNAL.md"]) verifier(existsSync(join(RACINE, f)), `${f} présent`);

// Scripts partagés par deux plugins, gardés en double : ils doivent rester identiques.
for (const [a, b] of [["ottho-analytics/scripts/csv.mjs", "ottho-automatisation/scripts/csv.mjs"], ["ottho-design/outils/regard.mjs", "ottho-site/outils/regard.mjs"]]) {
  verifier(readFileSync(join(RACINE, "plugins", a)).equals(readFileSync(join(RACINE, "plugins", b))), `${a} et ${b} : copies identiques`);
}

// 7. Comportement
testerOttho(verifier);
testerGardeFou(verifier);

// 8. Tests propres aux plugins : chaque plugins/<nom>/tests/*.mjs, lancés ensemble. Un fichier compte pour un contrôle.
const TESTS = TOUS.filter((f) => /^plugins\/[^/]+\/tests\/[^/]+\.mjs$/.test(nomCourt(f)));
await Promise.all(TESTS.map((f) => new Promise((fini) => {
  execFile(process.execPath, [f], { cwd: RACINE, timeout: 120000, windowsHide: true }, (erreur, sortie, erreurs) => {
    const fin = `${sortie}\n${erreurs}`.trim().split("\n").slice(-12).join("\n    ");
    verifier(!erreur, `${nomCourt(f)} : ${erreur?.killed ? "arrêté après 120 secondes" : "tests en échec"}\n    ${fin}`);
    fini();
  });
})));

for (const e of echecs) console.log(`ÉCHEC  ${e}`);
console.log(`${basename(RACINE)} : ${reussis} contrôles réussis, ${echecs.length} échec(s)`);
process.exit(echecs.length ? 1 : 0);
