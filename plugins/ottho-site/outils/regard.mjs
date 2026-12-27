// Regarder une page comme un visiteur : captures en grand et en téléphone, et défauts mesurés à l'écran.
//   node regard.mjs design/page.html | http://localhost:4173/ [--vers design/captures]
// Se sert de Chrome, Edge, Brave ou Chromium déjà installé, sans fenêtre et sans tes données. Sans dépendance.
// Répond en JSON. Code 1 : un défaut mesuré. Code 2 : pas de navigateur, ou page introuvable.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const TAILLES = [{ nom: "1440", largeur: 1440, hauteur: 900, tranche: 1800 }, { nom: "390", largeur: 390, hauteur: 844, tranche: 1700, mobile: true }];
const TRANCHES_MAX = 4;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
/** Sans mesure à l'écran, le chiffre manque : il ne vaut pas zéro. */
const NON_MESURE = { textes_trop_pales: "non mesuré" };
const finir = (reponse, code) => { console.log(JSON.stringify(reponse, null, 2)); process.exitCode = code; };

function navigateur() {
  const { env, platform } = process;
  const candidats = platform === "win32"
    ? [env.ProgramFiles, env["ProgramFiles(x86)"], env.LOCALAPPDATA].filter(Boolean).flatMap((d) => ["Google/Chrome/Application/chrome.exe", "Microsoft/Edge/Application/msedge.exe", "BraveSoftware/Brave-Browser/Application/brave.exe", "Chromium/Application/chrome.exe"].map((f) => join(d, f)))
    : platform === "darwin"
      ? ["/Applications", join(homedir(), "Applications")].flatMap((d) => ["Google Chrome", "Microsoft Edge", "Brave Browser", "Chromium"].map((n) => `${d}/${n}.app/Contents/MacOS/${n}`))
      : ["google-chrome", "google-chrome-stable", "microsoft-edge", "brave-browser", "chromium", "chromium-browser"].flatMap((n) => ["/usr/bin/", "/snap/bin/"].map((d) => d + n));
  return [env.OTTHO_NAVIGATEUR, ...candidats].find((c) => c && existsSync(c));
}

/** Dialogue avec le navigateur par son protocole de contrôle. */
async function brancher(adresse) {
  const ws = new WebSocket(adresse);
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = () => ko(new Error("navigateur injoignable")); });
  let n = 0;
  const attentes = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    const a = attentes.get(m.id);
    if (!a) return;
    attentes.delete(m.id);
    if (m.error) a.ko(new Error(m.error.message)); else a.ok(m.result);
  };
  return { envoyer: (method, params = {}) => new Promise((ok, ko) => { attentes.set(++n, { ok, ko }); ws.send(JSON.stringify({ id: n, method, params })); }), fermer: () => ws.close() };
}

/** Exécutée dans la page : ce qu'un visiteur subirait. */
async function mesurer() {
  for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
  scrollTo(0, 0);
  await Promise.race([Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode().catch(() => {}))]), new Promise((r) => setTimeout(r, 4000))]);
  const toile = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rvba = (c) => { toile.clearRect(0, 0, 1, 1); toile.fillStyle = c; toile.fillRect(0, 0, 1, 1); const [r, v, b, a] = toile.getImageData(0, 0, 1, 1).data; return [r, v, b, a / 255]; };
  const poser = (dessus, dessous) => dessus.slice(0, 3).map((c, i) => c * dessus[3] + dessous[i] * (1 - dessus[3]));
  const lum = (c) => { const [r, v, b] = c.map((x) => x / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * v + 0.0722 * b; };
  const hex = (c) => "#" + c.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("").toUpperCase();
  const visible = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 1 && r.height > 1 && r.right > 0 && r.left < innerWidth && s.visibility !== "hidden" && +s.opacity > 0.1 && !e.closest('[aria-hidden="true"]'); };
  const extrait = (e) => (e.textContent || e.getAttribute("aria-label") || e.tagName).trim().replace(/\s+/g, " ").slice(0, 50);
  const fondDe = (e) => {
    const couches = [];
    for (let p = e; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.backgroundImage !== "none" || s.mixBlendMode !== "normal") return null;
      const c = rvba(s.backgroundColor);
      if (c[3] > 0) couches.push(c);
      if (c[3] === 1) break;
    }
    return couches.reverse().reduce((fond, c) => poser(c, fond), [255, 255, 255]);
  };
  const faibles = new Map();
  let nonMesures = 0;
  const marcheur = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const faits = new Set();
  while (marcheur.nextNode()) {
    const e = marcheur.currentNode.parentElement;
    if (!marcheur.currentNode.data.trim() || faits.has(e) || /^(SCRIPT|STYLE|NOSCRIPT|OPTION|TITLE)$/.test(e.tagName) || !visible(e)) continue;
    faits.add(e);
    const s = getComputedStyle(e);
    const fond = fondDe(e);
    if (!fond) { nonMesures++; continue; }
    const texte = poser(rvba(s.color), fond);
    const [a, b] = [lum(texte), lum(fond)].sort((x, y) => y - x);
    const r = (a + 0.05) / (b + 0.05);
    if (r >= 4.5) continue;
    const cle = hex(texte) + hex(fond);
    if (!faibles.has(cle)) faibles.set(cle, { texte: hex(texte), fond: hex(fond), rapport: Math.floor(r * 100) / 100, taille: s.fontSize, extrait: extrait(e) });
  }
  const large = document.documentElement.clientWidth;
  const deborde = document.documentElement.scrollWidth > large + 1;
  const coupables = deborde ? [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > large + 1 && getComputedStyle(e).position !== "fixed").slice(0, 5).map((e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/)[0] : ""} : ${extrait(e)}`) : [];
  const petits = [...document.querySelectorAll("a[href],button,input,select,textarea,summary")].filter((e) => visible(e) && getComputedStyle(e).display !== "inline").map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.height < 44 && r.height > 1).slice(0, 8).map(([e, r]) => `${extrait(e)} : ${Math.round(r.height)} px`);
  const chargees = [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/["']/g, ""));
  const enPanne = [...document.fonts].filter((f) => f.status === "error").map((f) => f.family.replace(/["']/g, ""));
  return {
    hauteur: document.documentElement.scrollHeight, largeur: large, deborde, coupables,
    textes_peu_lisibles: [...faibles.values()], textes_sur_image_ou_degrade: nonMesures, cibles_sous_44_px: petits,
    images_cassees: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.getAttribute("src")),
    polices_chargees: [...new Set(chargees)], polices_en_panne: [...new Set(enPanne)],
    vide: document.body.innerText.trim().length < 20,
  };
}

const args = process.argv.slice(2);
const iVers = args.indexOf("--vers");
const vers = iVers >= 0 ? args.splice(iVers, 2)[1] : null;
const [cible] = args;
const enLigne = /^https?:\/\//.test(cible ?? "");
const exe = navigateur();
if (!cible || (!enLigne && !existsSync(cible))) finir({ refus: `Page introuvable : ${cible ?? "donne un fichier ou une adresse"}.` }, 2);
else if (!exe || typeof WebSocket === "undefined") finir({ refus: exe ? "Node est trop ancien pour ce contrôle : il faut la version 22 ou plus." : "Aucun navigateur Chrome, Edge, Brave ou Chromium trouvé.", ...NON_MESURE, a_faire: "Demande à l'élève d'ouvrir la page et d'envoyer deux captures : une en grand, une en fenêtre étroite." }, 2);
else {
  const nom = enLigne ? (new URL(cible).pathname.replace(/^\/|\/$|\.html$/g, "").replaceAll("/", "-") || "accueil") : basename(cible).replace(/\.html?$/i, "");
  const sortie = resolve(vers ?? (existsSync("design") ? "design/captures" : ".ottho/captures"));
  mkdirSync(sortie, { recursive: true });
  const profil = mkdtempSync(join(tmpdir(), "ottho-regard-"));
  const chrome = spawn(exe, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profil}`, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--hide-scrollbars", "--mute-audio", "about:blank"], { stdio: "ignore" });
  try {
    const fichierPort = join(profil, "DevToolsActivePort");
    for (let i = 0; i < 100 && !existsSync(fichierPort); i++) await pause(100);
    await pause(100);
    const [port] = readFileSync(fichierPort, "utf8").split("\n");
    const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const { envoyer, fermer } = await brancher(pages.find((p) => p.type === "page").webSocketDebuggerUrl);
    await envoyer("Page.enable");
    const resultat = { page: cible, textes_trop_pales: 0, vues: {} };
    const pales = new Set();
    let defaut = false;
    for (const t of TAILLES) {
      await envoyer("Emulation.setDeviceMetricsOverride", { width: t.largeur, height: t.hauteur, deviceScaleFactor: 1, mobile: Boolean(t.mobile) });
      const { errorText } = await envoyer("Page.navigate", { url: enLigne ? cible : pathToFileURL(resolve(cible)).href });
      if (errorText) throw new Error(`La page ne s'ouvre pas : ${errorText}`);
      for (let i = 0; i < 80; i++) {
        const { result } = await envoyer("Runtime.evaluate", { expression: "document.readyState==='complete' && location.href!=='about:blank'" });
        if (result.value) break;
        await pause(100);
      }
      const { result, exceptionDetails } = await envoyer("Runtime.evaluate", { expression: `(${mesurer})()`, awaitPromise: true, returnByValue: true });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? "mesure impossible");
      const { hauteur, largeur, ...mesures } = result.value;
      if (largeur > t.largeur) mesures.balise_viewport_absente = true;
      // Un seul chiffre pour la page : le même texte vu en grand et au téléphone compte une fois.
      for (const { texte, fond } of mesures.textes_peu_lisibles) pales.add(texte + fond);
      mesures.textes_peu_lisibles = mesures.textes_peu_lisibles.slice(0, 12);
      const captures = [];
      for (let i = 0; i * t.tranche < hauteur && i < TRANCHES_MAX; i++) {
        const { data } = await envoyer("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: i * t.tranche, width: t.largeur, height: Math.min(t.tranche, hauteur - i * t.tranche), scale: 1 } });
        const fichier = join(sortie, `${nom}-${t.nom}-${i + 1}.png`);
        writeFileSync(fichier, Buffer.from(data, "base64"));
        captures.push(relative(process.cwd(), fichier).replaceAll("\\", "/"));
      }
      resultat.vues[t.nom] = { captures, hauteur, ...(hauteur > TRANCHES_MAX * t.tranche && { suite: "page plus longue que les captures" }), ...mesures };
      defaut ||= mesures.deborde || Boolean(mesures.balise_viewport_absente) || mesures.vide || mesures.textes_peu_lisibles.length > 0 || mesures.images_cassees.length > 0 || mesures.polices_en_panne.length > 0;
    }
    resultat.textes_trop_pales = pales.size;
    await envoyer("Browser.close").catch(() => {});
    fermer();
    finir({ ...resultat, defaut_mesure: defaut, a_faire: "Ouvre les captures avant de juger. Un très grand titre peut descendre à 3 de contraste, un texte jamais sous 4,5." }, defaut ? 1 : 0);
  } catch (erreur) {
    finir({ refus: erreur.message, ...NON_MESURE, a_faire: "Demande deux captures à l'élève : une en grand, une en fenêtre étroite." }, 2);
  } finally {
    chrome.kill();
    await pause(300);
    try { rmSync(profil, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* dossier temporaire : le système le videra */ }
  }
}
