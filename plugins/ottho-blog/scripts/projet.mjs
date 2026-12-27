// Le dossier de l'élève : mode, réglages du blog, lecture des fichiers.
import { existsSync, readdirSync, readFileSync, renameSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { lireJson, lireMode } from "../socle/mode.mjs";
import { lireArticle } from "./markdown.mjs";

export class Refus extends Error {}
export const refuser = (message) => { throw new Refus(message); };
export const enBarres = (chemin) => chemin.replaceAll("\\", "/");
export const FICHIERS = { cocon: "blog/cocon.json", faits: "blog/faits.json", reglages: "blog.json" };

/** Contexte de travail. Sans profil, on ne devine pas le mode : la commande start le demande. */
export function projet(depart = process.cwd()) {
  const { mode, chemin, profil, lisible } = lireMode(depart);
  if (!mode) refuser("Ce dossier n'a pas encore de mode. Lance start : la première question le règle.");
  if (!lisible) refuser("Le profil du dossier (.ottho/profil.json) est illisible. Montre-le à l'élève avant de continuer.");
  const racine = dirname(dirname(chemin));
  let reglages = {};
  if (existsSync(join(racine, FICHIERS.reglages))) {
    try { reglages = lireJson(join(racine, FICHIERS.reglages)); } catch { refuser("blog.json n'est pas un JSON valide."); }
  }
  const site = reglages.site ?? "site";
  const ctx = {
    racine, mode, profil, reglages, site, entrainement: mode === "entrainement",
    articles: reglages.articles ?? "blog/articles", pages: reglages.pages ?? enBarres(join(site, "magazine")),
    nom: profil?.projet?.nom ?? basename(racine),
  };
  ctx.chemin = (...morceaux) => join(racine, ...morceaux);
  ctx.court = (complet) => enBarres(relative(racine, complet));
  ctx.dedans = (complet) => resolve(complet) === resolve(racine) || resolve(complet).startsWith(resolve(racine) + sep);
  return ctx;
}

export function ecrire(chemin, contenu) {
  mkdirSync(dirname(chemin), { recursive: true });
  const texte = typeof contenu === "string" ? contenu : `${JSON.stringify(contenu, null, 2)}\n`;
  writeFileSync(`${chemin}.tmp`, texte, "utf8");
  renameSync(`${chemin}.tmp`, chemin); // jamais de fichier à moitié écrit
}

export function lireArticles(ctx) {
  const dossier = ctx.chemin(ctx.articles);
  if (!existsSync(dossier)) return [];
  return readdirSync(dossier).filter((n) => n.endsWith(".md")).sort().map((n) => ({ slug: n.slice(0, -3), chemin: join(dossier, n), ...lireArticle(readFileSync(join(dossier, n), "utf8")) }));
}

/** « mocktails-framboise » ou un chemin de fichier, par exemple essais/piege.md. */
export function trouverArticle(ctx, nom) {
  if (!nom) refuser("Donne le nom de l'article, par exemple mocktails-framboise.");
  const chemin = nom.endsWith(".md") ? resolve(ctx.racine, nom) : ctx.chemin(ctx.articles, `${nom}.md`);
  if (!ctx.dedans(chemin)) refuser("L'article doit être dans le dossier du projet.");
  if (!existsSync(chemin)) refuser(`Article introuvable : ${ctx.court(chemin)}.`);
  const range = dirname(chemin) === resolve(ctx.chemin(ctx.articles));
  const article = lireArticle(readFileSync(chemin, "utf8"));
  return { ...article, slug: range ? basename(chemin, ".md") : article.entete.slug ?? basename(chemin, ".md"), chemin, range };
}

/** Adresse publique du blog, si elle est connue. Sert aux données structurées et aux liens absolus. */
export function adressePublique(ctx, cocon) {
  const brute = ctx.reglages.url_publique ?? ctx.profil?.projet?.url ?? (/^https?:\/\//.test(cocon?.site ?? "") ? cocon.site : null);
  // En exercice, la seule adresse possible est celle du site d'essai sur Vercel : pas de domaine inventé dans la page.
  if (!brute || (ctx.entrainement && !/^https:\/\/[\w.-]+\.vercel\.app(\/|$)/.test(brute))) return null;
  return brute.replace(/\/+$/, "");
}

/** Une adresse de la maison : le blog, le site, ou le domaine du cocon. */
export function estLaMaison(ctx, cocon, url) {
  return [ctx.reglages.url_publique, ctx.profil?.projet?.url, cocon?.site].filter((a) => /^https?:\/\//.test(a ?? "")).map((a) => a.replace(/\/+$/, "").toLowerCase()).some((a) => url.toLowerCase() === a || url.toLowerCase().startsWith(`${a}/`));
}
