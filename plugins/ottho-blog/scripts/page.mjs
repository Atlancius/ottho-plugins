// Fabriquer la page d'un article dans site/magazine/, avec l'habillage du site de l'élève.
// L'en-tête, le pied, les feuilles de style et le menu viennent de sa page d'accueil : rien n'est imposé.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { lireJson } from "../socle/mode.mjs";
import { echapper, enHtml } from "./markdown.mjs";
import { resoudreImage, resoudreLien } from "./controles.mjs";
import { adressePublique, ecrire, enBarres, refuser } from "./projet.mjs";

const BANDEAU = "Marque fictive, exercice de formation";
const DEBUT = "<!-- ottho-blog : liste des articles, écrite par le plugin -->";
const FIN = "<!-- ottho-blog : fin de la liste -->";

/** Style de secours. Chargé avant celui du site : toute règle du site passe devant. */
const STYLE = `/* Mise en page des articles, écrite par le plugin ottho-blog.
   Chargée avant la feuille du site : pour changer une règle, écris la tienne dans ta feuille. */
:where(.bandeau) { margin: 0; padding: .6rem 1rem; text-align: center; font-size: .9rem; font-weight: 600; color: #fff; background: #1c1c1c; }
:where(.passer):not(:focus) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.article { padding: clamp(1.5rem, 5vw, 4rem) clamp(1.1rem, 3.2vw, 3rem); }
.article-tete > * + * { margin-top: 1rem; }
.article-corps { display: grid; grid-template-columns: minmax(0, 40rem) minmax(0, 24rem); justify-content: space-between; gap: 3rem; margin-top: 2rem; }
.article-corps.seul { grid-template-columns: minmax(0, 40rem); }
.prose { overflow-wrap: break-word; }
.prose > * + * { margin-top: 1.15rem; }
.prose h2 { margin-top: 2.4rem; line-height: 1.15; }
.prose h2, .prose h3 { scroll-margin-top: 6rem; }
.prose ul, .prose ol { padding-left: 1.3rem; }
.prose ul { list-style: disc; }
.prose ol { list-style: decimal; }
.prose blockquote { margin-left: 0; padding-left: 1.2rem; border-left: 2px solid currentColor; }
.prose pre, .tableau { overflow-x: auto; }
.prose table { border-collapse: collapse; width: 100%; }
.prose th, .prose td { text-align: left; vertical-align: top; padding: .6rem .8rem .6rem 0; border-bottom: 1px solid color-mix(in srgb, currentColor 25%, transparent); }
.prose img, .article-image img { display: block; max-width: 100%; height: auto; }
.article-image { margin: 0; align-self: start; }
.article-image figcaption { margin-top: .7rem; }
.sommaire { border-block: 1px solid color-mix(in srgb, currentColor 25%, transparent); padding: 1rem 0; }
.sommaire p { font-weight: 700; }
.prose .sommaire ul { list-style: none; padding: 0; margin: .4rem 0 0; }
.prose .sommaire li + li { margin-top: 0; }
.sommaire a { display: flex; align-items: center; min-height: 2.75rem; }
.sources { border-top: 1px solid color-mix(in srgb, currentColor 25%, transparent); padding-top: 1.2rem; }
.prose .sources h2 { margin: 0 0 .6rem; }
@media (max-width: 60rem) { .article-corps { grid-template-columns: minmax(0, 1fr); } .article-image { max-width: 24rem; } }
`;

/** Sans site : une page simple et lisible, à refaire quand le site existe. */
const SANS_SITE = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>body{margin:0;font:1.0625rem/1.6 system-ui,sans-serif;color:#1c1c1c;background:#fff}a{color:inherit}</style></head><body><main></main></body></html>`;

// ---------------------------------------------------------------- habillage

/** Première balise complète `nom` à partir de `depuis`, imbrications comprises. */
function balise(html, nom, depuis = 0) {
  const debut = new RegExp(`<${nom}(?=[\\s>])`, "gi");
  debut.lastIndex = depuis;
  const m = debut.exec(html);
  if (!m) return null;
  const toutes = new RegExp(`<(/?)${nom}(?=[\\s>])[^>]*>`, "gi");
  toutes.lastIndex = m.index;
  let niveau = 0;
  for (let t; (t = toutes.exec(html)); ) {
    niveau += t[1] ? -1 : 1;
    if (niveau === 0) return { debut: m.index, fin: toutes.lastIndex, html: html.slice(m.index, toutes.lastIndex) };
  }
  return null;
}

/** Réécrit les adresses d'un morceau de page pour qu'elles marchent depuis un autre dossier. */
function deplacer(html, deDossier, versDossier, page) {
  const traduire = (adresse) => {
    if (adresse.startsWith("#")) return `${enBarres(relative(versDossier, page))}${adresse}`;
    if (!adresse || /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/)/i.test(adresse)) return adresse;
    const [chemin, ...reste] = adresse.split(/(?=[?#])/);
    return enBarres(relative(versDossier, resolve(deDossier, chemin))) + reste.join("");
  };
  return html
    .replace(/(\s(?:href|src|poster|action)=)(["'])(.*?)\2/gi, (_, a, q, v) => `${a}${q}${traduire(v)}${q}`)
    .replace(/(\ssrcset=)(["'])(.*?)\2/gi, (_, a, q, v) => `${a}${q}${v.split(",").map((p) => { const [u, ...d] = p.trim().split(/\s+/); return [traduire(u), ...d].join(" "); }).join(", ")}${q}`)
    .replace(/url\((["']?)(?!data:|#)([^"')]+)\1\)/gi, (_, q, v) => `url(${q}${traduire(v)}${q})`);
}

/** Tout ce qu'on garde de la page d'accueil. */
export function habillage(ctx) {
  const accueil = ctx.chemin(ctx.site, "index.html");
  const existe = existsSync(accueil);
  const html = existe ? readFileSync(accueil, "utf8").replace(/^\uFEFF/, "") : SANS_SITE;
  const vers = ctx.chemin(ctx.pages);
  const bouger = (morceau) => {
    const retrait = Math.min(...morceau.split("\n").slice(1).filter((l) => l.trim()).map((l) => l.search(/\S/)), 99);
    return deplacer(morceau.replace(new RegExp(`\\n {${retrait === 99 ? 0 : retrait}}`, "g"), "\n"), dirname(accueil), vers, accueil);
  };
  const tete = balise(html, "head")?.html ?? "";
  const corps = html.slice(html.search(/<body[\s>]/i));
  const garder = (motif) => (tete.match(motif) ?? []).map(bouger);
  const main = balise(corps, "main");
  const avantMain = main ? corps.slice(0, main.debut) : corps;
  const entete = balise(avantMain, "header") ?? balise(avantMain, "nav");
  const apres = main ? corps.slice(main.fin) : corps;
  const pied = balise(apres, "footer");
  const lienPasser = avantMain.match(/<a\b[^>]*href=["']#[^"']+["'][^>]*>[^<]*<\/a>/i)?.[0];
  const bandeau = avantMain.match(new RegExp(`<(p|div|aside|section)\\b[^>]*>[^<]*${BANDEAU}[^<]*<\\/\\1>`, "i"))?.[0];
  return {
    existe,
    langue: html.match(/<html[^>]*\blang=["']([^"']+)/i)?.[1] ?? "fr",
    classeCorps: corps.match(/<body([^>]*)>/i)?.[1]?.match(/\sclass=["'][^"']*["']/i)?.[0] ?? "",
    noindex: /<meta[^>]*name=["']robots["'][^>]*noindex/i.test(tete),
    garde: [...garder(/<meta[^>]*name=["']theme-color["'][^>]*>/gi), ...garder(/<link\b[^>]*rel=["'](?:icon|shortcut icon|apple-touch-icon|preconnect|preload)["'][^>]*>/gi)],
    styles: garder(/<link\b[^>]*rel=["']stylesheet["'][^>]*>|<style\b[\s\S]*?<\/style>/gi),
    passer: lienPasser ? lienPasser.replace(/href=["'][^"']+["']/i, 'href="#contenu"') : '<a class="passer" href="#contenu">Aller au contenu</a>',
    bandeau: bandeau ? bouger(bandeau) : null,
    entete: entete ? bouger(entete.html).replace(/\saria-current=["'][^"']*["']/gi, "") : "",
    pied: pied ? bouger(pied.html) : "",
    scripts: (html.match(/<script\b[^>]*\bsrc=[^>]*>\s*<\/script>/gi) ?? []).map(bouger),
  };
}

// ---------------------------------------------------------------- images

/** Largeur et hauteur lues dans le fichier : la page ne saute pas pendant le chargement. */
export function dimensions(chemin) {
  const b = readFileSync(chemin);
  if (b.length > 24 && b.toString("latin1", 1, 4) === "PNG") return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.length > 30 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") {
    const genre = b.toString("latin1", 12, 16);
    if (genre === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    if (genre === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (genre === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i + 9 < b.length; ) {
      if (b[i] !== 0xff) { i++; continue; }
      if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

/** L'image doit vivre dans le site : elle y est copiée si besoin. Rend son chemin complet dans le site. */
function imageDuSite(ctx, cible) {
  const origine = resoudreImage(ctx, cible);
  if (!origine) refuser(`Image introuvable : ${cible}.`);
  const site = resolve(ctx.chemin(ctx.site));
  if (resolve(origine).startsWith(site + sep)) return origine;
  const destination = join(site, ctx.court(origine).startsWith("images/") ? ctx.court(origine) : join("images", origine.split(/[\\/]/).pop()));
  if (!existsSync(destination)) { mkdirSync(dirname(destination), { recursive: true }); copyFileSync(origine, destination); }
  return destination;
}

/** Entraînement : couleur et teinte du parfum photographié, lues dans le brief. */
function couleurs(ctx, image) {
  const chemin = ctx.chemin("brief", "parfums.json");
  if (!ctx.entrainement || !image || !existsSync(chemin)) return "";
  try {
    const liste = lireJson(chemin);
    const p = (Array.isArray(liste) ? liste : Object.values(liste).find(Array.isArray) ?? []).find((x) => Object.values(x.images ?? {}).includes(image.replace(/^site\//, "")));
    return p?.couleur && p?.teinte ? ` style="--couleur:${p.couleur};--teinte:${p.teinte}"` : "";
  } catch { return ""; }
}

// ---------------------------------------------------------------- page

const enFrancais = (date) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`)).replace(/^1 /, "1er ");
const indenter = (html, n) => html.split("\n").map((l) => (l ? " ".repeat(n) + l : l)).join("\n");
const attributImage = (chemin, vers, alt, plus = "") => {
  const d = dimensions(chemin);
  return `<img src="${enBarres(relative(vers, chemin))}"${d ? ` width="${d[0]}" height="${d[1]}"` : ""} alt="${echapper(alt)}"${plus}>`;
};
/** Titre affiché : apostrophe courbe, et jamais un « à » seul en bout de ligne. */
const titrer = (t) => echapper(t.replaceAll("'", "\u2019").replace(/ (à|a|y) /gi, " $1\u00A0").replace(/ ([:;!?»])/g, "\u00A0$1").replace(/« /g, "«\u00A0"));
const json = (objet) => JSON.stringify(objet, null, 2).replaceAll("<", "\\u003c");

export function listeDesSources(faits, liens) {
  const vues = new Map();
  for (const f of faits) if (f.statut === "réel avec source" && liens.includes(f.source) && !vues.has(f.source)) vues.set(f.source, f);
  return [...vues.values()].map((f) => {
    const nom = (f.source_nom ?? new URL(f.source).hostname).replaceAll("'", "\u2019");
    const date = /\b(?:19|20)\d{2}\b/.test(nom) || !f.date ? "" : `, vérifié le ${enFrancais(f.date)}`;
    return `<li><a href="${echapper(f.source)}">${echapper(nom)}</a>${date}</li>`;
  });
}

function enveloppe(ctx, h, { titre, description, corps, plus = [] }) {
  const robots = ctx.entrainement || h.noindex ? ['<meta name="robots" content="noindex">'] : [];
  const bandeau = h.bandeau ?? (ctx.entrainement ? `<p class="bandeau">${BANDEAU}</p>` : "");
  const tete = [
    '<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">', ...robots,
    `<title>${echapper(titre)}</title>`, `<meta name="description" content="${echapper(description)}">`,
    ...plus, ...h.garde, '<link rel="stylesheet" href="article.css">', ...h.styles,
  ];
  return `<!doctype html>
<html lang="${h.langue}">
<head>
${indenter(tete.join("\n"), 2)}
</head>
<body${h.classeCorps}>
${indenter([h.passer, bandeau, h.entete].filter(Boolean).join("\n"), 2)}
  <main id="contenu">
${indenter(corps, 4)}
  </main>
${indenter([h.pied, ...h.scripts].filter(Boolean).join("\n"), 2)}
</body>
</html>
`;
}

export function fabriquerPage(ctx, article, { faits = [], cocon = null } = {}) {
  const h = habillage(ctx);
  const vers = ctx.chemin(ctx.pages);
  const { entete } = article;
  const adresse = adressePublique(ctx, cocon);
  const fichier = join(vers, `${entete.slug}.html`);
  const cheminPage = enBarres(relative(ctx.chemin(ctx.site), fichier));
  // Sans adresse connue, un chemin relatif : il se lit par rapport à la page.
  const absolue = (fichier) => (adresse ? `${adresse}/${enBarres(relative(ctx.chemin(ctx.site), fichier))}` : enBarres(relative(vers, fichier)));
  const liens = [];
  const lien = (cible) => {
    const r = resoudreLien(ctx, cible);
    if (r.type === "externe") liens.push(r.url);
    return r.fichier ? enBarres(relative(vers, r.fichier)) + (r.ancre ? `#${r.ancre}` : "") : cible;
  };
  const { html, titres: tous } = enHtml(article.corps, { lien, image: (c, alt) => attributImage(imageDuSite(ctx, c), vers, alt, ' loading="lazy"') });
  const titres = tous.filter((t) => t.niveau === 2);
  const sources = titres.some((t) => t.id === "sources") ? [] : listeDesSources(faits, liens);
  if (sources.length) titres.push({ texte: "Sources", id: "sources" });
  const sommaire = titres.length >= 3 ? `<nav class="sommaire" aria-label="Dans cet article">
  <p>Dans cet article</p>
  <ul>
${titres.map((t) => `    <li><a href="#${t.id}">${echapper(t.texte)}</a></li>`).join("\n")}
  </ul>
</nav>` : "";
  const premier = html.findIndex((b) => b.startsWith("<p>"));
  const prose = [...html.slice(0, premier + 1), sommaire, ...html.slice(premier + 1), sources.length ? `<section class="sources" aria-labelledby="sources">
  <h2 id="sources">Sources</h2>
  <ul>
${indenter(sources.join("\n"), 4)}
  </ul>
</section>` : ""].filter(Boolean).join("\n");

  const image = entete.image ? imageDuSite(ctx, entete.image) : null;
  const legende = [entete.image_legende, ctx.entrainement && !/\bIA\b/.test(entete.image_legende ?? "") ? "Image créée par une IA pour l'exercice." : ""].filter(Boolean).join(" ").replaceAll("'", "\u2019");
  const figure = image ? `
  <figure class="article-image">
    <div class="scene"${couleurs(ctx, entete.image)}><span class="fond">${attributImage(image, vers, entete.image_alt ?? "")}</span></div>${legende ? `
    <figcaption>${echapper(legende)}</figcaption>` : ""}
  </figure>` : "";
  const magazine = "Le magazine";
  const corps = `<article class="article">
  <header class="article-tete">
    <p class="doux"><a href="index.html">${magazine}</a>, ${echapper(entete.rubrique)}, <time datetime="${entete.date}">${enFrancais(entete.date)}</time></p>
    <h1 class="affiche">${titrer(entete.titre)}</h1>
  </header>
  <div class="article-corps${image ? "" : " seul"}">
    <div class="prose">
${indenter(prose, 6)}
    </div>${figure}
  </div>
</article>`;

  const organisation = { "@type": "Organization", name: ctx.nom, url: adresse ? `${adresse}/` : absolue(ctx.chemin(ctx.site, "index.html")) };
  const donnees = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting", headline: entete.titre, description: entete.description, inLanguage: h.langue,
        datePublished: entete.date, dateModified: entete.mis_a_jour ?? entete.date,
        author: entete.auteur ? { "@type": "Person", name: entete.auteur } : organisation, publisher: organisation,
        ...(image ? { image: [absolue(image)] } : {}),
        mainEntityOfPage: absolue(fichier),
        ...(liens.length ? { citation: [...new Set(liens)] } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [["Accueil", organisation.url], [magazine, absolue(join(vers, "index.html"))], [entete.titre, absolue(fichier)]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
      },
    ],
  };
  const plus = [
    ...(adresse && !ctx.entrainement ? [`<link rel="canonical" href="${adresse}/${cheminPage}">`] : []),
    '<meta property="og:type" content="article">', `<meta property="og:title" content="${echapper(entete.titre)}">`, `<meta property="og:description" content="${echapper(entete.description)}">`,
    ...(adresse ? [`<meta property="og:url" content="${adresse}/${cheminPage}">`] : []),
    ...(image ? [`<meta property="og:image" content="${absolue(image)}">`] : []),
    `<script type="application/ld+json">\n${json(donnees)}\n</script>`,
  ];
  const titre = `${entete.titre_seo ?? entete.titre} | ${ctx.nom}`;
  ecrire(join(vers, "article.css"), STYLE);
  ecrire(fichier, enveloppe(ctx, h, { titre, description: entete.description, corps, plus }));
  return { fichier, titres, sources: sources.length, sansSite: !h.existe, sansAdresse: !adresse, url: adresse && !ctx.entrainement ? `${adresse}/${cheminPage}` : null };
}

// ---------------------------------------------------------------- accueil du magazine et plan du site

function extrait(ctx, article, vers) {
  const { entete } = article;
  const image = entete.image ? imageDuSite(ctx, entete.image) : null;
  return `<section class="section extrait">
  ${image ? `<a class="scene"${couleurs(ctx, entete.image)} href="${entete.slug}.html" tabindex="-1" aria-hidden="true"><span class="fond">${attributImage(image, vers, "", ' loading="lazy"')}</span></a>\n  ` : ""}<div class="corps">
    <p class="doux">${echapper(entete.rubrique)}</p>
    <h2 class="grand"><a href="${entete.slug}.html">${titrer(entete.titre)}</a></h2>
    <p>${titrer(entete.description)}</p>
  </div>
</section>`;
}

/** Met à jour la liste du magazine. Une page écrite à la main garde tout ce qu'elle contient. */
export function mettreAJourAccueil(ctx, articles) {
  const vers = ctx.chemin(ctx.pages);
  const fichier = join(vers, "index.html");
  const enLigne = articles.filter((a) => existsSync(join(vers, `${a.slug}.html`)) && a.entete.titre && a.entete.date).sort((a, b) => b.entete.date.localeCompare(a.entete.date));
  if (!existsSync(fichier)) {
    const h = habillage(ctx);
    const corps = `<section class="tete-page section">\n  <h1 class="affiche">Le magazine</h1>\n</section>\n${DEBUT}\n${enLigne.map((a) => extrait(ctx, a, vers)).join("\n")}\n${FIN}`;
    ecrire(fichier, enveloppe(ctx, h, { titre: `Le magazine | ${ctx.nom}`, description: `Les articles de ${ctx.nom}.`, corps }));
    return { fichier, action: "créé" };
  }
  let html = readFileSync(fichier, "utf8");
  const avant = html;
  const sansListe = html.includes(DEBUT) ? html.slice(0, html.indexOf(DEBUT)) + html.slice(html.indexOf(FIN)) : html;
  const aListe = enLigne.filter((a) => !new RegExp(`href=["'](?:[^"']*/)?${a.slug}\\.html`).test(sansListe)); // déjà présents à la main : on n'y touche pas
  const bloc = `${DEBUT}\n${aListe.map((a) => extrait(ctx, a, vers)).join("\n")}\n${FIN}`;
  if (html.includes(DEBUT) && html.includes(FIN)) html = html.slice(0, html.indexOf(DEBUT)) + bloc + html.slice(html.indexOf(FIN) + FIN.length);
  else if (aListe.length) html = /<\/main>/i.test(html) ? html.replace(/<\/main>/i, () => `${bloc}\n</main>`) : html.replace(/<\/body>/i, () => `${bloc}\n</body>`);
  if (html !== avant) ecrire(fichier, html);
  return { fichier, action: html === avant ? "inchangé" : "complété" };
}

/** Vrai projet : ajoute l'adresse au plan du site s'il existe. */
export function ajouterAuPlan(ctx, url, date) {
  const plan = ctx.chemin(ctx.site, "sitemap.xml");
  if (!url || !existsSync(plan)) return null;
  const xml = readFileSync(plan, "utf8");
  if (xml.includes(`<loc>${url}</loc>`) || !xml.includes("</urlset>")) return "inchangé";
  ecrire(plan, xml.replace("</urlset>", `  <url><loc>${url}</loc><lastmod>${date}</lastmod></url>\n</urlset>`));
  return "complété";
}
