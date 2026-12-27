// Relire les pages du magazine comme un moteur de recherche. Lecture seule.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { articlesDuCocon, controlerCocon, controlerFaits, memeAdresse, normaliser } from "./controles.mjs";
import { estLaMaison } from "./projet.mjs";

const attribut = (balise, nom) => balise.match(new RegExp(`\\s${nom}=(["'])([\\s\\S]*?)\\1`, "i"))?.[2] ?? null;
const sansBalises = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;|\u00A0/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const meta = (html, nom) => { const b = html.match(new RegExp(`<meta\\b[^>]*(?:name|property)=["']${nom}["'][^>]*>`, "i"))?.[0]; return b ? attribut(b, "content") : null; };

export function auditer(ctx, seul) {
  const dossier = ctx.chemin(ctx.pages);
  const pages = existsSync(dossier) ? readdirSync(dossier).filter((n) => n.endsWith(".html") && n !== "index.html" && (!seul || n === `${seul}.html`)).sort() : [];
  const { cocon } = controlerCocon(ctx);
  const { faits } = controlerFaits(ctx);
  const toutes = existsSync(dossier) ? readdirSync(dossier).filter((n) => n.endsWith(".html")) : [];
  const lus = Object.fromEntries(toutes.map((n) => [n, readFileSync(join(dossier, n), "utf8")]));
  const titres = new Map(), descriptions = new Map();
  for (const n of toutes) {
    const t = normaliser(sansBalises(lus[n].match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "")), d = normaliser(meta(lus[n], "description"));
    if (t) titres.set(t, [...(titres.get(t) ?? []), n]);
    if (d) descriptions.set(d, [...(descriptions.get(d) ?? []), n]);
  }
  const plan = existsSync(ctx.chemin(ctx.site, "sitemap.xml")) ? readFileSync(ctx.chemin(ctx.site, "sitemap.xml"), "utf8") : null;

  return pages.map((nom) => {
    const html = lus[nom], slug = nom.slice(0, -5), points = [];
    const dire = (niveau, point, constat, action) => points.push({ niveau, point, constat, action });
    const main = html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? html;
    const titre = sansBalises(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    if (!titre) dire("bloquant", "titre", "pas de balise title", "ajoute titre dans l'en-tête de l'article");
    else {
      if (titres.get(normaliser(titre)).length > 1) dire("bloquant", "titre", `le même que ${titres.get(normaliser(titre)).filter((n) => n !== nom).join(", ")}`, "change l'un des deux");
      if (titre.length > 65) dire("conseil", "titre", `${titre.length} caractères`, "ajoute titre_seo, plus court");
    }
    const description = meta(html, "description");
    if (!description) dire("bloquant", "description", "absente", "écris ce que le lecteur trouvera, en une ou deux phrases");
    else if (descriptions.get(normaliser(description)).length > 1) dire("à corriger", "description", "identique à celle d'une autre page", "écris-en une propre à cette page");
    const h1 = html.match(/<h1\b/gi)?.length ?? 0;
    if (h1 !== 1) dire("à corriger", "titre principal", `${h1} balise(s) h1`, "garde un seul titre principal");
    if ((main.match(/<h2\b/gi)?.length ?? 0) < 2) dire("conseil", "parties", "moins de deux titres de partie", "découpe le texte par question");
    const noindex = /noindex/i.test(meta(html, "robots") ?? "");
    if (ctx.entrainement && !noindex) dire("bloquant", "noindex", "absent sur une page d'exercice", "reconvertis la page");
    if (ctx.entrainement && !/Marque fictive, exercice de formation/i.test(html)) dire("bloquant", "bandeau", "absent sur une page d'exercice", "reconvertis la page");
    if (!ctx.entrainement && noindex) dire("bloquant", "noindex", "la page demande à Google de l'ignorer", "retire noindex de la page d'accueil, puis reconvertis");
    for (const b of html.match(/<img\b[^>]*>/gi) ?? []) if (attribut(b, "alt") === null) dire("à corriger", "image", `sans texte alternatif : ${attribut(b, "src")}`, "ajoute image_alt");
    const bloc = html.match(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/i)?.[1];
    if (!bloc) dire("à corriger", "données structurées", "absentes", "reconvertis la page avec le plugin");
    else {
      try {
        const objets = [JSON.parse(bloc)].flat().flatMap((o) => o["@graph"] ?? o);
        const a = objets.find((o) => /Article|BlogPosting/.test(o["@type"]));
        const manque = a ? ["headline", "datePublished", "dateModified", "author"].filter((c) => !a[c]) : ["Article"];
        if (manque.length) dire("à corriger", "données structurées", `il manque ${manque.join(", ")}`, "complète l'en-tête de l'article, puis reconvertis");
      } catch { dire("bloquant", "données structurées", "JSON illisible", "reconvertis la page"); }
    }
    let internes = 0;
    for (const b of html.match(/<a\b[^>]*>/gi) ?? []) {
      const href = attribut(b, "href");
      if (href === null || href === "") { dire("à corriger", "lien", "un lien sans adresse", "corrige ou retire"); continue; }
      if (href.startsWith("#")) { if (href.length > 1 && !new RegExp(`\\sid=["']${href.slice(1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`).test(html)) dire("à corriger", "lien", `ancre inconnue : ${href}`, "reconvertis la page"); continue; }
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue;
      const chemin = decodeURIComponent(href.split(/[?#]/)[0]);
      const base = chemin.startsWith("/") ? ctx.chemin(ctx.site, chemin) : resolve(dirname(join(dossier, nom)), chemin);
      if (![base, `${base}.html`, join(base, "index.html")].some((f) => existsSync(f) && statSync(f).isFile())) dire("bloquant", "lien mort", href, "corrige l'adresse");
      else if (main.includes(b) && !/index\.html$/.test(chemin)) internes++;
    }
    if (internes < 2) dire("conseil", "liens internes", `${internes} dans l'article`, "ajoute deux ou trois pages utiles au lecteur");
    if (!toutes.some((n) => n !== nom && new RegExp(`href=["'](?:[^"']*/)?${slug}\\.html`).test(lus[n]))) dire("à corriger", "page orpheline", "aucune page du magazine ne mène ici", "reconvertis la page pour l'ajouter à la liste");
    const prose = main.match(/class=["'][^"']*\bprose\b[^"']*["'][^>]*>([\s\S]*)/i)?.[1] ?? main;
    const mots = sansBalises(prose.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? "").split(" ").length;
    if (mots < 40 || mots > 80) dire("conseil", "passage à citer", `premier paragraphe de ${mots} mots`, "réponds à la question en 50 à 60 mots, compréhensibles seuls");
    const externes = [...prose.matchAll(/href=["'](https?:[^"']+)/gi)].map((m) => m[1]);
    if (!externes.length) dire("conseil", "sources", "aucune source liée", "normal pour une recette ou une coulisse, à compléter pour un sujet technique");
    for (const u of new Set(externes)) if (!estLaMaison(ctx, cocon, u) && !faits.some((f) => /^https?:/.test(f.source ?? "") && memeAdresse(f.source, u))) dire("à corriger", "sources", `${u} n'est pas dans faits.json`, "vérifie la page et ajoute le fait");
    const place = articlesDuCocon(cocon).find((a) => a.slug === slug);
    if (cocon && !place) dire("à corriger", "cocon", "cette page n'est dans aucune fille", "rattache-la avec la commande cocon");
    if (place && place.status !== "published") dire("conseil", "cocon", `le cocon dit « ${place.status} »`, "passe-la à published");
    if (!ctx.entrainement && plan && !plan.includes(`/${slug}`)) dire("à corriger", "plan du site", "absente de sitemap.xml", "reconvertis la page");
    const rang = { bloquant: 0, "à corriger": 1, conseil: 2 };
    points.sort((a, b) => rang[a.niveau] - rang[b.niveau]);
    return { page: ctx.court(join(dossier, nom)), points };
  });
}
