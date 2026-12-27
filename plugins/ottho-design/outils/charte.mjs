// Outils de charte : contrastes, comparaison d'une page avec DESIGN.md, relevé, planche.
//   node charte.mjs contraste "#13241C" "#F6F1E6"
//   node charte.mjs contrastes [DESIGN.md] [--paires encre/papier papier/foret] [--ecrire]
//   node charte.mjs comparer design/page.html [--charte DESIGN.md]
//   node charte.mjs relever ancienne-page.html | https://adresse-de-ton-site
//   node charte.mjs planche [DESIGN.md]
// Sans dépendance. Répond en JSON. Code 1 : quelque chose est à corriger. Code 2 : refus.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { lireMode } from "../socle/mode.mjs";

const MINIMUM = 4.5;
const GRAND_TITRE = 3;
const NOMS = { white: "ffffff", black: "000000", red: "ff0000", green: "008000", blue: "0000ff", gray: "808080", grey: "808080", silver: "c0c0c0", orange: "ffa500", gold: "ffd700", yellow: "ffff00", purple: "800080", pink: "ffc0cb", brown: "a52a2a", navy: "000080", teal: "008080", olive: "808000", maroon: "800000", lime: "00ff00", aqua: "00ffff", cyan: "00ffff", magenta: "ff00ff", fuchsia: "ff00ff", beige: "f5f5dc", ivory: "fffff0", snow: "fffafa", tomato: "ff6347", crimson: "dc143c", coral: "ff7f50", salmon: "fa8072", khaki: "f0e68c", indigo: "4b0082", violet: "ee82ee", turquoise: "40e0d0", tan: "d2b48c", whitesmoke: "f5f5f5", gainsboro: "dcdcdc", lightgray: "d3d3d3", lightgrey: "d3d3d3", darkgray: "a9a9a9", darkgrey: "a9a9a9", dimgray: "696969", dimgrey: "696969", slategray: "708090", hotpink: "ff69b4", deeppink: "ff1493", firebrick: "b22222", darkgreen: "006400", forestgreen: "228b22", seagreen: "2e8b57", lavender: "e6e6fa", linen: "faf0e6", seashell: "fff5ee", orchid: "da70d6", plum: "dda0dd", chocolate: "d2691e", darkorange: "ff8c00", goldenrod: "daa520", skyblue: "87ceeb", steelblue: "4682b4", royalblue: "4169e1", dodgerblue: "1e90ff", limegreen: "32cd32", mintcream: "f5fffa", honeydew: "f0fff0", aliceblue: "f0f8ff", ghostwhite: "f8f8ff", floralwhite: "fffaf0", antiquewhite: "faebd7", cornsilk: "fff8dc", wheat: "f5deb3" };
const SECOURS = new Set(["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded", "emoji", "math", "-apple-system", "blinkmacsystemfont", "segoe ui", "arial", "arial narrow", "helvetica", "helvetica neue", "impact", "haettenschweiler", "georgia", "times", "times new roman", "courier new", "verdana", "tahoma", "trebuchet ms", "apple color emoji", "segoe ui emoji"]);
const REPRISES = new Set(["inherit", "initial", "unset", "revert", "revert-layer"]);

/** Polices livrées avec Windows et macOS : aucun fichier à fournir. */
const POSTE = /^(arial|georgia|verdana|tahoma|trebuchet ms|times new roman|courier new|system-ui)$/i;
class Refus extends Error {}
const refuser = (message) => { throw new Refus(message); };
const simplifier = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[`*]/g, "").replace(/^-+/, "").replace(/[\s_-]+/g, " ").trim();
const nombre = (n) => n.toLocaleString("fr-FR", { maximumFractionDigits: 2 });

// ---- Couleurs ----
/** Rend « #RRGGBB » en majuscules, ou null. L'opacité est ignorée. */
export function versHex(texte) {
  const t = texte.trim().toLowerCase();
  let m = t.match(/^#([\da-f]{3,8})$/);
  if (m && [3, 4, 6, 8].includes(m[1].length)) {
    const h = m[1].length <= 4 ? [...m[1]].slice(0, 3).map((c) => c + c).join("") : m[1].slice(0, 6);
    return `#${h.toUpperCase()}`;
  }
  if (NOMS[t]) return `#${NOMS[t].toUpperCase()}`;
  m = t.match(/^(rgb|hsl)a?\(([^)]*)\)$/);
  if (!m) return null;
  const v = m[2].split(/[\s,/]+/).filter(Boolean);
  if (v.length < 3 || v.slice(0, 3).some((x) => Number.isNaN(parseFloat(x)))) return null;
  let rvb;
  if (m[1] === "rgb") rvb = v.slice(0, 3).map((x) => (x.endsWith("%") ? parseFloat(x) * 2.55 : parseFloat(x)));
  else {
    const [h, s, l] = [parseFloat(v[0]), parseFloat(v[1]) / 100, parseFloat(v[2]) / 100];
    const a = s * Math.min(l, 1 - l);
    rvb = [0, 8, 4].map((n) => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); });
  }
  return `#${rvb.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

/** Rapport de contraste, formule WCAG 2.2. */
export function rapport(a, b) {
  const lum = (hex) => {
    const [r, v, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * v + 0.0722 * bl;
  };
  const [clair, fonce] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (clair + 0.05) / (fonce + 0.05);
}
/** Deux décimales, sans jamais faire passer 4,496 pour 4,5. */
const arrondi = (r) => { const a = Math.round(r * 100) / 100; return [MINIMUM, GRAND_TITRE].some((s) => a >= s && r < s) ? Math.floor(r * 100) / 100 : a; };
const verdict = (r) => (r >= MINIMUM ? "oui" : r >= GRAND_TITRE ? "grand titre seulement" : "**jamais**");

// ---- DESIGN.md ----
function sections(texte) {
  const s = [{ titre: "", lignes: [] }];
  for (const ligne of texte.split(/\r?\n/)) {
    const m = ligne.match(/^#{1,4}\s+(.*)/);
    if (m) s.push({ titre: simplifier(m[1]), lignes: [] });
    else s.at(-1).lignes.push(ligne);
  }
  return s;
}
const rangees = (lignes) => lignes.filter((l) => /^\s*\|/.test(l) && !/^\s*\|[\s:|-]+\|\s*$/.test(l)).map((l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));

export function lireCharte(chemin) {
  if (!existsSync(chemin)) refuser(`${chemin} n'existe pas. Écris d'abord la charte : /ottho-design:charte.`);
  const texte = readFileSync(chemin, "utf8").replace(/^\uFEFF/, "");
  const permises = new Set([...texte.matchAll(/#[\da-f]{3,8}\b/gi)].map((m) => versHex(m[0])).filter(Boolean));
  const couleurs = [];
  const polices = [];
  let paires = [];
  for (const { titre, lignes } of sections(texte)) {
    if (/contraste/.test(titre)) { paires = rangees(lignes).slice(1).filter((r) => r.length >= 2).map((r) => [r[0], r[1]]); continue; }
    if (/police|typo/.test(titre)) { for (const r of rangees(lignes).slice(1)) polices.push({ nom: r[0].replace(/[`*"]/g, "").split(/[,(]/)[0].trim(), usage: r[1] ?? "" }); continue; }
    for (const r of rangees(lignes)) {
      const hex = r.slice(1).map((c) => versHex(c.replace(/[`*]/g, ""))).find(Boolean);
      if (hex) couleurs.push({ nom: r[0].replace(/[`*]/g, ""), cle: simplifier(r[0]), hex, role: r.at(-1), section: titre });
    }
  }
  return { chemin, texte, permises, couleurs, polices: polices.filter((p) => p.nom), paires };
}

/** « encre », « vert forêt » ou « #123456 » vers une couleur de la charte. */
function trouver(charte, nom) {
  const direct = versHex(nom.replace(/[`*]/g, ""));
  if (direct) return direct;
  const cle = simplifier(nom);
  return (charte.couleurs.find((c) => c.cle === cle) ?? charte.couleurs.find((c) => ` ${cle} `.includes(` ${c.cle} `)))?.hex ?? null;
}

function contrastes(args) {
  const { fichier, paires: demandees, ecrire } = lireArgs(args, "DESIGN.md");
  const charte = lireCharte(fichier);
  const paires = demandees.length ? demandees.map((p) => p.split("/")) : charte.paires;
  if (!paires.length) refuser("Aucune paire. Ajoute --paires texte/fond, par exemple --paires encre/papier papier/foret.");
  const resultats = paires.map(([texte, fond]) => {
    const [a, b] = [trouver(charte, texte ?? ""), trouver(charte, fond ?? "")];
    if (!a || !b) return { texte, fond, erreur: `« ${a ? fond : texte} » n'est pas dans la charte` };
    const r = rapport(a, b);
    return { texte, fond, rapport: arrondi(r), verdict: verdict(r) };
  });
  if (ecrire) {
    const bons = resultats.filter((r) => !r.erreur);
    const table = ["| Texte | Fond | Rapport | Verdict |", "|---|---|---|---|", ...bons.map((r) => `| ${r.texte} | ${r.fond} | ${nombre(r.rapport)} | ${r.verdict} |`)].join("\n");
    const bloc = `## Les contrastes\n\nRègle : 4,5 au minimum pour un texte, 3 pour un très grand titre ou un contour de champ. Rapports calculés avec la formule WCAG 2.2.\n\n${table}\n`;
    // Le tableau seul est réécrit : une note ajoutée à la main sous lui reste en place.
    const tableau = /(^##[^\n]*contraste[^\n]*\r?\n(?:(?!^## |^\|)[^\n]*\n)*)((?:^\|[^\n]*(?:\n|$))+)/im;
    const titre = /^##[^\n]*contraste[^\n]*\r?\n(?:\s*<[^>\n]*>[^\n]*\n)?/im;
    const contenu = bloc.slice(bloc.indexOf("\n") + 1);
    writeFileSync(fichier, tableau.test(charte.texte) ? charte.texte.replace(tableau, (_, tete) => `${tete}${table}\n`)
      : titre.test(charte.texte) ? charte.texte.replace(titre, () => `## Les contrastes\n${contenu}`)
        : `${charte.texte.trimEnd()}\n\n${bloc}`, "utf8");
  }
  const faibles = resultats.filter((r) => r.erreur || r.rapport < MINIMUM);
  return { charte: fichier, ecrit: ecrire, resultats, a_regler: faibles, a_faire: faibles.length ? "Chaque paire « a_regler » : assombris le texte, change de fond, ou garde-la en « jamais » et ne l'utilise pour aucun texte." : "Tous les textes sont lisibles.", code: faibles.some((r) => r.erreur) ? 1 : 0 };
}

// ---- Lire une page ----
const blanchir = (t) => t.replace(/[^\n]/g, " ");

/** Ne garde d'une page que ses styles, aux mêmes lignes. */
function stylesDuHtml(html) {
  const sortie = [...blanchir(html)];
  const poser = (debut, t) => { for (let i = 0; i < t.length; i++) sortie[debut + i] = t[i]; };
  const sansCommentaires = html.replace(/<!--[\s\S]*?-->/g, blanchir);
  for (const m of sansCommentaires.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) poser(m.index + m[0].indexOf(">") + 1, m[1]);
  const balises = sansCommentaires.replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/gi, blanchir);
  for (const m of balises.matchAll(/\sstyle\s*=\s*("([^"]*)"|'([^']*)')/gi)) poser(m.index + m[0].length - m[1].length, `{${m[2] ?? m[3]}}`);
  for (const m of balises.matchAll(/\s(fill|stroke|stop-color|bgcolor|color)\s*=\s*"([^"]*)"/gi)) poser(m.index, ` ${m[1]}:${m[2]}}`);
  for (const m of balises.matchAll(/<meta[^>]*theme-color[^>]*content="([^"]*)"/gi)) poser(m.index, `color:${m[1]}}`);
  return sortie.join("");
}

function sources(page) {
  const html = readFileSync(page, "utf8");
  const vus = new Set();
  const externes = [];
  const liste = [{ nom: basename(page), css: stylesDuHtml(html) }];
  const ajouter = (lien, depuis) => {
    const propre = lien.split(/[?#]/)[0];
    if (/^(https?:)?\/\//.test(lien)) { externes.push(lien); return; }
    const chemin = resolve(dirname(depuis), propre.replace(/^\//, ""));
    if (vus.has(chemin) || !existsSync(chemin)) return;
    vus.add(chemin);
    const css = readFileSync(chemin, "utf8");
    liste.push({ nom: relative(process.cwd(), chemin).replaceAll("\\", "/"), css });
    importer(css, chemin);
  };
  const importer = (css, depuis) => { for (const m of css.matchAll(/@import\s+(?:url\()?\s*["']?([^"');]+)/g)) ajouter(m[1], depuis); };
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const href = m[0].match(/href\s*=\s*["']([^"']+)/i)?.[1];
    if (href && /rel\s*=\s*["']?(stylesheet|preconnect|preload)/i.test(m[0])) ajouter(href, page);
  }
  for (const m of html.matchAll(/<(?:script|img|iframe)\b[^>]*\ssrc\s*=\s*["']((?:https?:)?\/\/[^"']+)/gi)) externes.push(m[1]);
  importer(liste[0].css, page);
  return { html, liste, externes: [...new Set(externes)] };
}

function declarations(liste) {
  const d = [];
  for (const { nom, css } of liste) {
    const propre = css.replace(/\/\*[\s\S]*?\*\//g, blanchir);
    let bloc = 0;
    let dernier = 0;
    for (const m of propre.matchAll(/([\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g)) {
      if (/[{}]/.test(propre.slice(dernier, m.index))) bloc++;
      dernier = m.index;
      d.push({ prop: m[1].toLowerCase(), valeur: m[2].trim(), ou: `${nom}:${propre.slice(0, m.index).split("\n").length}`, bloc: `${nom}#${bloc}` });
    }
  }
  return d;
}

const PEINT = /color|background|border|outline|fill|stroke|shadow|image|decoration|^--|^caret|^accent/;
function couleursDe({ prop, valeur }) {
  if (!PEINT.test(prop)) return [];
  const v = valeur.replace(/url\([^)]*\)/gi, " ").replace(/"[^"]*"|'[^']*'/g, " ");
  const illisibles = [...v.matchAll(/\b(oklch|oklab|lab|lch|hwb|color)\([^)]*\)/gi)].map((m) => ({ brut: m[0], hex: null }));
  const claires = [...v.matchAll(/#[\da-f]{3,8}\b|\b(?:rgb|hsl)a?\([^)]*\)/gi)].map((m) => ({ brut: m[0], hex: versHex(m[0]) })).filter((c) => c.hex);
  const nommees = [...v.replace(/var\([^)]*\)|--[\w-]+/g, " ").matchAll(/(?<![\w#-])[a-z]+(?![\w(-])/gi)].filter((m) => NOMS[m[0].toLowerCase()]).map((m) => ({ brut: m[0], hex: versHex(m[0]) }));
  return [...claires, ...nommees, ...illisibles];
}

/** Retire les fonctions, parenthèses imbriquées comprises. */
function sansFonctions(t) {
  let avant;
  do { avant = t; t = t.replace(/[\w-]+\([^()]*\)/g, " 1px "); } while (t !== avant);
  return t;
}
function policesDe({ prop, valeur }) {
  let v = null;
  if (prop === "font-family") v = valeur;
  else if (prop === "font") v = sansFonctions(valeur).replace(/^[^"',]*?[\d.]+(?:px|rem|em|%|pt|vw|vh)(?:\s*\/\s*[\d.]+\w*)?\s+/, "");
  else if (/^--/.test(prop) && /["']|\b(sans-serif|serif|monospace|system-ui)\b/.test(valeur) && valeur.includes(",") && !/\(/.test(valeur)) v = valeur;
  if (v === null) return [];
  return v.replace(/!important/i, "").split(",").map((x) => sansFonctions(x).replace(/\b1px\b/g, "").replace(/["']/g, "").trim()).filter((x) => x && !REPRISES.has(x.toLowerCase()) && !/^[\d.]/.test(x));
}

function ranger(liste) {
  const parValeur = new Map();
  for (const { valeur, ou } of liste) {
    const e = parValeur.get(valeur) ?? { valeur, fois: 0, ou: [] };
    e.fois++;
    if (e.ou.length < 4 && !e.ou.includes(ou)) e.ou.push(ou);
    parValeur.set(valeur, e);
  }
  return [...parValeur.values()].sort((a, b) => b.fois - a.fois);
}

function comparer(args) {
  const { fichier, charte: cheminCharte } = lireArgs(args);
  if (!fichier || !existsSync(fichier)) refuser(`Page introuvable : ${fichier ?? "donne son chemin"}.`);
  const charte = lireCharte(cheminCharte);
  const { liste, externes } = sources(fichier);
  const decl = declarations(liste);
  const nomsPolices = new Set(charte.polices.map((p) => p.nom.toLowerCase()));
  const variables = new Map();
  for (const d of decl) if (d.prop.startsWith("--") && !variables.has(d.prop)) variables.set(d.prop, d.valeur);
  const resoudre = (v, n = 0) => (n > 5 ? v : v.replace(/var\((--[\w-]+)(?:\s*,\s*([^()]*))?\)/g, (_, nom, defaut) => resoudre(variables.get(nom) ?? defaut ?? "", n + 1)));

  const couleurs = [];
  const illisibles = [];
  const polices = [];
  const utilisees = new Set();
  const blocs = new Map();
  for (const d of decl) {
    for (const c of couleursDe(d)) {
      if (!c.hex) illisibles.push({ valeur: c.brut, ou: d.ou });
      else if (charte.permises.has(c.hex)) utilisees.add(c.hex);
      else couleurs.push({ valeur: c.brut.startsWith("#") || NOMS[c.brut.toLowerCase()] ? c.brut : `${c.brut} (${c.hex})`, ou: d.ou });
    }
    policesDe(d).forEach((p, i) => {
      const cle = p.toLowerCase();
      if (nomsPolices.has(cle)) return;
      if (i > 0 && SECOURS.has(cle)) return;
      polices.push({ valeur: SECOURS.has(cle) ? `${p} (police de l'ordinateur, en premier choix)` : p, ou: d.ou });
    });
    if (d.prop === "color" || /^background(-color)?$/.test(d.prop)) {
      const b = blocs.get(d.bloc) ?? { ou: d.ou };
      const hex = couleursDe({ prop: d.prop, valeur: resoudre(d.valeur) });
      b[d.prop === "color" ? "texte" : "fond"] = hex.length === 1 && !/gradient|url\(/.test(d.valeur) ? hex[0].hex : null;
      blocs.set(d.bloc, b);
    }
  }
  const faibles = [...blocs.values()].filter((b) => b.texte && b.fond).map((b) => ({ texte: b.texte, fond: b.fond, rapport: arrondi(rapport(b.texte, b.fond)), ou: b.ou })).filter((b) => b.rapport < MINIMUM);
  const horsCharte = { couleurs: ranger(couleurs), polices: ranger(polices) };
  const conforme = !horsCharte.couleurs.length && !horsCharte.polices.length && !faibles.length && !illisibles.length;
  return {
    page: fichier, charte: cheminCharte, conforme,
    reste_a_mesurer: `Les contrastes à l'écran : lance regard.mjs ${fichier}. Ce script lit seulement le code, il ne voit pas un texte pâle posé sur le fond d'un autre bloc.`,
    couleurs_hors_charte: horsCharte.couleurs, polices_hors_charte: horsCharte.polices, contrastes_faibles_dans_le_code: faibles,
    ...(illisibles.length && { couleurs_a_ecrire_en_hexadecimal: ranger(illisibles) }),
    ...(externes.length && { charge_depuis_un_autre_site: externes }),
    couleurs_de_la_charte_utilisees: [...utilisees],
    code: conforme ? 0 : 1,
  };
}

async function relever(args) {
  const cible = args[0] ?? refuser("Donne un fichier ou une adresse.");
  let liste;
  if (/^https?:\/\//.test(cible)) {
    const lire = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(15_000) }); if (!r.ok) refuser(`${u} répond ${r.status}.`); return r.text(); };
    const html = await lire(cible);
    liste = [{ nom: "page", css: stylesDuHtml(html) }];
    const feuilles = [...html.matchAll(/<link\b[^>]*>/gi)].filter((m) => /stylesheet/i.test(m[0])).map((m) => m[0].match(/href\s*=\s*["']?([^"'\s>]+)/i)?.[1]).filter(Boolean);
    for (const f of feuilles.slice(0, 8)) try { liste.push({ nom: basename(new URL(f, cible).pathname), css: await lire(new URL(f.replaceAll("&amp;", "&"), cible)) }); } catch { /* une feuille absente n'empêche pas le relevé */ }
  } else {
    if (!existsSync(cible)) refuser(`Fichier introuvable : ${cible}.`);
    liste = sources(cible).liste;
  }
  const decl = declarations(liste);
  const couleurs = ranger(decl.flatMap((d) => couleursDe(d).filter((c) => c.hex).map((c) => ({ valeur: c.hex, ou: d.ou }))));
  const polices = ranger(decl.flatMap((d) => policesDe(d).filter((p) => !SECOURS.has(p.toLowerCase())).map((p) => ({ valeur: p, ou: d.ou }))));
  return { source: cible, couleurs: couleurs.slice(0, 16).map(({ valeur, fois }) => ({ valeur, fois })), polices: polices.slice(0, 8).map(({ valeur, fois }) => ({ valeur, fois })), a_faire: "La fréquence n'est pas le rôle. Fais confirmer à l'élève lesquelles sont vraiment les siennes.", code: 0 };
}

// ---- La planche : voir la charte avant de la valider ----
function planche(args) {
  const { fichier } = lireArgs(args, "DESIGN.md");
  const charte = lireCharte(fichier);
  if (!charte.couleurs.length || !charte.polices.length) refuser("Il manque le tableau des couleurs ou celui des polices dans la charte.");
  const e = (t) => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;").replace(/[`*]/g, "");
  const racine = dirname(resolve(fichier));
  const dossier = join(racine, "polices");
  const fichiers = existsSync(dossier) ? readdirSync(dossier).filter((f) => /\.(woff2?|ttf|otf)$/i.test(f)) : [];
  const fichierDe = (nom) => fichiers.find((f) => simplifier(f).startsWith(simplifier(nom)));
  const exercice = lireMode(racine).mode === "entrainement";
  const marque = charte.couleurs.filter((c) => /couleur/.test(c.section) && !/parfum|variable|gamme/.test(c.section));
  const autres = charte.couleurs.filter((c) => !marque.includes(c));
  const [fond, texte] = [trouver(charte, "papier") ?? trouver(charte, "fond"), trouver(charte, "encre") ?? trouver(charte, "texte")];
  const [f, t] = fond && texte ? [fond, texte] : ["#FFFFFF", "#111111"];
  const sur = (hex) => (rapport(hex, t) >= rapport(hex, f) ? t : f);
  const nuancier = (l) => l.map((c) => `<li style="background:${c.hex};color:${sur(c.hex)}"><b>${e(c.nom)}</b><span>${c.hex}</span>${/[a-z]{3}/i.test(c.role) && !versHex(c.role.replace(/[`*]/g, "")) ? `<small>${e(c.role)}</small>` : ""}</li>`).join("\n");
  const exemple = "Voix ambiguë d'un cœur qui, au zéphyr, préfère les jattes de kiwis";
  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Planche de la charte</title>
<style>
${charte.polices.filter((p) => fichierDe(p.nom)).map((p) => `@font-face{font-family:"${p.nom}";src:url("../polices/${encodeURIComponent(fichierDe(p.nom))}");font-weight:100 900}`).join("\n")}
*{box-sizing:border-box}body{margin:0;background:${f};color:${t};font:1rem/1.5 "${charte.polices.at(-1).nom}",system-ui,sans-serif}
main{max-width:72rem;margin:auto;padding:2rem 1.2rem 4rem}h2{margin:3rem 0 1rem;font-size:1rem;border-top:1px solid;padding-top:.6rem}
ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(11rem,1fr))}
li{min-height:9rem;padding:.9rem;display:flex;flex-direction:column}li small{margin-top:auto}
.police{border-top:1px solid;padding:1.2rem 0}.police p{margin:0;font-size:clamp(2rem,6vw,4.2rem);line-height:1.2;overflow-wrap:anywhere}
table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:.5rem;border-top:1px solid}.essai{padding:.3rem .7rem;font-weight:600}
.bandeau{margin:0;padding:.5rem 1.2rem;background:${t};color:${f};text-align:center}
</style>
</head>
<body>
${exercice ? '<p class="bandeau">Marque fictive, exercice de formation</p>\n' : ""}<main>
<h1>Planche de la charte</h1>
<p>Fabriquée à partir de ${e(basename(fichier))}. Regarde, puis dis ce que tu gardes.</p>
<h2>Les couleurs</h2>
<ul>${nuancier(marque)}</ul>
${autres.length ? `<h2>Les couleurs du contenu</h2>\n<ul>${nuancier(autres)}</ul>` : ""}
<h2>Les polices</h2>
${charte.polices.map((p) => `<div class="police"><p style="font-family:'${e(p.nom)}',serif">${exemple}</p>${e(p.nom)} : ${e(p.usage)}${fichierDe(p.nom) ? "" : POSTE.test(p.nom) ? " (police déjà présente sur la plupart des ordinateurs, un téléphone peut en montrer une voisine)" : " (fichier absent de <code>polices/</code>, tu vois une police de remplacement)"}</div>`).join("\n")}
<h2>Les textes lisibles</h2>
<table><tr><th>Exemple</th><th>Texte sur fond</th><th>Rapport</th><th>Pour un texte ?</th></tr>
${charte.paires.map(([a, b]) => [a, b, trouver(charte, a), trouver(charte, b)]).filter(([, , x, y]) => x && y).map(([a, b, x, y]) => `<tr><td><span class="essai" style="color:${x};background:${y}">Un texte à lire</span></td><td>${e(a)} sur ${e(b)}</td><td>${nombre(arrondi(rapport(x, y)))}</td><td>${e(verdict(rapport(x, y)))}</td></tr>`).join("\n")}
</table>
</main>
</body>
</html>
`;
  const sortie = join(racine, "design", "charte.html");
  mkdirSync(dirname(sortie), { recursive: true });
  writeFileSync(sortie, html, "utf8");
  return { planche: relative(process.cwd(), sortie).replaceAll("\\", "/"), polices_absentes: charte.polices.filter((p) => !fichierDe(p.nom) && !POSTE.test(p.nom)).map((p) => p.nom), a_faire: "Fais ouvrir la planche à l'élève avant de valider la charte.", code: 0 };
}

function lireArgs(args, defaut) {
  const r = { fichier: undefined, charte: "DESIGN.md", paires: [], ecrire: false };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--ecrire") r.ecrire = true;
    else if (args[i] === "--charte") r.charte = args[++i];
    else if (args[i] === "--paires") while (args[i + 1] && !args[i + 1].startsWith("--") && args[i + 1].includes("/") && !/\.md$/.test(args[i + 1])) r.paires.push(args[++i]);
    else r.fichier ??= args[i];
  }
  r.fichier ??= defaut;
  return r;
}

function contraste(args) {
  if (args.length < 2 || args.length % 2) refuser('Donne des paires : contraste "#13241C" "#F6F1E6".');
  const resultats = [];
  for (let i = 0; i < args.length; i += 2) {
    const [a, b] = [versHex(args[i]), versHex(args[i + 1])];
    if (!a || !b) refuser(`Couleur illisible : ${a ? args[i + 1] : args[i]}.`);
    resultats.push({ texte: a, fond: b, rapport: arrondi(rapport(a, b)), verdict: verdict(rapport(a, b)) });
  }
  return { resultats, code: resultats.some((r) => r.rapport < MINIMUM) ? 1 : 0 };
}

const COMMANDES = { contraste, contrastes, comparer, relever, planche };
if (basename(process.argv[1] ?? "") === "charte.mjs") {
  const [commande, ...args] = process.argv.slice(2);
  try {
    if (!COMMANDES[commande]) refuser(`Commandes : ${Object.keys(COMMANDES).join(", ")}.`);
    const { code, ...reponse } = await COMMANDES[commande](args);
    console.log(JSON.stringify(reponse, null, 2));
    process.exitCode = code;
  } catch (erreur) {
    if (!(erreur instanceof Refus)) throw erreur;
    console.log(JSON.stringify({ refus: erreur.message }, null, 2));
    process.exitCode = 2;
  }
}
