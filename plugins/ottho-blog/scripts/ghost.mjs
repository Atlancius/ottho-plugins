// Voie Ghost du plugin ottho-blog : lire le blog, déposer un BROUILLON. Sans dépendance.
//   node ghost.mjs apercu <article>                   (montre l'appel prévu, n'envoie rien, marche dans les deux modes)
//   node ghost.mjs tester                             (vrai projet : lecture seule, vérifie l'adresse et la clé)
//   node ghost.mjs brouillon <article> [--remplacer]  (vrai projet : contrôle, puis dépose un brouillon)
// Ce script ne sait pas publier : le statut envoyé est toujours « draft », et il refuse de toucher un article en ligne.
// La clé vient de la variable d'environnement GHOST_ADMIN_KEY. Elle n'est ni affichée, ni écrite.
// API : https://docs.ghost.org/admin-api (lue le 27 décembre 2026)
import { createHmac } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { basename, extname } from "node:path";
import { controlerArticle, resoudreImage, resoudreLien, articlesDuCocon } from "./controles.mjs";
import { enHtml, echapper } from "./markdown.mjs";
import { listeDesSources } from "./page.mjs";
import { FICHIERS, Refus, ecrire, projet, refuser, trouverArticle } from "./projet.mjs";

const VERSION = "v6.0";
const GENRES = { ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".gif": "image/gif", ".svg": "image/svg+xml" };

function connexion(ctx) {
  if (ctx.mode !== "reel") refuser("Mode entraînement : aucun appel à Ghost. Montre l'aperçu avec la commande apercu.");
  const adresse = (ctx.reglages.url_admin ?? ctx.reglages.url_publique ?? "").replace(/\/+$/, "").replace(/\/ghost$/, "");
  if (!adresse) refuser("blog.json ne donne pas l'adresse du blog (url_publique). Lance la commande ghost.");
  const local = /^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?$/.test(adresse);
  if (!adresse.startsWith("https://") && !local) refuser("L'adresse du blog doit commencer par https:// : la clé voyage dans l'appel.");
  const cle = process.env.GHOST_ADMIN_KEY?.trim();
  if (!cle) refuser("La variable GHOST_ADMIN_KEY est vide. Range la clé Admin dans les variables d'environnement, puis relance l'assistant.");
  const [id, secret, reste] = cle.split(":");
  if (reste !== undefined || !/^[0-9a-f]{24}$/i.test(id) || !/^[0-9a-f]{64}$/i.test(secret ?? "")) refuser("GHOST_ADMIN_KEY n'a pas la forme d'une clé Admin (24 caractères, deux-points, 64 caractères). C'est peut-être la clé Content, ou une copie coupée.");
  return { adresse, id, secret };
}

/** Jeton de cinq minutes, signé avec la clé Admin. */
function jeton({ id, secret }) {
  const bloc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const iat = Math.floor(Date.now() / 1000);
  const corps = `${bloc({ alg: "HS256", typ: "JWT", kid: id })}.${bloc({ iat, exp: iat + 300, aud: "/admin/" })}`;
  return `${corps}.${createHmac("sha256", Buffer.from(secret, "hex")).update(corps).digest("base64url")}`;
}

async function appeler(acces, methode, chemin, corps) {
  const formulaire = corps instanceof FormData;
  let reponse;
  try {
    reponse = await fetch(`${acces.adresse}/ghost/api/admin/${chemin}`, {
      method: methode, redirect: "error", signal: AbortSignal.timeout(30_000),
      headers: { Authorization: `Ghost ${jeton(acces)}`, "Accept-Version": VERSION, ...(corps && !formulaire ? { "Content-Type": "application/json" } : {}) },
      body: corps ? (formulaire ? corps : JSON.stringify(corps)) : undefined,
    });
  } catch (e) { refuser(`Ghost ne répond pas à ${acces.adresse} (${e.cause?.code ?? e.name}). Vérifie l'adresse dans blog.json et que le blog est allumé.`); }
  const texte = await reponse.text();
  let json = null;
  try { json = JSON.parse(texte); } catch { /* page HTML : pas la bonne adresse */ }
  if (reponse.status === 404 && methode === "GET") return null;
  if (reponse.status === 401 || reponse.status === 403) refuser(`Ghost refuse la clé (${reponse.status}). Recopie la clé Admin de ton intégration, sans espace. L'offre Starter de Ghost(Pro) n'a pas d'intégration personnalisée.`);
  if (!reponse.ok) refuser(`Ghost répond ${reponse.status} : ${json?.errors?.[0]?.context ?? json?.errors?.[0]?.message ?? "sans détail"}`);
  if (!json) refuser(`${acces.adresse} répond, mais pas comme un blog Ghost. Vérifie l'adresse.`);
  return json;
}

/** Le contenu tel qu'il partira. Les liens vers d'autres articles prennent leur adresse publique. */
export function preparer(ctx, article, rapport) {
  const { entete } = article;
  const cocon = rapport[Symbol.for("cocon")];
  const blog = (ctx.reglages.url_publique ?? "https://ton-blog.example").replace(/\/+$/, "");
  const manquants = [], liens = [];
  const lien = (cible) => {
    const r = resoudreLien(ctx, cible);
    if (r.type === "externe") { liens.push(r.url); return r.url; }
    if (r.type === "ancre" || r.type === "contact") return cible;
    if (r.type === "article") {
      const connu = articlesDuCocon(cocon).find((a) => a.slug === r.slug);
      if (connu?.status === "published") return connu.adresse ?? `${blog}/${r.slug}/`;
    }
    const site = ctx.profil?.projet?.url?.replace(/\/+$/, "");
    if (r.type === "interne" && r.fichier && site) return `${site}/${ctx.court(r.fichier).slice(ctx.site.length + 1).replace(/(^|\/)index\.html$/, "$1")}`;
    manquants.push(cible);
    return cible;
  };
  const images = [];
  const { html } = enHtml(article.corps, { lien, image: (c, alt) => { images.push(c); return `<img src="${echapper(c)}" alt="${echapper(alt)}">`; } });
  const sources = listeDesSources(rapport[Symbol.for("faits")], liens);
  if (sources.length) html.push(`<h2>Sources</h2><ul>${sources.join("")}</ul>`);
  const post = {
    title: entete.titre, slug: entete.slug, html: html.join("\n"), status: "draft",
    custom_excerpt: entete.description.slice(0, 300), meta_title: entete.titre_seo ?? entete.titre, meta_description: entete.description,
    tags: [{ name: entete.rubrique }],
  };
  return { post, manquants, images, image: entete.image ? { fichier: resoudreImage(ctx, entete.image), alt: entete.image_alt } : null };
}

async function pret(ctx, nom, options) {
  const article = trouverArticle(ctx, nom);
  return { article, rapport: await controlerArticle(ctx, article, { enLigne: !options.includes("--hors-ligne") }) };
}

async function apercu(ctx, [nom, ...options]) {
  const { article, rapport } = await pret(ctx, nom, options);
  const { post, image, manquants } = preparer(ctx, article, rapport);
  return {
    titre: "Appel prévu, non envoyé", controle: rapport.accepte ? "passé" : `${rapport.refus.length} refus : corrige avant d'envoyer`, refus: rapport.refus,
    appels: [
      ...(image ? [{ methode: "POST", chemin: "/ghost/api/admin/images/upload/", fichier: image.fichier ? ctx.court(image.fichier) : null }] : []),
      { methode: "POST", chemin: "/ghost/api/admin/posts/?source=html", corps: { posts: [{ ...post, html: `${post.html.slice(0, 300)}...`, ...(image ? { feature_image: "adresse rendue par le premier appel", feature_image_alt: image.alt } : {}) }] } },
    ],
    liens_sans_adresse_publique: manquants, statut: "draft, toujours : c'est toi qui publies dans Ghost",
  };
}

async function tester(ctx) {
  const acces = connexion(ctx);
  const site = await appeler(acces, "GET", "site/");
  if (!site?.site) refuser(`${acces.adresse} répond, mais pas comme un blog Ghost. Vérifie l'adresse.`);
  const liste = await appeler(acces, "GET", "posts/?limit=5&order=updated_at%20desc&fields=title,slug,status,url,published_at");
  const dernier = (liste?.posts ?? []).find((p) => p.status === "published");
  ecrire(ctx.chemin(FICHIERS.reglages), {
    ...ctx.reglages, mode: "ghost", url_publique: ctx.reglages.url_publique ?? acces.adresse,
    lecture: "scripts/ghost.mjs du plugin ottho-blog, clé Admin", ecriture: "scripts/ghost.mjs du plugin ottho-blog, statut draft",
    credentials: "variable GHOST_ADMIN_KEY", statut_par_defaut: "draft", dernier_test: new Date().toLocaleDateString("fr-CA"),
  });
  return { connecte: true, blog: site.site.title, version: site.site.version, adresse: site.site.url, dernier_article: dernier ? { titre: dernier.title, date: dernier.published_at, adresse: dernier.url } : null, brouillons: (liste?.posts ?? []).filter((p) => p.status === "draft").map((p) => p.title), ecrit: FICHIERS.reglages };
}

async function brouillon(ctx, [nom, ...options]) {
  const acces = connexion(ctx);
  const { article, rapport } = await pret(ctx, nom, options);
  if (!rapport.accepte) return { envoye: false, accepte: false, refus: rapport.refus, a_faire: "Rien n'est parti : le contrôle a refusé l'article." };
  const { post, image, images, manquants } = preparer(ctx, article, rapport);
  if (manquants.length) refuser(`Ces liens n'ont pas d'adresse publique : ${manquants.join(", ")}. Rien n'est parti.`);
  if (images.length) refuser(`Images dans le texte : ${images.join(", ")}. Retire-les, puis ajoute-les dans l'éditeur de Ghost. Rien n'est parti.`);
  const existant = (await appeler(acces, "GET", `posts/slug/${encodeURIComponent(post.slug)}/`))?.posts?.[0];
  if (existant && existant.status !== "draft") refuser(`Un article « ${existant.title} » existe déjà à cette adresse, au statut ${existant.status}. Le plugin ne modifie jamais un article en ligne ou programmé : fais-le dans Ghost.`);
  if (existant && !options.includes("--remplacer")) refuser(`Un brouillon « ${existant.title} » existe déjà, modifié le ${String(existant.updated_at).slice(0, 10)}. Demande à l'élève s'il veut l'écraser, puis relance avec --remplacer.`);
  if (image) {
    const formulaire = new FormData();
    formulaire.append("file", new Blob([readFileSync(image.fichier)], { type: GENRES[extname(image.fichier).toLowerCase()] ?? "application/octet-stream" }), basename(image.fichier));
    formulaire.append("ref", basename(image.fichier));
    const recu = await appeler(acces, "POST", "images/upload/", formulaire);
    Object.assign(post, { feature_image: recu.images?.[0]?.url, feature_image_alt: image.alt });
  }
  const reponse = existant
    ? await appeler(acces, "PUT", `posts/${existant.id}/?source=html`, { posts: [{ ...post, updated_at: existant.updated_at }] })
    : await appeler(acces, "POST", "posts/?source=html", { posts: [post] });
  const cree = reponse.posts?.[0];
  if (cree?.status !== "draft") refuser(`Ghost annonce le statut « ${cree?.status} » au lieu de draft. Ouvre Ghost tout de suite et dépublie cet article.`);
  const chemin = ctx.chemin(FICHIERS.cocon);
  if (existsSync(chemin)) {
    const cocon = rapport[Symbol.for("cocon")];
    const a = (cocon?.filles ?? []).flatMap((f) => f.petites_filles ?? []).find((x) => x.slug === post.slug);
    if (a) { a.status = "draft"; a.ghost_id = cree.id; ecrire(chemin, cocon); }
  }
  return { envoye: true, statut: cree.status, titre: cree.title, a_relire: `${acces.adresse}/ghost/#/editor/post/${cree.id}`, a_faire: "Ouvre le brouillon, relis-le dans Ghost, puis publie-le toi-même.", avis: rapport.avis };
}

const COMMANDES = { apercu, tester, brouillon };
if (basename(process.argv[1] ?? "") === "ghost.mjs") {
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
