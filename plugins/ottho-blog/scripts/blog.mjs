// Outil du plugin ottho-blog. Sans dépendance, depuis le dossier de l'élève :
//   node blog.mjs etat                              (où en est le blog)
//   node blog.mjs regler                            (écrit blog.json)
//   node blog.mjs cocon [fichier --installer]       (contrôle, ou installe un cocon proposé)
//   node blog.mjs faits                             (contrôle blog/faits.json)
//   node blog.mjs controler <article> [--hors-ligne]
//   node blog.mjs page <article> [--hors-ligne]     (contrôle, puis écrit la page du site)
//   node blog.mjs marquer <article> planned|draft|published
//   node blog.mjs audit [article]
// Aucune commande ne publie, n'envoie ni ne dépense. Ghost a son propre script : ghost.mjs.
import { existsSync } from "node:fs";
import { basename, resolve } from "node:path";
import { lireJson } from "../socle/mode.mjs";
import { auditer } from "./audit.mjs";
import { ETATS, articlesDuCocon, controlerArticle, controlerCocon, controlerFaits, pertesDuCocon } from "./controles.mjs";
import { ajouterAuPlan, fabriquerPage, mettreAJourAccueil } from "./page.mjs";
import { FICHIERS, Refus, ecrire, lireArticles, projet, refuser, trouverArticle } from "./projet.mjs";

const EN_ATTENTE_MAX = 3;
const compter = (liste, etat) => liste.filter((a) => a.status === etat).length;

function etat(ctx) {
  const { cocon, absent, refus } = controlerCocon(ctx);
  const faits = controlerFaits(ctx);
  const articles = articlesDuCocon(cocon);
  const attente = articles.filter((a) => a.status === "draft");
  // Finir une branche avant d'en ouvrir une autre : la fille la plus avancée d'abord
  const avance = (f) => (f.petites_filles ?? []).filter((a) => a.status !== "planned").length;
  const suivant = [...(cocon?.filles ?? [])].sort((a, b) => avance(b) - avance(a)).flatMap((f) => (f.petites_filles ?? []).filter((a) => a.status === "planned").map((a) => ({ slug: a.slug, titre: a.title, requete: a.keyword, fille: f.title })))[0] ?? null;
  return {
    mode: ctx.mode, voie: ctx.reglages.mode === "ghost" ? "ghost" : "fichiers", reglages_ecrits: existsSync(ctx.chemin(FICHIERS.reglages)),
    site: existsSync(ctx.chemin(ctx.site, "index.html")) ? ctx.site : null, magazine: existsSync(ctx.chemin(ctx.pages, "index.html")),
    cocon: absent ? null : { valide: refus.length === 0, filles: cocon?.filles?.length ?? 0, articles: articles.length, a_ecrire: compter(articles, "planned"), a_relire: attente.length, pages_faites: compter(articles, "published") },
    faits: faits.absent ? null : { valide: faits.refus.length === 0, nombre: faits.faits.length, verifie_le: faits.verifie_le },
    articles_ecrits: lireArticles(ctx).map((a) => a.slug), a_relire: attente.map((a) => a.slug), prochain: suivant,
    serie: attente.length >= EN_ATTENTE_MAX ? `Trois articles attendent déjà ta relecture : relis-les avant d'en écrire d'autres.` : `Encore ${EN_ATTENTE_MAX - attente.length} article(s) possible(s) avant une relecture obligatoire.`,
  };
}

function regler(ctx) {
  if (ctx.reglages.mode && ctx.reglages.mode !== "dossier") return { inchange: FICHIERS.reglages, mode: ctx.reglages.mode };
  const adresse = ctx.entrainement ? null : ctx.profil?.projet?.url ?? null;
  ecrire(ctx.chemin(FICHIERS.reglages), {
    mode: "dossier", articles: ctx.articles, site: ctx.site, pages: ctx.pages, statut_par_defaut: "draft",
    ...(adresse ? { url_publique: adresse } : {}), ...ctx.reglages, ...(ctx.entrainement ? { exercice: true } : {}),
  });
  return { ecrit: FICHIERS.reglages };
}

function cocon(ctx, [fichier, ...options]) {
  if (!fichier) {
    const { cocon: lu, refus, avis } = controlerCocon(ctx);
    return { accepte: refus.length === 0, refus, avis, articles: articlesDuCocon(lu).length };
  }
  const chemin = resolve(ctx.racine, fichier);
  if (!ctx.dedans(chemin) || !existsSync(chemin)) refuser(`Fichier introuvable : ${fichier}.`);
  let propose;
  try { propose = lireJson(chemin); } catch (e) { refuser(`${fichier} n'est pas un JSON valide : ${e.message}`); }
  const { refus, avis } = controlerCocon(ctx, propose);
  const actuel = controlerCocon(ctx);
  if (!actuel.absent && !actuel.cocon) refus.push({ regle: "cocon", correction: "Le cocon actuel est illisible : montre-le à l'élève avant de le remplacer." });
  for (const perte of pertesDuCocon(actuel.cocon, propose)) refus.push({ regle: "travail perdu", correction: `${perte} Remets-le avec le même slug et le même état.` });
  const accepte = refus.length === 0;
  if (accepte && options.includes("--installer")) ecrire(ctx.chemin(FICHIERS.cocon), propose);
  return { accepte, installe: accepte && options.includes("--installer"), refus, avis, articles: articlesDuCocon(propose).length };
}

function faits(ctx) {
  const { faits: liste, refus, avis, a_ne_pas_ecrire } = controlerFaits(ctx);
  return { accepte: refus.length === 0, nombre: liste.length, refus, avis, a_ne_pas_ecrire };
}

const enLigne = (options) => ({ enLigne: !options.includes("--hors-ligne") });
const controler = (ctx, [nom, ...options]) => controlerArticle(ctx, trouverArticle(ctx, nom), enLigne(options));

function marquer(ctx, [slug, voulu, ...reste]) {
  if (!ETATS.includes(voulu)) refuser(`État attendu : ${ETATS.join(", ")}.`);
  const { cocon: lu } = controlerCocon(ctx);
  const article = articlesDuCocon(lu).find((a) => a.slug === slug);
  if (!article) refuser(`« ${slug} » n'est pas dans ${FICHIERS.cocon}.`);
  if (voulu !== "planned" && !existsSync(ctx.chemin(ctx.articles, `${slug}.md`))) refuser(`${ctx.articles}/${slug}.md n'existe pas encore.`);
  const adresse = reste.find((r) => r.startsWith("adresse="))?.slice(8);
  for (const f of lu.filles) {
    for (const a of f.petites_filles ?? []) if (a.slug === slug) Object.assign(a, { status: voulu }, adresse ? { adresse } : {});
    if (f.status) f.status = (f.petites_filles ?? []).some((a) => a.status === "published") ? "published" : f.status === "published" ? "draft" : f.status;
  }
  ecrire(ctx.chemin(FICHIERS.cocon), lu);
  return { ecrit: FICHIERS.cocon, article: slug, etat: voulu };
}

async function page(ctx, [nom, ...options]) {
  const article = trouverArticle(ctx, nom);
  if (!article.range) refuser(`Seul un article rangé dans ${ctx.articles}/ devient une page. Un essai reste dans son dossier.`);
  const rapport = await controlerArticle(ctx, article, enLigne(options));
  if (!rapport.accepte) return { ...rapport, page: null, a_faire: "Page non écrite : le contrôle a refusé l'article. Corrige, puis relance." };
  const p = fabriquerPage(ctx, article, { faits: rapport[Symbol.for("faits")], cocon: rapport[Symbol.for("cocon")] });
  const accueil = mettreAJourAccueil(ctx, lireArticles(ctx));
  const dansCocon = articlesDuCocon(rapport[Symbol.for("cocon")]).some((a) => a.slug === article.slug);
  if (dansCocon) marquer(ctx, [article.slug, "published"]);
  return {
    accepte: true, page: ctx.court(p.fichier), a_ouvrir: p.fichier, sommaire: p.titres.map((t) => t.texte), sources: p.sources,
    accueil: { fichier: ctx.court(accueil.fichier), action: accueil.action }, plan_du_site: ajouterAuPlan(ctx, p.url, article.entete.mis_a_jour ?? article.entete.date) ?? "sans objet",
    noindex: ctx.entrainement, cocon: dansCocon ? "published" : "article absent du cocon", avis: [...rapport.avis, ...(p.sansSite ? [`Aucun ${ctx.site}/index.html : page simple, sans l'habillage de ton site. Relance cette commande quand le site existe.`] : []), ...(p.sansAdresse && !ctx.entrainement ? ["L'adresse de ton site n'est pas connue : note projet.url dans le profil, puis relance. Sans elle, ni adresse canonique ni image de partage."] : [])],
    a_faire: "Ouvre la page dans un navigateur, en grand puis à la largeur d'un téléphone, avant de dire que c'est fait.",
  };
}

function audit(ctx, [slug]) {
  const pages = auditer(ctx, slug);
  if (!pages.length) refuser(slug ? `Page introuvable : ${ctx.pages}/${slug}.html.` : `Aucun article dans ${ctx.pages}/.`);
  const total = (niveau) => pages.reduce((n, p) => n + p.points.filter((x) => x.niveau === niveau).length, 0);
  return { pages: pages.length, bloquants: total("bloquant"), a_corriger: total("à corriger"), conseils: total("conseil"), detail: pages };
}

const COMMANDES = { etat, regler, cocon, faits, controler, page, marquer, audit };

if (basename(process.argv[1] ?? "") === "blog.mjs") {
  const [commande, ...args] = process.argv.slice(2);
  try {
    if (!COMMANDES[commande]) refuser(`Commandes : ${Object.keys(COMMANDES).join(", ")}.`);
    const reponse = await COMMANDES[commande](projet(), args);
    console.log(JSON.stringify(reponse, null, 2));
    if (reponse.accepte === false) process.exitCode = 1;
  } catch (erreur) {
    if (!(erreur instanceof Refus)) throw erreur;
    console.log(JSON.stringify({ refus: erreur.message }, null, 2));
    process.exitCode = 2;
  }
}

export { audit, cocon, controler, etat, faits, marquer, page, regler };
