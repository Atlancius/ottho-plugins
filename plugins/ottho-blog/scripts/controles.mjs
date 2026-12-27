// Contrôler blog/cocon.json, blog/faits.json et un article. Chaque refus dit la ligne, la cause et la correction.
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { lireJson } from "../socle/mode.mjs";
import { estUnPrix, faitQuiCouvre, nombres, racines } from "./chiffres.mjs";
import { ancre, liensDe, lignesVisibles, premierParagraphe, texteSimple } from "./markdown.mjs";
import { FICHIERS, estLaMaison, lireArticles } from "./projet.mjs";

export const STATUTS_FAIT = ["fictif", "réel avec source", "interne"];
export const ETATS = ["planned", "draft", "published"];
const INTENTIONS = ["informational", "transactional", "navigational"];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TIRETS = new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`);
const JOUR = 86_400_000;

export const normaliser = (t) => String(t ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const estUneDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "") && new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) === d;
const dateSure = (d) => { try { return estUneDate(d); } catch { return false; } };
export const memeAdresse = (a, b) => { const n = (u) => u.replace(/#.*$/, "").replace(/\/+$/, "").toLowerCase(); return n(a) === n(b); };
function adresseValide(u) {
  try { const url = new URL(u); return ["http:", "https:"].includes(url.protocol) && url.hostname.includes("."); } catch { return false; }
}
function lireFichier(ctx, nom) {
  const chemin = ctx.chemin(nom);
  if (!existsSync(chemin)) return { absent: true };
  try { return { contenu: lireJson(chemin) }; } catch (e) { return { erreur: `${nom} n'est pas un JSON valide : ${e.message}` }; }
}

// ---------------------------------------------------------------- faits.json

export function controlerFaits(ctx) {
  const refus = [], avis = [];
  const non = (regle, fait, correction) => refus.push({ regle, fait, correction });
  const { absent, erreur, contenu } = lireFichier(ctx, FICHIERS.faits);
  if (absent) return { absent: true, faits: [], refus: [{ regle: "faits", correction: "blog/faits.json n'existe pas. Écris les faits autorisés avant l'article." }], avis };
  if (erreur || !Array.isArray(contenu?.faits)) return { faits: [], refus: [{ regle: "faits", correction: erreur ?? "blog/faits.json doit contenir une liste « faits »." }], avis };
  if (!dateSure(contenu.verifie_le)) non("date", "verifie_le", "Écris la date du dernier contrôle, au format AAAA-MM-JJ.");
  const vus = new Set();
  const faits = contenu.faits.map((f, i) => {
    const nom = f?.id ?? `fait n° ${i + 1}`;
    if (!SLUG.test(f?.id ?? "")) non("identifiant", nom, "Un identifiant en minuscules, sans accent ni espace.");
    if (vus.has(f?.id)) non("identifiant", nom, "Deux faits portent ce nom : renomme l'un des deux.");
    vus.add(f?.id);
    if (!f?.fait?.trim()) non("fait", nom, "La phrase « fait » est vide.");
    if (!STATUTS_FAIT.includes(f?.statut)) non("statut", nom, `Statut attendu : ${STATUTS_FAIT.join(", ")}.`);
    if (!f?.source?.trim()) non("source", nom, "Dis d'où vient ce fait. Sans source, retire-le.");
    const date = f?.date ?? contenu.verifie_le;
    if (f?.date !== undefined && !dateSure(f.date)) non("date", nom, "Date au format AAAA-MM-JJ.");
    if (f?.statut === "réel avec source") {
      if (f.source?.trim() && !adresseValide(f.source)) non("source", nom, "Un fait réel demande l'adresse complète de la page lue (https://...). « D'après une étude » ne suffit pas.");
      if (!f.source_nom) avis.push(`${nom} : ajoute « source_nom », le nom de la page, pour la liste des sources de l'article.`);
      if (dateSure(date) && Date.now() - Date.parse(date) > 365 * JOUR) avis.push(`${nom} : vérifié le ${date}, il y a plus d'un an. Rouvre la source.`);
    }
    if (f?.statut === "fictif" && !ctx.entrainement) non("statut", nom, "Un fait fictif n'a pas sa place dans un vrai projet. Remplace-le ou retire-le.");
    const trouves = nombres(f?.fait ?? "");
    if (ctx.entrainement && trouves.some(estUnPrix)) non("prix", nom, "Aucun prix en entraînement, même en exemple : la marque n'en affiche pas.");
    const fichier = String(f?.source ?? "").match(/^[\w./-]+\.(?:md|json|csv|txt|pdf)/)?.[0];
    if (fichier && !existsSync(ctx.chemin(fichier))) avis.push(`${nom} : la source ${fichier} n'est pas dans le dossier.`);
    const datesDeSource = nombres(`${f?.source_nom ?? ""}`).filter((n) => !estUnPrix(n));
    return { ...f, id: nom, date, nombres: [...trouves, ...datesDeSource], racines: new Set(racines(`${f?.fait ?? ""} ${f?.source_nom ?? ""}`)) };
  });
  return { faits, refus, avis, a_ne_pas_ecrire: contenu.a_ne_pas_ecrire ?? [], verifie_le: contenu.verifie_le };
}

// ---------------------------------------------------------------- cocon.json

/** Toutes les petites-filles, avec leur fille. */
export const articlesDuCocon = (cocon) => (cocon?.filles ?? []).flatMap((f) => (f.petites_filles ?? []).map((a) => ({ ...a, fille: f })));

export function controlerCocon(ctx, propose) {
  const refus = [], avis = [];
  const non = (regle, ou, correction) => refus.push({ regle, ou, correction });
  const lu = propose ? { contenu: propose } : lireFichier(ctx, FICHIERS.cocon);
  if (lu.absent) return { absent: true, cocon: null, refus: [{ regle: "cocon", correction: "blog/cocon.json n'existe pas. Lance la commande cocon." }], avis };
  if (lu.erreur) return { cocon: null, refus: [{ regle: "cocon", correction: lu.erreur }], avis };
  const cocon = lu.contenu;
  const { mere, filles } = cocon ?? {};
  if (!mere?.slug || !mere?.title || !mere?.keyword_principal) non("mere", "mere", "Il faut slug, title et keyword_principal.");
  if (!Array.isArray(filles) || !filles.length) { non("filles", "filles", "Il faut au moins une fille."); return { cocon, refus, avis }; }
  if (filles.length < 3 || filles.length > 7) avis.push(`${filles.length} fille(s) : de 3 à 7, le plan reste lisible.`);

  const vus = { slug: new Map(), titre: new Map(), requete: new Map() };
  const unique = (genre, valeur, ou) => {
    const cle = normaliser(valeur);
    if (!cle) return;
    if (vus[genre].has(cle)) non(`${genre} en double`, ou, `« ${valeur} » sert déjà à ${vus[genre].get(cle)}. Deux pages sur le même sujet se gênent : garde la meilleure.`);
    else vus[genre].set(cle, ou);
  };
  const forme = (n, ou) => {
    if (!SLUG.test(n.slug ?? "")) non("slug", ou, "Un slug en minuscules, sans accent, mots séparés par un trait d'union.");
    if (!n.title) non("titre", ou, "Le titre manque.");
  };
  unique("titre", mere?.title, "la mère");
  unique("requete", mere?.keyword_principal, "la mère");
  for (const f of filles) {
    const ou = `fille ${f.slug ?? "sans nom"}`;
    forme(f, ou);
    unique("slug", f.slug, ou); unique("titre", f.title, ou); unique("requete", f.keyword, ou);
    if (!f.keyword) non("requete", ou, "La requête visée (keyword) manque.");
    if ((f.description ?? "").length > 160) avis.push(`${ou} : description de ${f.description.length} caractères, vise 160 au plus.`);
    if (f.status && !ETATS.includes(f.status)) non("etat", ou, `État attendu : ${ETATS.join(", ")}.`);
    if (!f.cta_principal) avis.push(`${ou} : pas d'action attendue du lecteur (cta_principal).`);
    if (!Array.isArray(f.petites_filles)) { non("petites_filles", ou, "La liste petites_filles manque."); continue; }
    if (f.petites_filles.length < 3 || f.petites_filles.length > 5) avis.push(`${ou} : ${f.petites_filles.length} article(s), vise 3 à 5.`);
    for (const a of f.petites_filles) {
      const ici = `article ${a.slug ?? "sans nom"}`;
      forme(a, ici);
      unique("slug", a.slug, ici); unique("titre", a.title, ici); unique("requete", a.keyword, ici);
      if (!a.keyword) non("requete", ici, "La requête visée (keyword) manque.");
      if (a.intent && !INTENTIONS.includes(a.intent)) non("intention", ici, `Intention attendue : ${INTENTIONS.join(", ")}.`);
      if (!ETATS.includes(a.status)) non("etat", ici, `État attendu : ${ETATS.join(", ")}.`);
      if (propose) continue;
      const ecrit = existsSync(ctx.chemin(ctx.articles, `${a.slug}.md`));
      if (a.status !== "planned" && !ecrit) avis.push(`${ici} : état « ${a.status} », mais ${ctx.articles}/${a.slug}.md n'existe pas.`);
      if (a.status === "published" && !a.adresse && !existsSync(ctx.chemin(ctx.pages, `${a.slug}.html`))) avis.push(`${ici} : publié selon le cocon, mais la page n'existe pas dans ${ctx.pages}/.`);
      if (a.status === "planned" && ecrit) avis.push(`${ici} : l'article est écrit, mais le cocon dit encore « planned ».`);
    }
  }
  if (!propose) {
    const connus = new Set(articlesDuCocon(cocon).map((a) => a.slug));
    for (const a of lireArticles(ctx)) if (!connus.has(a.slug)) avis.push(`${ctx.articles}/${a.slug}.md n'est rattaché à aucune fille du cocon.`);
  }
  return { cocon, refus, avis };
}

/** Un cocon neuf ne doit rien effacer de ce qui est déjà écrit. */
export function pertesDuCocon(ancien, nouveau) {
  const apres = new Map(articlesDuCocon(nouveau).map((a) => [a.slug, a]));
  return articlesDuCocon(ancien).filter((a) => a.status !== "planned").flatMap((a) => {
    const b = apres.get(a.slug);
    if (!b) return [`« ${a.title} » est déjà ${a.status === "draft" ? "écrit" : "en ligne"} et disparaît du nouveau cocon.`];
    return b.status === a.status ? [] : [`« ${a.title} » passe de ${a.status} à ${b.status}.`];
  });
}

// ---------------------------------------------------------------- article

/** Où mène un lien écrit dans un article. Les chemins se lisent depuis blog/articles/. */
export function resoudreLien(ctx, cible) {
  if (/^https?:\/\//i.test(cible)) return { type: "externe", url: cible };
  if (/^(mailto|tel):/i.test(cible)) return { type: "contact" };
  if (cible.startsWith("#")) return { type: "ancre", ancre: decodeURIComponent(cible.slice(1)) };
  if (/^[a-z][a-z0-9+.-]*:/i.test(cible) || cible.startsWith("//")) return { type: "interdit" };
  const [chemin, diese] = cible.split("#");
  const propre = decodeURIComponent(chemin.split("?")[0]);
  const autre = propre.match(/^(?:\.\/)?([^/]+)\.md$/);
  if (autre) return { type: "article", slug: autre[1], fichier: ctx.chemin(ctx.pages, `${autre[1]}.html`), ancre: diese };
  const base = propre.startsWith("/") ? ctx.chemin(ctx.site, propre) : resolve(ctx.chemin(ctx.articles), propre);
  const fichier = [base, `${base}.html`, join(base, "index.html")].find((f) => existsSync(f) && statSync(f).isFile());
  return { type: "interne", fichier: fichier ?? null, voulu: base, ancre: diese };
}

export function resoudreImage(ctx, cible) {
  return [ctx.chemin(cible), resolve(ctx.chemin(ctx.articles), cible), ctx.chemin(ctx.site, cible)].find((f) => ctx.dedans(f) && existsSync(f) && statSync(f).isFile()) ?? null;
}

const porteAncre = (html, id) => new RegExp(`\\s(?:id|name)=["']${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`).test(html);

/** Ouvre chaque adresse externe. Mort : 404, 410 ou site introuvable. Le reste est à ouvrir à la main. */
export async function ouvrirAdresses(urls, aller = fetch) {
  return Promise.all([...new Set(urls)].map(async (url) => {
    try {
      const r = await aller(url, { redirect: "follow", signal: AbortSignal.timeout(12_000), headers: { "user-agent": "Mozilla/5.0 (controle de liens)" } });
      await r.body?.cancel?.();
      if ([404, 410].includes(r.status)) return { url, etat: "mort", detail: `la page répond ${r.status}` };
      if (!r.ok) return { url, etat: "incertain", detail: `la page répond ${r.status}` };
      if (r.url && new URL(r.url).pathname === "/" && new URL(url).pathname !== "/") return { url, etat: "incertain", detail: "l'adresse renvoie vers l'accueil du site" };
      return { url, etat: "vivant" };
    } catch (e) {
      const code = e.cause?.code ?? e.name;
      return ["ENOTFOUND", "ECONNREFUSED", "ERR_INVALID_URL"].includes(code) ? { url, etat: "mort", detail: "site introuvable (ou connexion coupée)" } : { url, etat: "incertain", detail: `pas de réponse (${code})` };
    }
  }));
}

const SOURCE_VAGUE = /\bsources?\s*:|\b(?:selon|d['’]après)\s+(?:une?|la|le|les|des|l['’])\s*(?:\p{L}+\s+)?(?:études?|enquêtes?|rapports?|sondages?|chercheurs?|experts?|scientifiques?)\b|\b(?:une|des|plusieurs)\s+(?:études?|enquêtes?|sondages?)\b/iu;
const SOURCE_SIGLE = /\b[Ss]elon\s+(?:l['’]|la\s|le\s)?[A-Z]{3,}\b/;
/** « un client sur deux » : une statistique sans chiffre. « la moitié » : peut-être une recette, donc à relire. */
const SUR = /\b(?:une?|deux|trois|quatre|cinq|six|sept|huit|neuf)\s+(?:\p{L}+\s+){0,2}sur\s+(?:deux|trois|quatre|cinq|six|sept|huit|neuf|dix|vingt|cent)\b/iu;
const ENVIRON = /\b(?:la moitié|la majorité|la plupart|un tiers|un quart|(?:deux|trois) (?:tiers|quarts)|des (?:dizaines|centaines|milliers|millions))\b[^.!?;:]{0,40}/iu;

export async function controlerArticle(ctx, article, { enLigne = true, aller } = {}) {
  const refus = [], avis = [];
  const { entete, corps } = article;
  const non = (regle, ligne, extrait, correction) => refus.push({ regle, ligne, extrait, correction });
  const source = readFileSync(article.chemin, "utf8").replaceAll("\r\n", "\n").split("\n");
  const ligneDe = (champ) => source.findIndex((l) => l.startsWith(`${champ}:`)) + 1 || 1;

  // En-tête
  for (const champ of ["titre", "slug", "description", "requete", "rubrique", "date"]) if (!entete[champ]) non("entete", 1, champ, `Le champ « ${champ} » manque dans l'en-tête.`);
  if (entete.slug && !SLUG.test(entete.slug)) non("entete", ligneDe("slug"), entete.slug, "Un slug en minuscules, sans accent, mots séparés par un trait d'union.");
  else if (article.range && entete.slug && entete.slug !== article.slug) non("entete", ligneDe("slug"), entete.slug, `Le slug doit être le nom du fichier : ${article.slug}.`);
  if (entete.date && !dateSure(entete.date)) non("entete", ligneDe("date"), entete.date, "Date au format AAAA-MM-JJ.");
  if (entete.mis_a_jour && !dateSure(entete.mis_a_jour)) non("entete", ligneDe("mis_a_jour"), entete.mis_a_jour, "Date au format AAAA-MM-JJ.");
  if (entete.image && !resoudreImage(ctx, entete.image)) non("image", ligneDe("image"), entete.image, "Cette image n'est pas dans le dossier.");
  if (entete.image && !entete.image_alt) non("image", ligneDe("image"), entete.image, "Ajoute « image_alt » : une phrase qui décrit ce qu'on voit.");
  if ((entete.description ?? "").length > 160) avis.push(`Description de ${entete.description.length} caractères : Google la coupera sans doute, vise 160 au plus.`);
  if ((entete.titre_seo ?? entete.titre ?? "").length > 60) avis.push(`Titre de ${(entete.titre_seo ?? entete.titre).length} caractères : ajoute « titre_seo », plus court, pour l'onglet et Google.`);

  // Titres et requêtes en double
  const { cocon, ...coconLu } = controlerCocon(ctx);
  if (!coconLu.absent && !cocon) refus.push({ regle: "cocon", ligne: null, extrait: "blog/cocon.json", correction: coconLu.refus[0].correction });
  const autres = [
    ...lireArticles(ctx).filter((a) => a.slug !== article.slug).map((a) => ({ ou: `${ctx.articles}/${a.slug}.md`, titre: a.entete.titre, requete: a.entete.requete })),
    ...articlesDuCocon(cocon).filter((a) => a.slug !== article.slug).map((a) => ({ ou: `le cocon (${a.slug})`, titre: a.title, requete: a.keyword })),
    ...(cocon ? [{ ou: "la mère du cocon", titre: cocon.mere?.title, requete: cocon.mere?.keyword_principal }] : []),
  ];
  for (const [champ, nom] of [["titre", "titre"], ["requete", "requête"]]) {
    const jumeau = entete[champ] && autres.find((a) => normaliser(a[champ]) === normaliser(entete[champ]));
    if (jumeau) non(`${nom} en double`, ligneDe(champ), entete[champ], `Déjà pris par ${jumeau.ou}. Deux pages sur le même sujet se gênent : change l'angle ou complète l'autre article.`);
  }
  if (cocon && !articlesDuCocon(cocon).some((a) => a.slug === article.slug)) avis.push("Cet article n'est pas dans blog/cocon.json : ajoute-le à une fille, sinon aucun article ne pointera vers lui.");
  const h1 = corps.split("\n").filter((l) => /^#\s/.test(l));
  if (h1.length > 1) non("titre", null, h1[1], "Un seul titre principal (une seule ligne qui commence par « # »).");
  const h2 = corps.split("\n").filter((l) => /^##\s/.test(l)).map((l) => normaliser(texteSimple(l)));
  for (const t of new Set(h2.filter((t, i) => h2.indexOf(t) !== i))) non("titre en double", null, t, "Deux parties portent le même titre dans l'article.");

  // Faits, prix, nombres
  const { faits, refus: refusFaits, avis: avisFaits, a_ne_pas_ecrire = [] } = controlerFaits(ctx);
  for (const r of refusFaits) refus.push({ regle: `faits.json, ${r.regle}`, ligne: null, extrait: r.fait ?? "blog/faits.json", correction: r.correction });
  const liens = liensDe(article);
  const externes = liens.filter((l) => /^https?:/i.test(l.cible));
  const chiffres = [], relire = new Set(), utilises = new Set();
  const lignes = [...["titre", "titre_seo", "description", "image_alt", "image_legende"].filter((c) => entete[c]).map((c) => ({ ligne: ligneDe(c), texte: entete[c] })), ...lignesVisibles(article)];
  for (const { ligne, texte } of lignes) {
    if (TIRETS.test(texte)) non("tiret", ligne, texte.slice(0, 80), "Remplace le tiret long par une virgule, deux-points, des parenthèses ou un point.");
    if (/\[à fournir\]/i.test(texte)) non("à fournir", ligne, texte.slice(0, 80), "Une information manque encore. Demande-la, ou retire la phrase.");
    const part = texte.match(SUR)?.[0], environ = texte.match(ENVIRON)?.[0];
    if (part) {
      const fait = faits.find((f) => normaliser(f.fait).includes(normaliser(part)));
      if (fait) utilises.add(fait);
      else non("chiffre", ligne, part, "Une statistique, même en lettres, est un fait. Absente de blog/faits.json : ajoute-la avec sa source, ou retire-la.");
    }
    if (environ) relire.add(environ.trim());
    for (const n of nombres(texte)) {
      if (estUnPrix(n) && ctx.entrainement) { non("prix", ligne, n.extrait, "Aucun prix en entraînement : la marque n'en affiche pas. Retire-le."); continue; }
      if (n.article && !estUnPrix(n)) continue; // « un verre » n'est pas un chiffre
      const fait = faitQuiCouvre(n, faits);
      if (fait) { chiffres.push({ ligne, texte: n.extrait, fait: fait.id }); utilises.add(fait); continue; }
      if (n.lettres && !n.unite) { relire.add(n.extrait); continue; } // « trois recettes » : un compte, à relire
      const deja = refus.find((r) => r.cle === `${n.valeur}|${n.unite}|${n.unite ? "" : n.suite[0]}`);
      if (deja) { deja.aussi = [...(deja.aussi ?? []), ligne]; continue; }
      non(estUnPrix(n) ? "prix" : "chiffre", ligne, n.extrait, "Absent de blog/faits.json. Ajoute le fait avec sa source, corrige le nombre, ou retire-le.");
      Object.defineProperty(refus.at(-1), "cle", { value: `${n.valeur}|${n.unite}|${n.unite ? "" : n.suite[0]}`, enumerable: false });
    }
  }
  for (const l of lignesVisibles(article)) {
    const m = SOURCE_VAGUE.test(l.texte) || SOURCE_SIGLE.test(l.texte);
    if (m && !externes.some((e) => e.ligne === l.ligne)) non("source", l.ligne, l.texte.slice(0, 80), "Une source citée sans adresse. Mets le lien vers la page lue, ou retire la phrase.");
  }
  // Un fait vérifié ailleurs se cite : le lien doit être dans l'article
  for (const f of utilises) if (f.statut === "réel avec source" && adresseValide(f.source) && !externes.some((l) => memeAdresse(l.cible, f.source))) non("source", null, f.fait, `Ce fait vient de ${f.source} : mets ce lien dans la phrase.`);
  for (const f of faits) if (externes.some((l) => adresseValide(f.source) && memeAdresse(l.cible, f.source))) utilises.add(f);

  // Liens
  const ids = new Set(corps.split("\n").filter((l) => /^#{2,}\s/.test(l)).map((l) => ancre(texteSimple(l.replace(/^#+\s+/, "")))));
  const aOuvrir = [];
  let internes = 0;
  for (const l of liens) {
    if (l.image) {
      if (!resoudreImage(ctx, l.cible)) non("image", l.ligne, l.cible, "Cette image n'est pas dans le dossier.");
      if (!l.libelle.trim()) non("image", l.ligne, l.cible, "Décris l'image entre les crochets.");
      continue;
    }
    if (l.nu) { non("lien", l.ligne, l.cible, "Une adresse nue : écris [texte du lien](adresse)."); continue; }
    if (!l.libelle.trim()) non("lien", l.ligne, l.cible, "Ce lien n'a pas de texte.");
    if (/^(ici|cliquez? ici|lien|en savoir plus|lire la suite)$/i.test(l.libelle.trim())) avis.push(`Ligne ${l.ligne} : « ${l.libelle} » ne dit pas où mène le lien.`);
    const r = resoudreLien(ctx, l.cible);
    if (r.type === "interdit" || !l.cible) non("lien", l.ligne, l.cible || l.libelle, "Adresse vide ou de forme inconnue.");
    else if (r.type === "ancre") { if (!ids.has(r.ancre)) non("lien", l.ligne, l.cible, "Aucune partie de l'article ne porte cette ancre."); }
    else if (r.type === "externe") {
      const maison = estLaMaison(ctx, cocon, r.url);
      if (!maison && !faits.some((f) => adresseValide(f.source) && memeAdresse(f.source, r.url))) non("lien", l.ligne, r.url, "Adresse inventée ou jamais vérifiée : elle n'est la source d'aucun fait. Ouvre la page, ajoute-la à blog/faits.json, ou retire le lien.");
      else if (maison && ctx.entrainement) non("lien", l.ligne, r.url, "Le site de l'exercice n'a pas d'adresse en ligne. Écris le chemin du fichier, par exemple ../../site/parfums.html.");
      else aOuvrir.push(l);
    } else if (r.type === "article") {
      internes++;
      const dansCocon = articlesDuCocon(cocon).find((a) => a.slug === r.slug);
      if (!existsSync(ctx.chemin(ctx.articles, `${r.slug}.md`))) non("lien", l.ligne, l.cible, dansCocon ? "Cet article est prévu dans le cocon, mais pas encore écrit. Ajoute le lien quand il sera en ligne." : "Cet article n'existe pas.");
      else if (!existsSync(r.fichier) && !dansCocon?.adresse) non("lien", l.ligne, l.cible, "Cet article est écrit, mais sa page n'existe pas encore. Convertis-le d'abord.");
    } else if (r.type === "interne") {
      internes++;
      if (!r.fichier || !ctx.dedans(r.fichier)) non("lien", l.ligne, l.cible, "Lien mort : aucun fichier à cet endroit. Corrige l'adresse ou retire le lien.");
      else if (!resolve(r.fichier).startsWith(resolve(ctx.chemin(ctx.site)))) non("lien", l.ligne, l.cible, `Ce fichier n'est pas dans ${ctx.site}/ : un visiteur ne l'ouvrira jamais.`);
      else if (r.ancre && !porteAncre(readFileSync(r.fichier, "utf8"), r.ancre)) non("lien", l.ligne, l.cible, `La page existe, mais pas l'ancre « ${r.ancre} ».`);
    }
  }
  if (aOuvrir.length && !enLigne) avis.push("Liens externes non ouverts : relance sans --hors-ligne avant de mettre la page en ligne.");
  if (aOuvrir.length && enLigne) {
    const etats = await ouvrirAdresses(aOuvrir.map((l) => l.cible), aller);
    for (const l of aOuvrir) {
      const e = etats.find((x) => x.url === l.cible);
      if (e.etat === "mort") non("lien", l.ligne, l.cible, `Lien mort : ${e.detail}. Trouve la bonne page ou retire le fait.`);
      if (e.etat === "incertain") avis.push(`${l.cible} : ${e.detail}. Ouvre la page toi-même.`);
    }
  }
  if (internes < 2) avis.push(`${internes} lien(s) vers ton propre site : vise deux ou trois pages utiles au lecteur.`);

  // Passage à citer
  const mots = premierParagraphe(corps).split(/\s+/).filter(Boolean).length;
  if (mots < 40 || mots > 80) avis.push(`Premier paragraphe de ${mots} mots : vise 50 à 60 mots qui répondent seuls à la question.`);

  refus.sort((a, b) => (a.ligne ?? 0) - (b.ligne ?? 0));
  return {
    article: ctx.court(article.chemin), accepte: refus.length === 0,
    a_faire: refus.length ? "Montre chaque refus à l'élève, corrige, puis relance ce contrôle." : "Contrôle passé. Il ne juge ni le sens ni le ton : fais relire l'article.",
    refus, avis: [...avis, ...avisFaits], chiffres,
    a_relire: { comptes_en_lettres: [...relire], a_ne_pas_ecrire }, faits_utilises: [...utilises].map((f) => f.id), liens_internes: internes,
    [Symbol.for("faits")]: [...utilises], [Symbol.for("cocon")]: cocon,
  };
}
