// Montre le site sur ton ordinateur, comme Vercel le servira, avec un Brevo simulé : aucun email ne part.
//   node serveur.mjs [--site site] [--port 4173]      puis ouvre l'adresse affichée. Ctrl + C pour arrêter.
// S'arrête seul après une heure sans visite (OTTHO_SERVEUR_MINUTES change la durée) : aucun serveur oublié.
// Les emails simulés sont écrits dans .ottho/emails-simules/ : ouvre-les pour voir ce que tu aurais reçu.
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, extname, join, normalize, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml", ".pdf": "application/pdf" };
const CACHES = /^(api|tests|node_modules)(\/|$)|(^|\/)\.|^(package|package-lock|vercel)\.json$/;

export function entetesDuSite(site) {
  const f = join(site, "vercel.json");
  if (!existsSync(f)) return () => ({});
  const { headers = [] } = JSON.parse(readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
  return (chemin) => Object.fromEntries(headers.filter((r) => new RegExp(`^${r.source}$`).test(chemin)).flatMap((r) => r.headers.map(({ key, value }) => [key, value])));
}

/** `surEmail` reçoit ce que Brevo aurait reçu. */
export function creerServeur(dossier, { surEmail = () => {} } = {}) {
  const site = resolve(dossier);
  Object.assign(process.env, { BREVO_API_KEY: "cle-simulee", DESTINATAIRE: "toi@exercice.test", EXPEDITEUR: "site@exercice.test" });
  const vraiFetch = globalThis.fetch;
  globalThis.fetch = async (adresse, options) => {
    if (!String(adresse).startsWith("https://api.brevo.com/")) return vraiFetch(adresse, options);
    surEmail(JSON.parse(options.body));
    return Response.json({ messageId: "<simule@exercice.test>" }, { status: 201 });
  };
  return createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const chemin = (() => { try { return decodeURIComponent(url.pathname); } catch { return "/"; } })();
    const entetes = entetesDuSite(site)(chemin);
    const rendre = (status, type, contenu) => { res.writeHead(status, { ...entetes, "Content-Type": type, "Cache-Control": "no-store" }); res.end(contenu); };
    try {
      const api = chemin.match(/^\/api\/([\w-]+)$/);
      const fonction = api && join(site, "api", `${api[1]}.js`);
      if (fonction && existsSync(fonction)) {
        const morceaux = [];
        for await (const m of req) morceaux.push(m);
        const { default: f } = await import(`${pathToFileURL(fonction)}?v=${statSync(fonction).mtimeMs}`);
        const reponse = await f.fetch(new Request(url, { method: req.method, headers: { ...req.headers, "x-forwarded-for": req.headers["x-forwarded-for"] ?? req.socket.remoteAddress }, body: morceaux.length ? Buffer.concat(morceaux) : undefined }));
        res.writeHead(reponse.status, { ...entetes, ...Object.fromEntries(reponse.headers) });
        res.end(Buffer.from(await reponse.arrayBuffer()));
        return;
      }
      const relatif = chemin.slice(1) + (chemin.endsWith("/") ? "index.html" : "");
      const fichier = normalize(join(site, relatif));
      if (!CACHES.test(relatif) && fichier.startsWith(site + sep) && existsSync(fichier) && statSync(fichier).isFile()) {
        const type = TYPES[extname(fichier).toLowerCase()] ?? "application/octet-stream";
        rendre(200, /^text|json|xml/.test(type) ? `${type}; charset=utf-8` : type, readFileSync(fichier));
        return;
      }
      const page404 = join(site, "404.html");
      rendre(404, "text/html; charset=utf-8", existsSync(page404) ? readFileSync(page404) : "Page introuvable.");
    } catch (erreur) {
      console.error(`Erreur sur ${chemin} : ${erreur.message}`);
      if (!res.headersSent) rendre(500, "text/plain; charset=utf-8", "La fonction a planté. Regarde le terminal.");
      else res.end();
    }
  });
}

/** Range un email simulé dans .ottho/emails-simules/ et rend son chemin. */
export function rangerEmail(email, nom = new Date().toISOString().replace(/[:.]/g, "-")) {
  const boite = join(".ottho", "emails-simules");
  mkdirSync(boite, { recursive: true });
  const fichier = join(boite, `${nom}.html`);
  writeFileSync(fichier, `<!doctype html><meta charset="utf-8"><title>Email simulé</title><p>À : ${email.to.map((t) => t.email).join(", ")}</p><hr>${email.htmlContent}`, "utf8");
  return fichier;
}

if (basename(process.argv[1] ?? "") === "serveur.mjs") {
  const option = (nom, defaut) => { const i = process.argv.indexOf(nom); return i > 0 ? process.argv[i + 1] : defaut; };
  const site = option("--site", "site");
  let port = Number(option("--port", 4173));
  if (!existsSync(join(site, "index.html"))) {
    console.log(`Pas de page index.html dans ${site}/. Fais d'abord /ottho-site:build.`);
    process.exit(2);
  }
  const serveur = creerServeur(site, { surEmail: (email) => console.log(`Email simulé, non envoyé : ${rangerEmail(email)}`) });
  const duree = (Number(process.env.OTTHO_SERVEUR_MINUTES) || 60) * 60_000;
  const arret = setTimeout(() => { console.log("Aucune visite depuis un moment : le serveur s'arrête."); process.exit(0); }, duree);
  serveur.on("request", () => arret.refresh());
  serveur.on("error", (e) => {
    if (e.code !== "EADDRINUSE" || port > 4190) throw e;
    serveur.listen(++port, "127.0.0.1");
  });
  serveur.on("listening", () => console.log(`Ouvre http://localhost:${port}`));
  serveur.listen(port, "127.0.0.1");
}
