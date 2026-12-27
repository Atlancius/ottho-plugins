// Pose les fichiers techniques du site, déjà testés, sans jamais remplacer un fichier présent.
//   node gabarits.mjs base
//   node gabarits.mjs formulaire [--route contact] [--champs "nom,email,telephone?,sujet,message"] [--types "Devis|Question|Autre"]
//   node gabarits.mjs html [mêmes options]      affiche le formulaire à coller dans la page
// Entraînement : le formulaire revendeur du cours, à l'identique. Vrai projet : textes, champs et tests adaptés.
// Options : --site site (dossier), --remplacer (le formulaire seulement, après accord). Réponse en JSON.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lireMode } from "../socle/mode.mjs";

const GABARITS = fileURLToPath(new URL("../gabarits/", import.meta.url));
const lire = (f) => readFileSync(join(GABARITS, f), "utf8").replaceAll("\r\n", "\n");
class Refus extends Error {}
const refuser = (m) => { throw new Refus(m); };

// Les champs possibles en vrai projet. Un point d'interrogation après le nom rend le champ facultatif.
const CHAMPS = {
  nom: { max: 80, label: "Ton nom", titre: "Nom", auto: "name", exemple: "Zoé Exemple" },
  email: { max: 254, label: "Ton email", titre: "Email", auto: "email", type: "email", exemple: "zoe@exemple.test" },
  telephone: { max: 30, label: "Ton téléphone", titre: "Téléphone", auto: "tel", type: "tel", exemple: "un numéro" },
  entreprise: { max: 120, label: "Ton entreprise", titre: "Entreprise", auto: "organization", exemple: "Atelier Témoin" },
  ville: { max: 80, label: "Ta ville", titre: "Ville", auto: "address-level2", exemple: "Lyon" },
  sujet: { max: 60, label: "Ta demande concerne", titre: "Sujet", exemple: null },
  message: { max: 1500, label: "Ton message", titre: "Message", exemple: "Bonjour,\nje voudrais un devis." },
};

/** Remplace un passage du gabarit, et s'arrête si le gabarit a changé : jamais de formulaire à moitié adapté. */
function changer(texte, avant, apres) {
  if (!(avant instanceof RegExp ? avant.test(texte) : texte.includes(avant))) throw new Error(`Gabarit inattendu, passage introuvable : ${avant}`);
  return texte.replace(avant, () => apres);
}

function lireArgs(args) {
  const o = { site: "site", remplacer: false };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--remplacer") o.remplacer = true;
    else if (/^--(site|route|champs|types)$/.test(args[i])) o[args[i].slice(2)] = args[++i];
    else refuser(`Option inconnue : ${args[i]}.`);
  }
  return o;
}

function plan(o, mode, profil) {
  if (mode === "entrainement") {
    if (o.champs || o.types || o.route) refuser("En entraînement, le formulaire est celui du cours : ni route, ni champs, ni types à choisir.");
    return { route: "revendeur" };
  }
  const route = o.route ?? "contact";
  if (!/^[a-z][a-z0-9-]{1,30}$/.test(route)) refuser("--route : des minuscules, des chiffres et des tirets, par exemple contact.");
  const champs = (o.champs ?? "nom,email,message").split(",").map((c) => c.trim()).filter(Boolean).map((c) => ({ nom: c.replace("?", ""), requis: !c.endsWith("?") }));
  for (const c of champs) if (!CHAMPS[c.nom]) refuser(`Champ inconnu : ${c.nom}. Possibles : ${Object.keys(CHAMPS).join(", ")}.`);
  if (new Set(champs.map((c) => c.nom)).size !== champs.length) refuser("Un champ est demandé deux fois.");
  for (const n of ["nom", "email"]) if (!champs.some((c) => c.nom === n && c.requis)) refuser(`Le champ ${n} est obligatoire : sans lui, tu ne peux pas répondre.`);
  if (!champs.some((c) => c.nom === "message")) refuser("Le champ message est nécessaire. Ajoute message, ou message? s'il est facultatif.");
  const types = (o.types ?? "").split("|").map((t) => t.trim()).filter(Boolean);
  if (champs.some((c) => c.nom === "sujet") !== types.length > 0) refuser('Le champ sujet va avec ses choix : --champs "nom,email,sujet,message" --types "Devis|Question|Autre".');
  if (types.some((t) => t.length > CHAMPS.sujet.max)) refuser(`Un choix de sujet dépasse ${CHAMPS.sujet.max} caractères.`);
  return { route, champs, types, projet: profil?.projet?.nom || "Site" };
}

const J = JSON.stringify;

function fonctionReelle({ route, champs, types, projet }) {
  let t = lire("api/revendeur.js");
  t = changer(t, "// Reçoit le formulaire de l'espace revendeur et envoie un seul email : à toi.", `// Reçoit le formulaire « ${route} » du site et envoie un seul email : à toi.`);
  t = changer(t, /const TYPES = \[.*\];\n/, `const SUJETS = [${types.map((x) => J(x)).join(", ")}];\n`);
  t = changer(t, /const CHAMPS = \{\n[\s\S]*?\n\};/, `const CHAMPS = {\n${champs.map((c) => `  ${c.nom}: { max: ${CHAMPS[c.nom].max}, requis: ${c.requis}${c.nom === "message" ? ", lignes: true" : ""} },`).join("\n")}\n};`);
  t = changer(t, /  if \(demande\.type && .*\n/, `  if (demande.sujet && !SUJETS.includes(demande.sujet) && !erreurs.includes("sujet")) erreurs.push("sujet");\n`);
  t = changer(t, /  const lignes = \[\n[\s\S]*?\n  \];/, `  const lignes = [\n${champs.map((c) => `    [${J(CHAMPS[c.nom].titre)}, d.${c.nom}${c.requis ? "" : ' || "(vide)"'}],`).join("\n")}\n  ];`);
  t = changer(t, /subject: `.*`,/, "subject: `Demande depuis le site : ${d.nom}`,");
  t = changer(t, `      "<p><strong>Marque fictive, exercice de formation.</strong></p>" +\n`, "");
  t = changer(t, `"Marque fictive, exercice de formation.\\n\\n" + `, "");
  t = changer(t, `sender: { name: "Natura Fizz (exercice)", email: expediteur }`, `sender: { name: ${J(projet)}, email: expediteur }`);
  if (!types.length) t = changer(changer(t, /const SUJETS = \[\];\n\n/, ""), /  if \(demande\.sujet && .*\n/, "");
  return t;
}

function testsReels({ route, champs, types }) {
  const a = (n) => champs.find((c) => c.nom === n);
  let t = lire("tests/revendeur.test.js");
  t = changer(t, "import revendeur from", "import formulaire from");
  t = changer(t, "revendeur.fetch(", "formulaire.fetch(");
  t = changer(t, "../api/revendeur.js", `../api/${route}.js`);
  t = changer(t, "https://exercice.test/api/revendeur", `https://exercice.test/api/${route}`);
  t = changer(t, /const BONNE = \{\n[\s\S]*?\n\};/, `const BONNE = {\n${champs.map((c) => `  ${c.nom}: ${J(c.nom === "sujet" ? types[0] : CHAMPS[c.nom].exemple)},`).join("\n")}\n};`);
  t = changer(t, "une demande complète part une fois, vers l'élève seulement", "une demande complète part une fois, vers toi seulement");
  t = changer(t, `etablissement: "Café\\r\\nBcc`, `nom: "Zoé\\r\\nBcc`);
  const cas = { nom: `["", "   ", "a".repeat(81), 42, ["a"], { a: 1 }]`, message: `["a".repeat(1501), 12]` };
  t = changer(t, /    etablissement: \["", .*\n    ville: .*\n    type: .*\n/, champs.filter((c) => !["nom", "email", "message"].includes(c.nom)).map((c) => `    ${c.nom}: [${c.requis ? '"", ' : ""}${c.nom === "sujet" ? '"hors liste"' : `"a".repeat(${CHAMPS[c.nom].max + 1})`}, 42],\n`).join(""));
  t = changer(t, `    message: ${cas.message},`, `    message: [${a("message").requis ? '"", ' : ""}"a".repeat(1501), 12],`);
  if (a("message").requis) t = changer(t, /test\("le message est facultatif"[\s\S]*?\n\}\);\n\n/, "");
  t = changer(t, `!ecrit.includes("Témoin")`, `!ecrit.includes("Exemple")`);
  t = t.replaceAll("eleve@example.com", "toi@exemple.test").replaceAll("@example.com", "@exemple.test");
  return t;
}

function htmlReel({ route, champs, types }) {
  const champ = (c) => {
    const d = CHAMPS[c.nom];
    const label = `${d.label}${c.requis ? "" : " (facultatif)"}`;
    const requis = c.requis ? " required" : "";
    const large = ["message", "sujet"].includes(c.nom) ? " large" : "";
    const saisie = c.nom === "message" ? `<textarea id="message" name="message" maxlength="${d.max}"${requis}></textarea>`
      : c.nom === "sujet" ? `<select id="sujet" name="sujet"${requis}>\n      <option value="">Choisis dans la liste</option>\n${types.map((t) => `      <option value="${t.replaceAll('"', "&quot;")}">${t.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</option>`).join("\n")}\n    </select>`
        : `<input id="${c.nom}" name="${c.nom}"${d.type ? ` type="${d.type}"` : ""} autocomplete="${d.auto}" maxlength="${d.max}"${requis}>`;
    return `  <div class="champ${large}">\n    <label for="${c.nom}">${label}</label>\n    ${saisie}\n  </div>`;
  };
  let t = lire("formulaire.html");
  t = changer(t, /<form [^>]*>\n[\s\S]*?(?=  <div class="piege")/, `<form class="formulaire" id="${route}" action="/api/${route}" method="post" novalidate>\n${champs.map(champ).join("\n")}\n`);
  return t;
}

const STYLE = `/* Formulaire : garde les noms de classes, remplace les couleurs par les variables de ta charte. */
.formulaire { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 1.4rem 1.6rem; position: relative; }
.champ { display: grid; gap: .35rem; align-content: start; }
.champ.large, .etat { grid-column: 1 / -1; }
.champ label { font-weight: 700; }
.champ :is(input, select, textarea) { font: inherit; width: 100%; min-height: 3rem; padding: .6rem .8rem; border: 1px solid currentColor; }
.champ textarea { min-height: 9rem; }
.champ [aria-invalid="true"] { outline: 2px solid var(--erreur); }
.piege { position: absolute; left: -200vw; width: 1px; height: 1px; overflow: hidden; }
.etat { min-height: 1.7rem; font-weight: 700; }
.etat[data-type="erreur"] { color: var(--erreur); }`;

function poser(chemin, contenu, r, remplacer = false) {
  if (existsSync(chemin) && !remplacer) { r.deja_la.push(chemin.replaceAll("\\", "/")); return; }
  mkdirSync(dirname(chemin), { recursive: true });
  writeFileSync(chemin, contenu, "utf8");
  r.crees.push(chemin.replaceAll("\\", "/"));
}

function base(o, mode, profil) {
  const r = { mode, crees: [], deja_la: [] };
  const entetes = [
    ...(mode === "entrainement" ? [["X-Robots-Tag", "noindex"]] : []),
    ["X-Content-Type-Options", "nosniff"], ["Referrer-Policy", "strict-origin-when-cross-origin"], ["X-Frame-Options", "DENY"],
  ];
  const nom = (mode === "entrainement" ? "natura-fizz-exercice" : profil?.projet?.nom ?? "site").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "site";
  const p = (f) => join(o.site, f);
  poser(p("vercel.json"), `${JSON.stringify({ $schema: "https://openapi.vercel.sh/vercel.json", headers: [{ source: "/(.*)", headers: entetes.map(([key, value]) => ({ key, value })) }] }, null, 2)}\n`, r);
  poser(p("package.json"), `${JSON.stringify({ name: nom, private: true, type: "module", scripts: { test: "node --test" } }, null, 2)}\n`, r);
  poser(p(".vercelignore"), ".env*\n.ottho\ntests\npackage-lock.json\n", r);
  poser(p(".gitignore"), ".env*\n!.env.example\n.vercel\nnode_modules\n", r);
  poser(p("robots.txt"), "User-agent: *\nAllow: /\n", r);
  for (const d of ["images", "polices"]) {
    if (!existsSync(d)) continue;
    if (existsSync(p(d))) { r.deja_la.push(`${o.site}/${d}`); continue; }
    cpSync(d, p(d), { recursive: true });
    r.crees.push(`${o.site}/${d}`);
  }
  return { ...r, a_faire: mode === "entrainement" ? "Écris index.html d'abord. Bandeau et balise noindex sur chaque page : l'en-tête est déjà réglé." : "Écris index.html d'abord. Ajoute l'adresse du plan du site dans robots.txt quand tu connais ton domaine." };
}

function formulaire(o, mode, profil) {
  const p = plan(o, mode, profil);
  const r = { mode, route: `/api/${p.route}`, crees: [], deja_la: [] };
  const exercice = mode === "entrainement";
  const js = lire("formulaire.js");
  poser(join(o.site, `api/${p.route}.js`), exercice ? lire("api/revendeur.js") : fonctionReelle(p), r, o.remplacer);
  poser(join(o.site, `tests/${p.route}.test.js`), exercice ? lire("tests/revendeur.test.js") : testsReels(p), r, o.remplacer);
  poser(join(o.site, "formulaire.js"), exercice ? js : changer(js, 'querySelector("#revendeur")', `querySelector("#${p.route}")`), r, o.remplacer);
  poser(join(o.site, ".env.example"), lire("env.example"), r);
  return { ...r, a_faire: `Lance « gabarits.mjs html » avec les mêmes options, colle le formulaire dans la page, puis « node --test » depuis le dossier ${o.site}.`, ...(r.deja_la.length && { attention: "Un fichier déjà présent n'a pas été touché. --remplacer l'écrase : demande l'accord avant." }) };
}

function html(o, mode, profil) {
  const p = plan(o, mode, profil);
  console.log(`<!-- Dans la page, à la place du formulaire -->\n${mode === "entrainement" ? lire("formulaire.html") : htmlReel(p)}\n<!-- Avant </body> -->\n<script src="formulaire.js" defer></script>\n\n/* Dans la feuille de styles */\n${STYLE}`);
}

const COMMANDES = { base, formulaire, html };
if (basename(process.argv[1] ?? "") === "gabarits.mjs") {
  const [commande, ...args] = process.argv.slice(2);
  try {
    if (!COMMANDES[commande]) refuser(`Commandes : ${Object.keys(COMMANDES).join(", ")}.`);
    const { mode, profil } = lireMode(process.cwd());
    if (!mode) refuser("Le mode n'est pas choisi. Lance d'abord /ottho-site:start.");
    const r = COMMANDES[commande](lireArgs(args), mode, profil);
    if (r) console.log(JSON.stringify(r, null, 2));
  } catch (erreur) {
    if (!(erreur instanceof Refus)) throw erreur;
    console.log(JSON.stringify({ refus: erreur.message }, null, 2));
    process.exitCode = 2;
  }
}
