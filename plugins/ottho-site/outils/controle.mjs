// Contrôle le site : avant la mise en ligne, son référencement, son formulaire, puis en ligne.
//   node controle.mjs avant                     tout ce qui doit être vrai avant de publier, selon le mode
//   node controle.mjs seo                       titres, descriptions, images, liens, plan du site
//   node controle.mjs attaques                  casse le formulaire en local, Brevo simulé, aucun email
//   node controle.mjs en-ligne https://... [--rafale]   relit le site publié, sans envoyer d'email
// Option : --site site. Réponse en JSON. Code 1 : un contrôle bloquant échoue. Code 2 : refus.
// Sans dépendance.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { lireMode } from "../socle/mode.mjs";
import { creerServeur, entetesDuSite, rangerEmail } from "./serveur.mjs";

const BANDEAU = "Marque fictive, exercice de formation";
const SECRET = /(xkeysib-[\w-]{10,}|sk-[\w-]{20,}|gh[pousr]_\w{20,}|AKIA[0-9A-Z]{16}|re_[A-Za-z0-9]{16,}|vcp_\w{20,}|-----BEGIN [A-Z ]*PRIVATE KEY)/;
const A_REMPLIR = /\[à fournir[^\]]*\]|\[à compléter[^\]]*\]|lorem ipsum/i;
class Refus extends Error {}
const refuser = (m) => { throw new Refus(m); };
const slash = (c) => c.replaceAll("\\", "/");

/** Où une clé traîne dans un fichier, sans jamais donner sa valeur. Un `.env` rempli est normal, son modèle `.env.example` doit rester vide : lui n'est pas ignoré par Git. */
function clesOubliees(f) {
  const nom = basename(f);
  const modele = /^\.env\.(example|exemple|sample|template|dist)$/i.test(nom);
  if (/^\.env/.test(nom) && !modele) return [];
  const t = readFileSync(f, "utf8");
  if (!modele) return SECRET.test(t) ? [""] : [];
  const remplies = [...t.matchAll(/^[ \t]*(?:export[ \t]+)?(\w+)[ \t]*=[ \t]*(.*)$/gm)]
    .filter(([, v, valeur]) => SECRET.test(valeur) || (/KEY|CLE|TOKEN|SECRET|PASS/i.test(v) && valeur.replace(/^#.*|\s#.*$/, "").replace(/["'\s]/g, "")))
    .map(([, v]) => v);
  const conseil = "Efface la valeur, garde le nom. Si la clé est vraie, supprime-la chez le service et crées-en une autre.";
  if (remplies.length) return [` : ${remplies.join(", ")} a une valeur. ${conseil}`];
  return SECRET.test(t) ? [` : une clé est écrite hors des réglages. ${conseil}`] : [];
}

function parcourir(dossier) {
  return readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
    if (["node_modules", ".vercel", ".git"].includes(e.name)) return [];
    const c = join(dossier, e.name);
    return e.isDirectory() ? parcourir(c) : [c];
  });
}
const sansCommentaires = (h) => h.replace(/<!--[\s\S]*?-->/g, "");
const attribut = (balise, nom) => { const m = balise.match(new RegExp(`\\s${nom}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i")); return m ? (m[2] ?? m[3] ?? m[4]) : null; };
const balises = (h, nom) => [...h.matchAll(new RegExp(`<${nom}\\b[^>]*>`, "gi"))].map((m) => m[0]);
const texteDe = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const meta = (h, nom) => { const b = balises(h, "meta").find((x) => [attribut(x, "name"), attribut(x, "property")].some((v) => v?.toLowerCase() === nom)); return b ? attribut(b, "content") : null; };

/** L'en-tête `X-Robots-Tag` écrit dans vercel.json, celui que l'élève maîtrise. */
const robotsRegle = (site) => Object.entries(entetesDuSite(site)("/index.html")).find(([k]) => k.toLowerCase() === "x-robots-tag")?.[1] ?? "";

function lirePages(site) {
  return parcourir(site).filter((f) => extname(f) === ".html").map((f) => {
    const html = sansCommentaires(readFileSync(f, "utf8"));
    const corps = html.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, " ");
    return {
      fichier: f, nom: slash(relative(site, f)), html, corps,
      titre: texteDe(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ""), description: meta(html, "description") ?? "",
      h1: [...corps.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => texteDe(m[1])),
      niveaux: [...corps.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1])),
      images: balises(corps, "img"), robots: (meta(html, "robots") ?? "").toLowerCase(),
    };
  });
}

/** Un carnet de contrôles : bloquant (on ne publie pas) ou conseil. */
function carnet() {
  const lignes = [];
  return {
    bloquant: (quoi, defauts) => lignes.push({ controle: quoi, ok: !defauts.length, bloquant: true, ...(defauts.length && { a_corriger: defauts.slice(0, 12), total: defauts.length }) }),
    conseil: (quoi, defauts) => lignes.push({ controle: quoi, ok: !defauts.length, bloquant: false, ...(defauts.length && { a_voir: defauts.slice(0, 12), total: defauts.length }) }),
    lignes,
  };
}

/** Liens, images et feuilles qui mènent à un fichier absent, ou à une ancre qui n'existe pas. */
function liensCasses(site, pages) {
  const casses = [];
  const voir = (cible, depuis, nom) => {
    if (!cible || /^(https?:|mailto:|tel:|data:|\/\/|javascript:)/i.test(cible)) return;
    const [chemin, ancre] = cible.split("#");
    const propre = decodeURIComponent(chemin.split("?")[0]);
    let vise = propre ? resolve(propre.startsWith("/") ? site : dirname(depuis), propre.replace(/^\//, "")) : depuis;
    if (/^\/api\//.test(propre)) { if (!existsSync(`${vise}.js`)) casses.push(`${nom} : ${cible}, la fonction ${propre}.js n'existe pas`); return; }
    if (existsSync(vise) && statSync(vise).isDirectory()) vise = join(vise, "index.html");
    if (!existsSync(vise)) { casses.push(`${nom} : ${cible}`); return; }
    if (ancre && extname(vise) === ".html" && !new RegExp(`\\s(id|name)\\s*=\\s*["']?${ancre.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'\\s>]`).test(readFileSync(vise, "utf8"))) casses.push(`${nom} : ${cible}, cette ancre n'existe pas`);
  };
  for (const p of pages) {
    for (const b of balises(p.html, "(?:a|link|img|script|source|form|iframe|video)")) {
      for (const a of ["href", "src", "action", "poster"]) voir(attribut(b, a), p.fichier, p.nom);
      for (const s of (attribut(b, "srcset") ?? "").split(",")) voir(s.trim().split(/\s+/)[0], p.fichier, p.nom);
    }
  }
  for (const f of parcourir(site).filter((f) => extname(f) === ".css")) for (const m of readFileSync(f, "utf8").matchAll(/url\(\s*["']?([^"')]+)/g)) voir(m[1], f, slash(relative(site, f)));
  return [...new Set(casses)];
}

const exige = (site) => { if (!existsSync(join(site, "index.html"))) refuser(`Pas de page index.html dans ${site}/. Fais d'abord /ottho-site:build.`); };
const fonctions = (site) => (existsSync(join(site, "api")) ? readdirSync(join(site, "api")).filter((f) => f.endsWith(".js")) : []);

function avant({ site, mode }) {
  exige(site);
  const c = carnet();
  const pages = lirePages(site);
  const parPage = (test) => pages.filter((p) => !test(p)).map((p) => p.nom);
  const publies = parcourir(site).filter((f) => /\.(html|css|js|json|txt|xml|md|svg|webmanifest)$/.test(f) || /^\.env/.test(basename(f)));
  const entete = robotsRegle(site);
  const vercelignore = existsSync(join(site, ".vercelignore")) ? readFileSync(join(site, ".vercelignore"), "utf8").split(/\r?\n/).map((l) => l.trim().replace(/\/$/, "")) : [];
  const robots = existsSync(join(site, "robots.txt")) ? readFileSync(join(site, "robots.txt"), "utf8") : "";

  if (mode === "entrainement") {
    c.bloquant(`Bandeau « ${BANDEAU} » visible sur chaque page`, parPage((p) => texteDe(p.corps.replace(/<head[\s\S]*?<\/head>/i, "").replace(/<footer[\s\S]*?<\/footer>/gi, "")).includes(BANDEAU)));
    c.bloquant("Balise noindex sur chaque page", parPage((p) => p.robots.includes("noindex")));
    c.bloquant("En-tête X-Robots-Tag: noindex dans vercel.json, pour tout le site", entete.includes("noindex") ? [] : ["Relance gabarits.mjs base, ou ajoute l'en-tête dans vercel.json."]);
    c.bloquant("Aucun nom de domaine : le site restera sur .vercel.app", pages.flatMap((p) => [...balises(p.html, "link").filter((b) => /canonical/i.test(b)).map((b) => attribut(b, "href")), meta(p.html, "og:url")].filter((u) => /^https?:/.test(u ?? "") && !/^https:\/\/[\w.-]+\.vercel\.app(\/|$)/.test(u)).map((u) => `${p.nom} : ${u}`)));
  } else {
    c.bloquant("Plus aucun bandeau d'exercice", parPage((p) => !/marque fictive|exercice de formation/i.test(p.html)));
    c.bloquant("Plus aucun noindex : ni balise, ni en-tête", [...parPage((p) => p.nom === "404.html" || !/noindex|none/.test(p.robots)), ...(/noindex|none/i.test(entete) ? ["vercel.json : X-Robots-Tag"] : [])]);
    const m = spawnSync(process.execPath, [fileURLToPath(new URL("../socle/ottho.mjs", import.meta.url)), "melange"], { encoding: "utf8" });
    let traces = ["Le contrôle n'a pas répondu : lance « ottho.mjs melange » à la main."];
    try { const r = JSON.parse(m.stdout); traces = r.propre ? [] : (r.traces ?? [r.refus]).map((t) => (typeof t === "string" ? t : `${t.fichier ?? ""}:${t.ligne ?? ""} ${t.extrait ?? ""}`.trim())); } catch { /* gardé tel quel */ }
    c.bloquant("Aucune trace de Natura Fizz dans le dossier", traces);
    c.bloquant("Plus rien à fournir ni à compléter", publies.filter((f) => A_REMPLIR.test(readFileSync(f, "utf8"))).map((f) => slash(relative(site, f))));
  }

  c.bloquant("Pages indispensables : index.html, mentions.html, 404.html", ["index.html", "mentions.html", "404.html"].filter((f) => !existsSync(join(site, f))));
  c.bloquant("Chaque lien, image et feuille de style mène quelque part", liensCasses(site, pages));
  c.bloquant("Titre, description, langue, largeur d'écran et un seul grand titre par page", pages.flatMap((p) => [
    !p.titre && "titre absent", !p.description && p.nom !== "404.html" && "description absente", !/<html[^>]*\slang=/i.test(p.html) && "langue absente", !meta(p.html, "viewport") && "balise viewport absente", p.h1.length !== 1 && `${p.h1.length} balise(s) h1`,
  ].filter(Boolean).map((d) => `${p.nom} : ${d}`)));
  c.bloquant("Chaque image a un texte alternatif, même vide si elle décore", pages.flatMap((p) => p.images.filter((b) => !/\salt(\s|=|>|\/)/i.test(b)).map((b) => `${p.nom} : ${attribut(b, "src")}`)));
  c.bloquant("Aucune clé ni mot de passe dans les fichiers", publies.flatMap((f) => clesOubliees(f).map((ou) => slash(relative(site, f)) + ou)));
  c.bloquant(".vercelignore garde les secrets et les tests à la maison", [".env*", "tests", ...(existsSync(join(site, ".ottho")) ? [".ottho"] : [])].filter((l) => !vercelignore.includes(l)).map((l) => `ligne manquante : ${l}`));
  c.bloquant("robots.txt ne ferme pas le site", /^\s*disallow:\s*\/\s*$/im.test(robots) ? ["« Disallow: / » empêche Google de lire la page, donc de voir le noindex. Retire cette ligne."] : []);

  const api = fonctions(site);
  const formulaires = pages.flatMap((p) => balises(p.html, "form").filter((b) => (attribut(b, "action") ?? "").includes("/api/")).map((b) => ({ page: p, action: attribut(b, "action") })));
  if (api.length || formulaires.length) {
    c.bloquant("Le formulaire et sa fonction vont ensemble", [
      ...api.filter((f) => !formulaires.some((x) => x.action === `/api/${f.slice(0, -3)}`)).map((f) => `api/${f} : aucun formulaire ne l'appelle`),
      ...formulaires.filter((x) => !/name=["']?site_web/.test(x.page.html)).map((x) => `${x.page.nom} : champ piège absent`),
    ]);
    c.bloquant("Le destinataire est un réglage, jamais une adresse écrite dans le code", api.flatMap((f) => {
      const t = readFileSync(join(site, "api", f), "utf8");
      return [!t.includes("process.env.DESTINATAIRE") && `api/${f} : DESTINATAIRE n'est pas lu`, /["'`][\w.+-]+@[\w-]+\.[a-z]{2,}["'`]/i.test(t) && `api/${f} : une adresse est écrite en dur`].filter(Boolean);
    }));
    const r = spawnSync(process.execPath, ["--test"], { cwd: site, encoding: "utf8", env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
    const nombre = Number(r.stdout.match(/^\S+ pass (\d+)/m)?.[1] ?? 0);
    c.bloquant(`Tests du formulaire (${nombre} réussis)`, r.status === 0 && nombre > 0 ? [] : [nombre ? "Un test échoue : lance « node --test » dans le dossier du site." : "Aucun test trouvé : relance gabarits.mjs formulaire."]);
  } else c.conseil("Formulaire", ["Aucun formulaire. C'est permis, mais le visiteur ne peut pas t'écrire."]);

  c.conseil("Rien ne se charge depuis un autre site", pages.flatMap((p) => [...balises(p.html, "(?:script|img|iframe)").map((b) => attribut(b, "src")), ...balises(p.html, "link").filter((b) => /stylesheet|preconnect|preload|icon/i.test(b)).map((b) => attribut(b, "href"))].filter((u) => /^(https?:)?\/\//.test(u ?? "")).map((u) => `${p.nom} : ${u}`)));
  c.conseil("Images de moins de 400 ko", parcourir(site).filter((f) => /\.(png|jpe?g|webp|avif|gif)$/i.test(f) && statSync(f).size > 400_000).map((f) => `${slash(relative(site, f))} : ${Math.round(statSync(f).size / 1000)} ko`));

  const bloque = c.lignes.filter((l) => l.bloquant && !l.ok);
  return {
    mode, pages: pages.map((p) => p.nom), pret: !bloque.length, controles: c.lignes,
    a_faire: bloque.length ? "Ne propose pas la mise en ligne. Corrige chaque contrôle bloquant, puis relance." : mode === "entrainement" ? "Tout est prêt. Résume et demande l'accord." : "Tout est prêt. Rappelle que le plan gratuit de Vercel est réservé à un usage non commercial, résume et demande l'accord.",
    code: bloque.length ? 1 : 0,
  };
}

function seo({ site, mode }) {
  exige(site);
  const c = carnet();
  const pages = lirePages(site);
  const utiles = pages.filter((p) => p.nom !== "404.html");
  const entete = robotsRegle(site);
  const doublons = (champ) => utiles.filter((p, i) => p[champ] && utiles.findIndex((q) => q[champ] === p[champ]) !== i).map((p) => `${p.nom} : même ${champ} qu'une autre page`);
  c.bloquant("1. Un titre par page, unique, 60 signes environ", [...utiles.filter((p) => !p.titre || p.titre.length > 70).map((p) => `${p.nom} : ${p.titre.length} signes`), ...doublons("titre")]);
  c.bloquant("2. Une description par page, unique, 70 à 160 signes", [...utiles.filter((p) => p.description.length < 70 || p.description.length > 170).map((p) => `${p.nom} : ${p.description.length} signes`), ...doublons("description")]);
  c.bloquant("3. Un seul h1, et des titres dans l'ordre", utiles.flatMap((p) => [p.h1.length !== 1 && `${p.nom} : ${p.h1.length} h1`, p.niveaux.some((n, i) => i && n - p.niveaux[i - 1] > 1) && `${p.nom} : un niveau de titre est sauté`].filter(Boolean)));
  c.bloquant("4. Images décrites, avec leur largeur et leur hauteur", utiles.flatMap((p) => p.images.filter((b) => attribut(b, "alt") === null && !/\salt[\s>/]/.test(b) || !attribut(b, "width") || !attribut(b, "height")).map((b) => `${p.nom} : ${attribut(b, "src")}`)));
  c.bloquant("5. Aucun lien cassé", liensCasses(site, pages));
  const visees = new Set();
  for (const p of pages) for (const b of balises(p.corps, "a")) {
    const h = (attribut(b, "href") ?? "").split(/[?#]/)[0];
    if (!h || /^[a-z]+:|^\/\//i.test(h)) continue;
    let v = resolve(h.startsWith("/") ? site : dirname(p.fichier), h.replace(/^\//, ""));
    if (existsSync(v) && statSync(v).isDirectory()) v = join(v, "index.html");
    if (v !== resolve(p.fichier)) visees.add(v);
  }
  c.bloquant("6. Chaque page est liée depuis une autre", utiles.filter((p) => p.nom !== "index.html" && !visees.has(resolve(p.fichier))).map((p) => p.nom));
  c.conseil("7. Des textes de liens qui disent où l'on va", utiles.flatMap((p) => [...p.corps.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => texteDe(m[1])).filter((t) => /^(ici|cliquez ici|clique ici|en savoir plus|lire la suite|voir plus)$/i.test(t)).map((t) => `${p.nom} : « ${t} »`)));

  const noindex = utiles.filter((p) => /noindex|none/.test(p.robots)).map((p) => p.nom);
  if (mode === "entrainement") {
    c.bloquant("8. Site caché des moteurs : noindex partout (voulu, c'est un exercice)", [...utiles.filter((p) => !p.robots.includes("noindex")).map((p) => p.nom), ...(entete.includes("noindex") ? [] : ["vercel.json : en-tête X-Robots-Tag"])]);
    c.conseil("9. Pas de plan du site : inutile tant que le site est caché", []);
  } else {
    c.bloquant("8. Site visible : aucun noindex", [...noindex, ...(/noindex|none/i.test(entete) ? ["vercel.json : en-tête X-Robots-Tag"] : [])]);
    const plan = existsSync(join(site, "sitemap.xml")) ? readFileSync(join(site, "sitemap.xml"), "utf8") : null;
    const adresses = [...(plan ?? "").matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
    const vus = new Set(adresses.map((a) => { try { return new URL(a).pathname.replace(/\/$/, "/index.html").replace(/^\//, ""); } catch { return a; } }));
    c.conseil("9. sitemap.xml complet, avec seulement loc et lastmod", plan === null ? ["sitemap.xml absent"] : [...utiles.filter((p) => !vus.has(p.nom) && !vus.has(p.nom.replace(/\.html$/, ""))).map((p) => `page oubliée : ${p.nom}`), ...(/<(priority|changefreq)>/.test(plan) ? ["priority et changefreq : Google les ignore, retire-les"] : []), ...(!/^sitemap:/im.test(existsSync(join(site, "robots.txt")) ? readFileSync(join(site, "robots.txt"), "utf8") : "") ? ["robots.txt ne donne pas l'adresse du plan"] : [])]);
  }
  c.conseil("10. Aperçu de partage : og:title, og:description, og:image", utiles.filter((p) => !["og:title", "og:description", "og:image"].every((m) => meta(p.html, m))).map((p) => p.nom));
  c.conseil("Données structurées lisibles", utiles.flatMap((p) => [...p.html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].filter((m) => { try { JSON.parse(m[1]); return false; } catch { return true; } }).map(() => `${p.nom} : JSON illisible`)));
  const rate = c.lignes.filter((l) => l.bloquant && !l.ok);
  return { mode, pages: utiles.length, controles: c.lignes, a_faire: "Lis chaque titre et chaque description comme un inconnu : cliquerais-tu ? Le script compte, il ne juge pas.", code: rate.length ? 1 : 0 };
}

/** Corps d'essai construit depuis le vrai formulaire de la page. */
function corpsExemple(html, action) {
  const f = html.match(new RegExp(`<form\\b[^>]*action=["']${action}["'][\\s\\S]*?</form>`, "i"))?.[0] ?? "";
  const corps = {};
  for (const b of [...balises(f, "input"), ...balises(f, "textarea")]) {
    const n = attribut(b, "name");
    if (n && n !== "site_web") corps[n] = attribut(b, "type") === "email" ? "zoe@exemple.test" : "Essai";
  }
  for (const m of f.matchAll(/<select\b[^>]*>[\s\S]*?<\/select>/gi)) corps[attribut(m[0], "name")] = [...m[0].matchAll(/<option\b[^>]*value="([^"]+)"/gi)][0]?.[1]?.replaceAll("&quot;", '"').replaceAll("&amp;", "&") ?? "";
  return corps;
}

async function attaques({ site }) {
  exige(site);
  const pages = lirePages(site);
  const trouve = pages.flatMap((p) => balises(p.html, "form").map((b) => ({ p, action: attribut(b, "action") }))).find((x) => x.action?.startsWith("/api/"));
  if (!trouve || !existsSync(join(site, `${trouve.action.slice(1)}.js`))) refuser("Aucun formulaire relié à une fonction. Fais d'abord /ottho-site:formulaire.");
  const emails = [];
  const erreurDorigine = console.error;
  console.error = () => {};
  const serveur = creerServeur(site, { surEmail: (e) => emails.push(e) });
  await new Promise((ok) => serveur.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${serveur.address().port}`;
  let ip = 1;
  const bon = corpsExemple(trouve.p.html, trouve.action);
  const envoyer = (corps, { ip: fixe, ...o } = {}) => fetch(base + trouve.action, { method: "POST", ...o, headers: { "content-type": "application/json", "x-forwarded-for": fixe ?? `192.0.2.${ip++}`, ...o.headers }, body: o.method === "GET" ? undefined : typeof corps === "string" ? corps : JSON.stringify(corps) });
  const essais = [];
  const noter = (attaque, attendu, obtenu, ok) => essais.push({ attaque, attendu, obtenu, ok });
  const r1 = await envoyer(bon);
  noter("Une demande normale", "200, un seul email, vers toi", `${r1.status}, ${emails.length} email(s) vers ${emails[0]?.to?.map((t) => t.email).join(", ") ?? "personne"}`, r1.status === 200 && emails.length === 1 && emails[0].to.length === 1);
  const code = `<img src=x onerror="alert('piraté')"><script>alert(1)</script>`;
  await envoyer({ ...bon, message: code });
  const recu = emails.at(-1)?.htmlContent ?? "";
  const aOuvrir = recu ? slash(rangerEmail(emails.at(-1), "attaque-code-dans-le-message")) : undefined;
  noter("Du code dans le message", "il arrive comme du texte", recu.includes("&lt;script&gt;") && !/<script|<img/i.test(recu) ? "affiché en toutes lettres, rien ne s'exécute" : "LE CODE PASSE", recu.includes("&lt;script&gt;") && !/<script|<img/i.test(recu));
  const avantVol = emails.length;
  await envoyer({ ...bon, to: "victime@exemple.test", destinataire: "victime@exemple.test" });
  noter("Changer le destinataire", "l'email part quand même vers toi seulement", emails.slice(avantVol).every((e) => !JSON.stringify(e.to).includes("victime")) ? "vers toi seulement" : "DESTINATAIRE DÉTOURNÉ", emails.slice(avantVol).every((e) => !JSON.stringify([e.to, e.cc, e.bcc]).includes("victime")));
  const n = emails.length;
  const rPiege = await envoyer({ ...bon, site_web: "https://robot.test" });
  noter("Un robot remplit le champ piège", "200 pour l'endormir, aucun email", `${rPiege.status}, ${emails.length - n} email(s)`, rPiege.status === 200 && emails.length === n);
  const rVide = await envoyer({});
  noter("Un formulaire vide", "400", String(rVide.status), rVide.status === 400);
  const rLong = await envoyer({ ...bon, message: "a".repeat(20_000) });
  noter("Un message de 20 000 signes", "413", String(rLong.status), rLong.status === 413);
  const rGet = await envoyer(null, { method: "GET" });
  noter("Ouvrir l'adresse dans le navigateur", "405", String(rGet.status), rGet.status === 405);
  const rAutre = await envoyer(bon, { headers: { origin: "https://ailleurs.test" } });
  noter("Envoyer depuis un autre site", "403", String(rAutre.status), rAutre.status === 403);
  const codes = [];
  for (let i = 0; i < 8; i++) codes.push((await envoyer(bon, { ip: "198.51.100.7" })).status);
  noter("Huit demandes d'un coup", "les cinq premières passent, puis 429", codes.join(" "), codes.slice(0, 5).every((x) => x === 200) && codes.slice(5).every((x) => x === 429));
  serveur.closeAllConnections();
  await new Promise((ok) => serveur.close(ok));
  console.error = erreurDorigine;
  const rates = essais.filter((e) => !e.ok);
  return { formulaire: trouve.action, page: trouve.p.nom, emails_reels_envoyes: 0, essais, tient: !rates.length, email_piege_a_ouvrir: aOuvrir, a_savoir: "En ligne, la vraie limite est la règle du pare-feu Vercel. Le compteur testé ici n'est qu'un filet.", code: rates.length ? 1 : 0 };
}

async function enLigne({ site, mode, args }) {
  const adresse = args.find((a) => /^https?:\/\//.test(a)) ?? refuser("Donne l'adresse du site : controle.mjs en-ligne https://mon-site.vercel.app");
  const url = new URL(adresse);
  const c = carnet();
  const lire = (chemin, o = {}) => fetch(new URL(chemin, url.origin), { redirect: "follow", signal: AbortSignal.timeout(20_000), ...o });
  let accueil;
  try { accueil = await lire("/"); } catch (e) { refuser(`${url.origin} ne répond pas (${e.cause?.code ?? e.name}). Vérifie l'adresse affichée par Vercel.`); }
  if (accueil.status === 401 || /vercel\.com\/(login|sso)/.test(accueil.url)) return { adresse: url.origin, protege: true, a_faire: "C'est une adresse d'aperçu, visible par toi seul une fois connecté. Prends l'adresse de production, plus courte, dans la page du projet Vercel.", code: 1 };
  const html = await accueil.text();
  const x = accueil.headers.get("x-robots-tag") ?? "";
  const robots = (meta(sansCommentaires(html), "robots") ?? "").toLowerCase();
  // Vercel ajoute lui-même `noindex` sur ses adresses longues : l'en-tête reçu ne suffit pas, il faut aussi le réglage du dossier. Sans dossier `site/`, on ne sait pas.
  const regle = existsSync(join(site, "index.html")) ? /noindex|none/i.test(robotsRegle(site)) : null;
  c.bloquant("L'accueil répond", accueil.status === 200 ? [] : [`code ${accueil.status}`]);
  if (mode === "entrainement") {
    c.bloquant("Adresse en .vercel.app", url.hostname.endsWith(".vercel.app") || ["localhost", "127.0.0.1"].includes(url.hostname) ? [] : [url.hostname]);
    c.bloquant("Bandeau présent", html.includes(BANDEAU) ? [] : ["bandeau absent"]);
    c.bloquant("noindex en balise et en en-tête", [!robots.includes("noindex") && "balise absente", !x.includes("noindex") ? "en-tête absent" : regle === false && "en-tête ajouté par Vercel sur cette adresse, absent de vercel.json : l'adresse courte ne l'aura pas"].filter(Boolean));
  } else {
    c.bloquant("Aucun bandeau d'exercice", /marque fictive|exercice de formation/i.test(html) ? ["bandeau encore en ligne"] : []);
    c.bloquant("Aucun noindex", [/noindex|none/.test(robots) && "balise", /noindex|none/i.test(x) && (regle !== false ? `en-tête${regle ? ", encore dans vercel.json" : ""}` : "en-tête ajouté par Vercel, pas par ton site : c'est une adresse longue. Relance avec celle de Settings, Domains")].filter(Boolean));
  }
  if (existsSync(join(site, "index.html"))) {
    const absentes = [];
    for (const p of lirePages(site)) if (p.nom !== "404.html") { const r = await lire(`/${p.nom}`); await r.arrayBuffer(); if (r.status !== 200) absentes.push(`${p.nom} : ${r.status}`); }
    c.bloquant("Chaque page du dossier est en ligne", absentes);
  }
  const perdue = await lire("/cette-page-n-existe-pas");
  await perdue.arrayBuffer();
  c.bloquant("Une page inconnue répond 404", perdue.status === 404 ? [] : [`code ${perdue.status}`]);
  const fuites = [];
  for (const f of [".env", ".env.local", ".ottho/profil.json", "tests/revendeur.test.js", "tests/contact.test.js"]) { const r = await lire(`/${f}`); await r.arrayBuffer(); if (r.status === 200) fuites.push(f); }
  c.bloquant("Ni secret, ni note, ni test en ligne", fuites);
  for (const f of fonctions(site)) {
    const route = `/api/${f.slice(0, -3)}`;
    const r = await lire(route);
    await r.arrayBuffer();
    c.bloquant(`${route} refuse une simple visite (405)`, r.status === 405 ? [] : [`code ${r.status}`]);
    if (args.includes("--rafale")) {
      // Des demandes vides : refusées par la fonction, donc aucun email ne part.
      const codes = [];
      let qui = "";
      for (let i = 0; i < 12; i++) {
        const b = await lire(route, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
        const t = await b.text();
        codes.push(b.status);
        if (b.status === 429 && !qui) qui = t.includes('"erreur"') ? "le filet de la fonction" : "le pare-feu de Vercel";
      }
      c.bloquant(`${route} : une rafale finit en 429`, codes.includes(429) ? [] : [`codes : ${codes.join(" ")}. Vérifie que la règle du pare-feu est publiée.`]);
      c.conseil(`${route} : c'est le pare-feu qui arrête la rafale`, qui === "le pare-feu de Vercel" ? [] : [qui ? "Arrêtée par la fonction : la règle du pare-feu manque, ou n'est pas encore publiée." : "Personne ne l'arrête."]);
    }
  }
  const rate = c.lignes.filter((l) => l.bloquant && !l.ok);
  return { mode, adresse: url.origin, controles: c.lignes, email: "Non testé ici. L'élève envoie une demande depuis la page et vérifie sa boîte, indésirables compris.", code: rate.length ? 1 : 0 };
}

const COMMANDES = { avant, seo, attaques, "en-ligne": enLigne };
const [commande, ...args] = process.argv.slice(2);
try {
  if (!COMMANDES[commande]) refuser(`Commandes : ${Object.keys(COMMANDES).join(", ")}.`);
  const i = args.indexOf("--site");
  const site = resolve(i >= 0 ? args.splice(i, 2)[1] : "site");
  const { mode } = lireMode(process.cwd());
  if (!mode) refuser("Le mode n'est pas choisi. Lance d'abord /ottho-site:start.");
  const { code, ...reponse } = await COMMANDES[commande]({ site, mode, args });
  console.log(JSON.stringify(reponse, null, 2));
  process.exitCode = code;
} catch (erreur) {
  if (!(erreur instanceof Refus)) throw erreur;
  console.log(JSON.stringify({ refus: erreur.message }, null, 2));
  process.exitCode = 2;
}
