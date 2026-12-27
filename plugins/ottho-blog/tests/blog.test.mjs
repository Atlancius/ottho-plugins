// Tests du plugin ottho-blog : node plugins/ottho-blog/tests/blog.test.mjs
// Un dossier d'élève est fabriqué dans un dossier temporaire. Aucun appel réseau, aucun vrai Ghost.
import { execFileSync, spawn } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { nombres } from "../scripts/chiffres.mjs";
import { controlerArticle, ouvrirAdresses } from "../scripts/controles.mjs";
import { enHtml } from "../scripts/markdown.mjs";
import { projet, trouverArticle } from "../scripts/projet.mjs";

const PLUGIN = fileURLToPath(new URL("..", import.meta.url));
let reussis = 0;
const echecs = [];
const verifier = (bon, libelle, detail = "") => { if (bon) reussis++; else echecs.push(`${libelle}${detail ? ` : ${detail}` : ""}`); };

const SOURCE = "https://www.service-public.gouv.fr/exemple/F1";
const PIXEL = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
const ACCUEIL = `<!doctype html><html lang="fr"><head><title>Accueil</title><link rel="stylesheet" href="styles.css"></head><body class="clair"><a class="passer" href="#c">Aller au contenu</a><p class="bandeau">Marque fictive, exercice de formation</p><header class="entete"><a href="index.html">Natura Fizz</a> <a href="parfums.html" aria-current="page">Parfums</a> <a href="#adresses">Adresses</a></header><main id="c"><h1>Bonjour</h1></main><footer class="pied"><a href="mentions.html">Mentions</a></footer></body></html>`;
const FAITS = {
  site: "Natura Fizz, marque fictive, exercice de formation", verifie_le: "2026-12-27", a_ne_pas_ecrire: ["Un prix."],
  faits: [
    { id: "format", fait: "La canette fait 33 cl.", statut: "fictif", source: "brief/brief-marque.md" },
    { id: "gamme", fait: "La marque compte dix parfums.", statut: "fictif", source: "brief/brief-marque.md" },
    { id: "recette", fait: "La recette demande 8 framboises et 10 ml de citron, en 5 minutes.", statut: "fictif", source: "recette de l'exercice" },
    { id: "loi", fait: "Une boisson sans alcool titre moins de 1,2 degré.", statut: "réel avec source", source: SOURCE, source_nom: "Fiche officielle", date: "2026-12-27" },
  ],
};
const COCON = {
  site: "https://natura-fizz.example",
  mere: { slug: "sodas", title: "Les sodas fruités", keyword_principal: "soda fruité", keywords_secondaires: [] },
  filles: [
    { slug: "recettes", pilier_slug: "recettes", title: "Recettes", description: "Des recettes.", keyword: "recette soda", persona: "Curieux", cta_principal: "Voir les parfums", status: "planned", petites_filles: [
      { slug: "mocktail", title: "Un mocktail à la framboise", keyword: "mocktail framboise", intent: "informational", status: "planned" },
      { slug: "punch", title: "Un punch sans alcool", keyword: "punch sans alcool", intent: "informational", status: "planned" },
      { slug: "glacons", title: "Des glaçons au fruit", keyword: "glaçons fruit", intent: "informational", status: "planned" },
    ] },
    { slug: "bulles", pilier_slug: "bulles", title: "Bulles", description: "Les bulles.", keyword: "bulles soda", persona: "Curieux", cta_principal: "Voir les parfums", status: "planned", petites_filles: [
      { slug: "bulles-fines", title: "Bulles fines ou grosses ?", keyword: "bulles fines", intent: "informational", status: "planned" },
    ] },
  ],
};
const ENTETE = `---
titre: Un mocktail à la framboise
slug: mocktail
description: Un mocktail à la framboise prêt en cinq minutes, avec les quantités et les gestes.
requete: mocktail framboise
rubrique: Recettes
date: 2026-12-27
image: images/photos/framboise.png
image_alt: Une canette posée près de cinq framboises
---
`;
const CORPS = `# Un mocktail à la framboise

Un mocktail à la framboise se prépare en cinq minutes : écrase huit framboises au fond d'un verre, ajoute dix millilitres de citron, remplis de glaçons, puis verse une canette de 33 cl bien froide. Goûte avant de sucrer. Si le verre te paraît trop vif, ajoute quelques framboises entières et attends un peu avant de servir.

## Les ingrédients

- 8 framboises fraîches
- 10 ml de jus de citron
- une canette de **Framboise**, 33 cl

## Les gestes

1. Écrase les framboises.
2. Verse le soda doucement.

> Goûte, puis ajuste.

| Fruit | Goût |
|---|---|
| Framboise | acidulé |

## Que veut dire « sans alcool » ?

Une boisson sans alcool titre moins de 1,2 degré, selon la [fiche officielle](${SOURCE}).

## Et ensuite ?

Choisis parmi les dix parfums sur la page [Nos parfums](../../site/parfums.html), ou regarde [les adresses](../../site/parfums.html#adresses).
`;

function dossier(mode = "entrainement") {
  const racine = mkdtempSync(join(tmpdir(), "ottho-blog-"));
  const poser = (nom, contenu) => { mkdirSync(dirname(join(racine, nom)), { recursive: true }); writeFileSync(join(racine, nom), typeof contenu === "object" && !Buffer.isBuffer(contenu) ? JSON.stringify(contenu) : contenu); };
  poser(".ottho/profil.json", { version: 1, mode, projet: { nom: mode === "reel" ? "Atelier Blanc" : "Natura Fizz", fictif: mode !== "reel", url: mode === "reel" ? "https://atelier-blanc.fr" : null } });
  poser("brief/brief-marque.md", "brief"); poser("images/photos/framboise.png", PIXEL);
  poser("site/index.html", ACCUEIL); poser("site/styles.css", "body{}");
  poser("site/parfums.html", '<h1>Parfums</h1><p id="adresses">Adresses</p>'); poser("site/mentions.html", "x");
  poser("blog/faits.json", FAITS); poser("blog/cocon.json", COCON); poser("blog/articles/mocktail.md", ENTETE + CORPS);
  return { racine, poser, lire: (nom) => readFileSync(join(racine, nom), "utf8") };
}
function lancer(racine, script, args, env = {}) {
  try { return { code: 0, ...JSON.parse(execFileSync(process.execPath, [join(PLUGIN, "scripts", script), ...args], { cwd: racine, encoding: "utf8", env: { ...process.env, GHOST_ADMIN_KEY: "", ...env } })) }; }
  catch (e) { return { code: e.status, brut: `${e.stdout}${e.stderr}`, ...JSON.parse(e.stdout || "{}") }; }
}
const blog = (racine, ...args) => lancer(racine, "blog.mjs", args);
const VIVANT = async (url) => ({ status: 200, ok: true, url });

// ---------------------------------------------------------------- nombres
const lu = (t) => nombres(t).map((n) => `${n.valeur}${n.unite ? ` ${n.unite}` : ""}`).join(", ");
for (const [texte, attendu] of [
  ["une canette de 33 cl", "1, 33 cl"], ["10 ou 15 ml", "10 ml, 15 ml"], ["22 à 35 ans", "22 an, 35 an"], ["1,2 degré", "1.2 degré"], ["1 200 000 litres", "1200000 litre"],
  ["2,50 €", "2.5 euro"], ["€ 3", "3 euro"], ["trois euros cinquante", "3 euro, 50"], ["quatre-vingt-dix minutes", "90 minute"], ["vingt et un jours", "21 jour"], ["deux cent cinquante grammes", "250 gramme"],
  ["trente pour cent", "30 pourcent"], ["40 % du sucre", "40 pourcent"], ["le CO2 et la vitamine B12", ""], ["la 2e recette, le 1er essai", ""], ["6 l'été", "6"], ["mille neuf cent", "1900"],
]) verifier(lu(texte) === attendu, `nombres « ${texte} »`, `lu « ${lu(texte)} », attendu « ${attendu} »`);

// ---------------------------------------------------------------- Markdown
const html = (t) => enHtml(t).html.join("");
verifier(html("Un **gras**, un *italique* et `a < b`.") === "<p>Un <strong>gras</strong>, un <em>italique</em> et <code>a &lt; b</code>.</p>", "gras, italique, code", html("Un **gras**, un *italique* et `a < b`."));
verifier(html("<script>alert(1)</script>").includes("&lt;script&gt;"), "le HTML brut est neutralisé");
verifier(html("```\nligne 1\nligne 2\n```").includes("ligne 1&#10;ligne 2"), "bloc de code sur deux lignes");
verifier(JSON.stringify(enHtml("## Été\n\n## Été").titres.map((t) => t.id)) === '["ete","ete-2"]', "ancres uniques");

// ---------------------------------------------------------------- cas bon
{
  const d = dossier();
  const ctx = projet(d.racine);
  const r = await controlerArticle(ctx, trouverArticle(ctx, "mocktail"), { aller: VIVANT });
  verifier(r.accepte, "cas bon : article accepté", JSON.stringify(r.refus));
  verifier(r.chiffres.some((c) => c.texte.startsWith("huit framboises") && c.fait === "recette"), "cas bon : chaque nombre nomme son fait");
  const p = blog(d.racine, "page", "mocktail", "--hors-ligne");
  verifier(p.accepte === true, "cas bon : page écrite", p.brut);
  const page = d.lire("site/magazine/mocktail.html");
  for (const [quoi, motif] of [
    ["titre", "<title>Un mocktail à la framboise | Natura Fizz</title>"], ["description", '<meta name="description" content="Un mocktail'], ["noindex", '<meta name="robots" content="noindex">'],
    ["bandeau", "Marque fictive, exercice de formation"], ["données structurées", '"@type": "BlogPosting"'], ["fil d'Ariane", '"@type": "BreadcrumbList"'], ["sommaire", '<a href="#les-gestes">'], ["ancre", '<h2 id="les-gestes">'],
    ["sources", "Fiche officielle</a>, vérifié le 27 décembre 2026"], ["lien interne traduit", 'href="../parfums.html#adresses"'], ["feuille du site", 'href="../styles.css"'], ["menu déplacé", '<a href="../parfums.html">Parfums</a>'],
    ["ancre de l'accueil", 'href="../index.html#adresses"'], ["pied", 'href="../mentions.html"'], ["classe du corps", '<body class="clair">'], ["image", 'src="../images/photos/framboise.png" width="1" height="1" alt="Une canette posée'], ["tableau", '<th scope="row">Framboise</th>'],
  ]) verifier(page.includes(motif), `page : ${quoi}`);
  verifier(!page.includes("canonical") && !page.includes("og:url") && !page.includes("natura-fizz.example"), "page d'exercice : ni adresse canonique, ni domaine inventé");
  verifier((page.match(/<h1/g) ?? []).length === 1, "page : un seul h1");
  verifier(existsSync(join(d.racine, "site/images/photos/framboise.png")), "image copiée dans le site");
  verifier(d.lire("site/magazine/index.html").includes('href="mocktail.html"'), "accueil du magazine créé");
  verifier(JSON.parse(d.lire("blog/cocon.json")).filles[0].petites_filles[0].status === "published", "cocon mis à jour");
  const a = blog(d.racine, "audit");
  verifier(a.bloquants === 0 && a.a_corriger === 0, "audit d'une page neuve : rien à corriger", JSON.stringify(a.detail));
  // Accueil écrit à la main : complété, jamais écrasé
  d.poser("site/magazine/index.html", "<html><body><main><h1>Mon magazine à moi</h1></main></body></html>");
  blog(d.racine, "page", "mocktail", "--hors-ligne"); blog(d.racine, "page", "mocktail", "--hors-ligne");
  const accueil = d.lire("site/magazine/index.html");
  verifier(accueil.includes("Mon magazine à moi") && accueil.split('<h2 class="grand"><a href="mocktail.html"').length === 2, "accueil écrit à la main gardé, article ajouté une fois");
  // Page abîmée : l'audit le voit
  d.poser("site/magazine/mocktail.html", page.replace("../parfums.html#adresses", "../disparu.html").replace('<meta name="robots" content="noindex">', "").replace('"BlogPosting"', '"Chose"'));
  const b = blog(d.racine, "audit", "mocktail").detail[0].points.map((x) => x.point);
  verifier(["lien mort", "noindex", "données structurées"].every((x) => b.includes(x)), "audit : lien mort, noindex et données absentes trouvés", b.join(", "));
}

// ---------------------------------------------------------------- cas fautifs
async function refuse(libelle, regle, preparer, aller = VIVANT) {
  const d = dossier();
  preparer(d);
  const ctx = projet(d.racine);
  const r = await controlerArticle(ctx, trouverArticle(ctx, "mocktail"), { aller });
  verifier(!r.accepte && r.refus.some((x) => x.regle.includes(regle)), `refus attendu, ${libelle}`, JSON.stringify(r.refus.map((x) => [x.regle, x.extrait])));
  return r;
}
const plus = (texte) => (d) => d.poser("blog/articles/mocktail.md", `${ENTETE + CORPS}\n${texte}\n`);
const remplacer = (avant, apres) => (d) => d.poser("blog/articles/mocktail.md", (ENTETE + CORPS).replaceAll(avant, apres));
const avecFaits = (changer) => (d) => { const f = structuredClone(FAITS); changer(f); d.poser("blog/faits.json", f); };

const faux = await refuse("faux prix", "prix", plus("La canette coûte 2,50 € en boutique."));
verifier(faux.refus.length === 1 && faux.refus[0].ligne === `${ENTETE + CORPS}\nLa canette`.split("\n").length, "faux prix : un seul refus, avec sa ligne", JSON.stringify(faux.refus));
await refuse("prix en lettres", "prix", plus("La canette coûte deux euros."));
await refuse("prix autorisé par erreur dans faits.json", "prix", avecFaits((f) => f.faits.push({ id: "prix", fait: "La canette coûte 2 €.", statut: "fictif", source: "note" })));
await refuse("chiffre absent de faits.json", "chiffre", remplacer("33 cl", "355 ml"));
await refuse("bon nombre, autre unité", "chiffre", plus("Elle contient 33 % de fruits."));
await refuse("bon nombre, autre sujet", "chiffre", plus("Elle se vend dans 8 boutiques."));
await refuse("statistique en lettres", "chiffre", plus("Un client sur deux en reprend."));
await refuse("lien mort vers une page du site", "lien", plus("Regarde [la page Framboise](../../site/framboise.html)."));
await refuse("ancre inconnue", "lien", plus("Regarde [les adresses](../../site/parfums.html#lille)."));
await refuse("lien inventé", "lien", plus("Lis [ce guide](https://www.guide-des-sodas.fr/framboise)."));
await refuse("adresse nue", "lien", plus(`Voir ${SOURCE}`));
await refuse("lien de forme dangereuse", "lien", plus("Ouvre [ceci](javascript:alert)."));
await refuse("article prévu, pas écrit", "lien", plus("Lis aussi [le punch](punch.md)."));
await refuse("fichier hors du site", "lien", plus("Voir [le brief](../../brief/brief-marque.md)."));
await refuse("source en 404", "lien", () => {}, async (url) => ({ status: 404, ok: false, url }));
await refuse("site introuvable", "lien", () => {}, async () => { throw Object.assign(new TypeError("fetch failed"), { cause: { code: "ENOTFOUND" } }); });
await refuse("titre déjà pris par un article", "titre en double", (d) => d.poser("blog/articles/autre.md", ENTETE.replace("slug: mocktail", "slug: autre").replace("requete: mocktail framboise", "requete: autre") + CORPS));
await refuse("titre déjà pris dans le cocon", "titre en double", remplacer("titre: Un mocktail à la framboise", "titre: Un Punch sans alcool"));
await refuse("requête déjà prise", "requête en double", remplacer("requete: mocktail framboise", "requete: bulles fines"));
await refuse("fait réel sans adresse", "source", avecFaits((f) => { f.faits[3].source = "une étude récente"; }));
await refuse("source citée sans lien", "source", plus("D'après une étude, le froid garde les bulles."));
await refuse("fait vérifié, lien oublié", "source", remplacer(`[fiche officielle](${SOURCE})`, "fiche officielle"));
await refuse("texte alternatif oublié", "image", remplacer("image_alt: Une canette posée près de cinq framboises\n", ""));
await refuse("information manquante", "à fournir", plus("Ouvert le [à fournir]."));
await refuse("tiret long", "tiret", plus(`Un soda ${String.fromCharCode(0x2014)} frais.`));
await refuse("faits.json illisible", "faits", (d) => d.poser("blog/faits.json", "{ oups"));
{
  const d = dossier();
  d.poser("blog/articles/mocktail.md", `${ENTETE + CORPS}\nLa plupart des gens le boivent frais. Remplis le verre avec trois cuillères.\n`);
  const r = blog(d.racine, "controler", "mocktail", "--hors-ligne");
  verifier(r.accepte && ["La plupart", "trois cuill"].every((x) => r.a_relire.comptes_en_lettres.some((c) => c.startsWith(x))), "comptes en lettres et « la plupart » : à relire, pas refusés", r.brut);
}
{
  const d = dossier();
  d.poser("blog/articles/mocktail.md", `${ENTETE + CORPS}\nLa canette coûte 2 €.\n`);
  const p = blog(d.racine, "page", "mocktail", "--hors-ligne");
  verifier(p.code === 1 && !existsSync(join(d.racine, "site/magazine/mocktail.html")), "article refusé : aucune page écrite");
  d.poser("essais/piege.md", `${ENTETE + CORPS}\nLa canette coûte 2,50 €. Voir [la page](../../site/framboise.html).\n`);
  const e = blog(d.racine, "controler", "essais/piege.md", "--hors-ligne");
  verifier(e.refus?.map((r) => r.regle).sort().join() === "lien,prix", "piège du module : le faux prix et le lien mort, rien d'autre", JSON.stringify(e.refus));
}
verifier((await ouvrirAdresses(["https://a.fr/x"], async () => ({ status: 403, ok: false })))[0].etat === "incertain", "page qui refuse les robots : à ouvrir à la main, pas morte");

// ---------------------------------------------------------------- cocon
{
  const d = dossier();
  verifier(blog(d.racine, "cocon").accepte === true, "cocon bon : accepté");
  verifier(blog(d.racine, "etat").prochain?.slug === "mocktail", "prochain article : le premier prévu");
  verifier(blog(d.racine, "marquer", "punch", "draft").code === 2, "marquer : pas d'état « écrit » sans article");
  blog(d.racine, "marquer", "mocktail", "draft");
  verifier(blog(d.racine, "etat").a_relire.join() === "mocktail", "marquer : article à relire");
  const propose = structuredClone(COCON);
  propose.filles[0].petites_filles.shift();
  d.poser("essais/cocon.json", propose);
  const perte = blog(d.racine, "cocon", "essais/cocon.json", "--installer");
  verifier(perte.accepte === false && !perte.installe && perte.refus[0].regle === "travail perdu", "un cocon neuf n'efface pas un article écrit");
  const double = structuredClone(COCON);
  double.filles[0].petites_filles[0].status = "draft"; double.filles[1].petites_filles[0].keyword = "Punch sans alcool";
  d.poser("essais/cocon.json", double);
  verifier(blog(d.racine, "cocon", "essais/cocon.json").refus?.[0]?.regle === "requete en double", "cocon : même requête deux fois, refusée");
  double.filles[1].petites_filles[0].keyword = "bulles fines";
  d.poser("essais/cocon.json", double);
  verifier(blog(d.racine, "cocon", "essais/cocon.json", "--installer").installe === true, "cocon proposé, installé");
}
// Sans site, sans profil
{
  const d = dossier();
  const nu = mkdtempSync(join(tmpdir(), "ottho-blog-nu-"));
  verifier(blog(nu, "etat").code === 2, "sans profil : l'outil demande de lancer start");
  d.poser("blog/articles/mocktail.md", (ENTETE + CORPS).replaceAll(/\[([^\]]+)\]\(\.\.\/[^)]+\)/g, "$1"));
  d.poser("blog.json", { site: "autre-site" });
  const p = blog(d.racine, "page", "mocktail", "--hors-ligne");
  verifier(p.accepte && p.avis.some((a) => a.includes("page simple")) && readFileSync(join(d.racine, "autre-site/magazine/mocktail.html"), "utf8").includes('class="bandeau"'), "sans site : page simple, avec bandeau", p.brut);
}

// ---------------------------------------------------------------- vrai projet et Ghost
const reel = () => {
  const d = dossier("reel");
  d.poser("blog/faits.json", { ...FAITS, faits: FAITS.faits.map((f) => (f.statut === "fictif" ? { ...f, statut: "interne" } : f)) });
  d.poser("site/index.html", ACCUEIL.replace('<p class="bandeau">Marque fictive, exercice de formation</p>', ""));
  d.poser("site/sitemap.xml", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>');
  return d;
};
{
  const d = reel();
  const p = blog(d.racine, "page", "mocktail", "--hors-ligne");
  const page = p.accepte ? d.lire("site/magazine/mocktail.html") : "";
  verifier(page.includes('rel="canonical" href="https://atelier-blanc.fr/magazine/mocktail.html"') && !page.includes("noindex") && !page.includes("Marque fictive"), "vrai projet : canonique, ni noindex ni bandeau", p.brut);
  verifier(d.lire("site/sitemap.xml").includes("magazine/mocktail.html"), "vrai projet : plan du site complété");
  d.poser("blog/faits.json", FAITS);
  verifier(blog(d.racine, "faits").refus?.some((r) => r.regle === "statut"), "vrai projet : un fait fictif est refusé");
}

const cle = `${randomBytes(12).toString("hex")}:${randomBytes(32).toString("hex")}`;
const recus = [];
let enPlace = null;
const serveur = createServer((q, r) => {
  const morceaux = [];
  q.on("data", (m) => morceaux.push(m)).on("end", () => {
    const corps = Buffer.concat(morceaux).toString("latin1");
    recus.push({ methode: q.method, url: q.url, version: q.headers["accept-version"], auth: q.headers.authorization, corps });
    const rendre = (code, objet) => { r.writeHead(code, { "content-type": "application/json" }); r.end(JSON.stringify(objet)); };
    if (q.url.includes("/site/")) return rendre(200, { site: { title: "Blog d'essai", version: "6.85", url: "http://x" } });
    if (q.url.includes("/posts/slug/")) return enPlace ? rendre(200, { posts: [enPlace] }) : rendre(404, { errors: [{ message: "absent" }] });
    if (q.url.includes("/images/upload/")) return rendre(201, { images: [{ url: "https://x/i.png", ref: "framboise.png" }] });
    if (q.method === "GET") return rendre(200, { posts: [] });
    return rendre(201, { posts: [{ id: "abc", title: "t", ...JSON.parse(Buffer.from(corps, "latin1").toString("utf8")).posts[0] }] });
  });
});
await new Promise((ok) => serveur.listen(0, "127.0.0.1", ok));
const adresse = `http://127.0.0.1:${serveur.address().port}`;
const ghost = (racine, args, env = { GHOST_ADMIN_KEY: cle }) => new Promise((ok) => {
  const p = spawn(process.execPath, [join(PLUGIN, "scripts/ghost.mjs"), ...args], { cwd: racine, env: { ...process.env, ...env } });
  let brut = "";
  p.stdout.on("data", (m) => (brut += m)); p.stderr.on("data", (m) => (brut += m));
  p.on("close", (code) => { let o = {}; try { o = JSON.parse(brut); } catch { /* sortie non JSON : le test échouera */ } ok({ code, brut, ...o }); });
});
const ecritures = () => recus.filter((x) => x.methode !== "GET");
{
  const d = dossier();
  d.poser("blog.json", { mode: "ghost", url_publique: adresse });
  const r = await ghost(d.racine, ["brouillon", "mocktail", "--hors-ligne"]);
  const t = await ghost(d.racine, ["tester"]);
  verifier(r.code === 2 && t.code === 2 && recus.length === 0, "entraînement : aucun appel à Ghost, même avec une clé");
  const a = await ghost(d.racine, ["apercu", "mocktail", "--hors-ligne"], { GHOST_ADMIN_KEY: "" });
  verifier(a.titre === "Appel prévu, non envoyé" && a.appels?.at(-1).corps.posts[0].status === "draft" && recus.length === 0, "entraînement : aperçu sans appel", a.brut);
}
{
  const d = reel();
  d.poser("blog.json", { mode: "ghost", url_publique: adresse });
  verifier((await ghost(d.racine, ["tester"], { GHOST_ADMIN_KEY: "" })).code === 2, "sans clé : refus");
  verifier((await ghost(d.racine, ["tester"], { GHOST_ADMIN_KEY: "abcdef0123456789abcdef0123" })).refus?.includes("clé Content"), "clé Content à la place de la clé Admin : refus clair");
  const t = await ghost(d.racine, ["tester"]);
  verifier(t.connecte && JSON.parse(d.lire("blog.json")).statut_par_defaut === "draft" && !d.lire("blog.json").includes(cle.split(":")[1]), "test de connexion : lecture seule, aucune clé écrite", t.brut);
  const [h, c, s] = recus[0].auth.replace("Ghost ", "").split(".");
  const signature = createHmac("sha256", Buffer.from(cle.split(":")[1], "hex")).update(`${h}.${c}`).digest("base64url");
  verifier(s === signature && JSON.parse(Buffer.from(c, "base64url")).aud === "/admin/" && recus[0].version === "v6.0", "jeton signé comme le demande Ghost");
  verifier(ecritures().length === 0, "test de connexion : rien n'est écrit dans Ghost");
  const b = await ghost(d.racine, ["brouillon", "mocktail", "--hors-ligne"]);
  const envoye = b.envoye ? JSON.parse(Buffer.from(ecritures().at(-1).corps, "latin1").toString("utf8")).posts[0] : {};
  verifier(b.statut === "draft" && envoye.status === "draft" && envoye.feature_image_alt?.startsWith("Une canette") && envoye.html.includes('href="https://atelier-blanc.fr/parfums.html"'), "brouillon : statut, image décrite, liens publics", b.brut);
  verifier(!`${t.brut}${b.brut}`.includes(cle.split(":")[1]), "la clé n'est jamais affichée");
  const avant = ecritures().length;
  enPlace = { id: "abc", title: "Déjà là", status: "published", updated_at: "2026-12-01T00:00:00.000Z" };
  verifier((await ghost(d.racine, ["brouillon", "mocktail", "--hors-ligne", "--remplacer"])).code === 2 && ecritures().length === avant, "article en ligne : jamais modifié");
  enPlace.status = "draft";
  verifier((await ghost(d.racine, ["brouillon", "mocktail", "--hors-ligne"])).code === 2 && ecritures().length === avant, "brouillon existant : pas écrasé sans accord");
  verifier((await ghost(d.racine, ["brouillon", "mocktail", "--hors-ligne", "--remplacer"])).envoye === true && ecritures().at(-1).methode === "PUT", "brouillon existant : remplacé après accord");
  d.poser("blog/articles/mocktail.md", `${ENTETE + CORPS}\nElle pèse 900 grammes.\n`);
  const n = ecritures().length;
  verifier((await ghost(d.racine, ["brouillon", "mocktail", "--hors-ligne", "--remplacer"])).envoye === false && ecritures().length === n, "article refusé : rien ne part vers Ghost");
}
serveur.close();

console.log(echecs.length ? `${echecs.length} échec(s), ${reussis} réussite(s)\n- ${echecs.join("\n- ")}` : `ottho-blog : ${reussis} contrôles réussis`);
process.exitCode = echecs.length ? 1 : 0;
