// Socle Ottho : garde-fou du mode entraînement (hook PreToolUse).
// Claude Code l'appelle avant chaque outil surveillé et lui passe l'appel en JSON.
// Dossier d'entraînement : publication, envoi, planification et dépense refusés.
// Aucun profil dans le dossier : rien n'est bloqué.
// Ce que le garde-fou ne couvre pas : docs/adr/0003 du dépôt ottho-plugins.
import { readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import { lireMode } from "./mode.mjs";

const RAISONS = {
  publier: "publier ou préparer un post dans un vrai compte",
  envoyer: "envoyer un message à quelqu'un",
  planifier: "planifier une tâche qui tournerait toute seule",
  depenser: "dépenser de l'argent ou des crédits",
  mode: "changer le mode de ce dossier",
  partager: "modifier un artefact Claude déjà partagé, ou une base que d'autres peuvent lire",
  supprimer: "supprimer un artefact ou un fichier de ton compte Claude",
};

// Un outil dont le nom commence ainsi lit, il n'agit pas.
const LECTURE = /^(get|list|search|read|fetch|find|describe|check|count|estimate|preview|validate|simulate|query)(_|$)/;
const LECTURE_BREVO = /(^|_)(get|list|preview|validate|estimate|fetch|convert|generate_filter)(_|$)/;
const STATUT_EN_LIGNE = /^(published|publish|scheduled|future|sent)$/i;
const TREG_PUBLIE = /(\.|_|\/)(post|photo|video|reel|story|media|container|tweet|thread|comment|message)[._]?(create|publish|init|send|schedule|upload)|\.publish(\.|$)|postiz(?!.*(list|get))/i;

const normaliser = (nom) => nom.replace(/([a-z0-9])([A-Z])/g, "$1_$2").replace(/[-.\s]+/g, "_").toLowerCase();

/** Toutes les paires clé, valeur d'un objet. Une automatisation Airtable à deux groupes imbriqués descend à 11 niveaux. */
function* parcourir(objet, profondeur = 0) {
  if (!objet || typeof objet !== "object" || profondeur > 40) return;
  for (const [cle, valeur] of Object.entries(objet)) {
    yield [cle, valeur];
    yield* parcourir(valeur, profondeur + 1);
  }
}

const adresses = (texte) => (String(texte).match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) ?? []).map((a) => a.toLowerCase());

/** Vrai si tous les destinataires sont l'élève lui-même ou une adresse de test Resend. */
function pourSoi(liste, profil) {
  const moi = String(profil?.personne?.email_exercice ?? "").toLowerCase();
  return liste.length > 0 && liste.every((a) => (moi && a === moi) || a.endsWith("@resend.dev"));
}

function destinataires(entree) {
  const trouvees = [];
  for (const [cle, valeur] of parcourir(entree)) {
    if (/^(to|cc|bcc|recipients?|email_?to|attendees|destinataires?)$/i.test(cle)) trouvees.push(...adresses(JSON.stringify(valeur)));
  }
  return trouvees;
}

// Automatisation Airtable : les actions qui restent dans la base, et celles qui envoient un email.
const ACTION_INTERNE = /^(createRecord|updateRecord|deleteRecord|createRecordComment|findRecords|sort|aiGenerate\w*|noOp)$/;
const ACTION_EMAIL = /^(sendEmail|gmailSendEmail|microsoftOutlookSendEmail)$/;
const ACTION_PUBLIE = /^(twitterPostTweet|facebookPagesCreatePost|hootsuiteSchedulePost)$/;

/** Texte d'une adresse écrite en dur, ou null si une partie est calculée au moment de l'envoi. */
function texteFixe(expression) {
  if (typeof expression === "string") return expression;
  const morceaux = expression?.template;
  return Array.isArray(morceaux) && morceaux.every((m) => typeof m === "string") ? morceaux.join("") : null;
}

/** Vrai si l'email part à l'élève et à personne d'autre, copies comprises. Une adresse lue dans une fiche est inconnue : non. */
function emailPourSoi(champs, profil) {
  if (![champs?.to].flat().some(Boolean)) return false;
  return [champs.to, champs.cc, champs.bcc].flat().filter((v) => v != null).every((v) => {
    const texte = texteFixe(v);
    if (texte === null) return false;
    const liste = adresses(texte);
    return pourSoi(liste, profil) && liste.length === texte.split("@").length - 1;
  });
}

/** Actions d'une automatisation, groupes et section d'échec compris. */
function* actions(noeuds) {
  for (const noeud of [noeuds].flat()) {
    if (!noeud || typeof noeud !== "object") continue;
    if (/^(conditional|repeating)Group$/.test(noeud.type)) {
      yield* actions(noeud.nodes ?? []);
      for (const branche of [noeud.branches ?? []].flat()) yield* actions(branche?.nodes ?? []);
    } else yield noeud;
  }
}

/** Automatisation créée ou modifiée : seul un email à l'élève peut en sortir. Un contenu inconnu est refusé. */
function jugerAutomatisation(entree, profil) {
  if (!Array.isArray(entree.nodes)) return "envoyer";
  for (const action of actions([...entree.nodes, ...[entree.failureNodes ?? []].flat()])) {
    if (ACTION_INTERNE.test(action.type)) continue;
    if (ACTION_PUBLIE.test(action.type)) return "publier";
    if (!ACTION_EMAIL.test(action.type) || !emailPourSoi(action.inputs, profil)) return "envoyer";
  }
  return null;
}

function statutEnLigne(entree) {
  for (const [cle, valeur] of parcourir(entree)) {
    if (/^(status|statut)$/i.test(cle) && typeof valeur === "string" && STATUT_EN_LIGNE.test(valeur)) return true;
  }
  return false;
}

const jugerTreg = (id) => (TREG_PUBLIE.test(id) ? "publier" : /:free$/i.test(id) ? null : "depenser");

/** Artefacts Claude : privés à la création, donc permis. Déjà partagé, le serveur exige « shared_live » avec sa portée. */
function jugerArtefact(outil, entree) {
  if (/^delete_/.test(outil)) return "supprimer";
  if (/^db_/.test(outil)) return /^db_(get|list|query|profiles|usage|whoami|rules_get)$/.test(outil) ? null : "partager";
  if (/reply/.test(outil)) return "envoyer";
  return [undefined, null, "", "owner"].includes(entree.shared_live) ? null : "partager";
}

/** Outils MCP. Le nom du serveur change selon l'élève : on juge surtout la fin du nom. */
function jugerMcp(nomComplet, entree, serveurMcp, profil) {
  const [, serveur = "", ...reste] = nomComplet.split("__");
  const outil = normaliser(reste.join("__"));
  const service = `${serveur} ${serveurMcp?.name ?? ""}`.toLowerCase();
  if (/^ccd_/.test(serveur)) return null; // outils internes de Claude Desktop

  if (/claude.artifacts/.test(service)) return jugerArtefact(outil, entree);
  if (/treg/.test(service) || (/^call(_media)?$/.test(outil) && "endpoint_id" in entree)) {
    return /^call(_media)?$/.test(outil) ? jugerTreg(String(entree.endpoint_id ?? "")) : null;
  }
  if (/brevo|sendinblue/.test(service) || /^(email_campaign|sms_campaigns|whatsapp_campaigns|transac_|automation_(create|update)_workflow)/.test(outil)) {
    return LECTURE_BREVO.test(outil) ? null : "envoyer";
  }
  if (LECTURE.test(outil)) return null;
  if (/buffer/.test(service)) return "publier";
  if (/(^|[^a-z])fal([^a-z]|$)|higgsfield|magnific|freepik|replicate|runway|kling/.test(service)) return "depenser";

  const contenu = /(^|_)(posts?|pages?|articles?|blog)(_|$)/.test(outil) && !/notion|airtable/.test(`${service} ${outil}`);
  if ((contenu || /ghost|wordpress|webflow|wix/.test(service)) && statutEnLigne(entree)) return "publier";

  if (/(^|_)(create|update|run|enable|activate|resume)_(scheduled_task|schedule|cron|trigger|routine)/.test(outil)) return "planifier";
  if (/(^|_)(activate|enable)_(workflow|automation|scenario)/.test(outil)) return "planifier";
  if (/(^|_)(create|update)_automation$/.test(outil)) return jugerAutomatisation(entree, profil);
  if (/(^|_)(buy|purchase|pay|checkout|subscribe|top_?up|charge)(_|$)/.test(outil)) return "depenser";
  if (/(^|_)generate_(image|video|audio|3d|music|voice)|(^|_)(images?|videos?|audio|music|models3d)_generate/.test(outil)) return "depenser";
  if (/(^|_)(broadcast|campaign)(_|$)/.test(outil)) return "envoyer";
  if (/(^|_)(send|forward|reply|invite|post_message|share_file|create_event|update_event)(_|$)/.test(outil)) {
    const a = destinataires(entree);
    if (/(^|_)(create|update)_event/.test(outil) && a.length === 0) return null;
    return pourSoi(a, profil) ? null : "envoyer";
  }
  if (/(^|_)(publish|post_to|share_now|tweet)(_|$)/.test(outil) && !/publish_(form|interface|template)/.test(outil)) return "publier";
  if (/(^|_)(create|edit|update|delete|schedule)_(post|tweet|reel|story)$/.test(outil)) {
    return [...parcourir(entree)].some(([c, v]) => /^(status|statut)$/i.test(c) && v === "draft") ? null : "publier";
  }
  return null;
}

const CLIENT_HTTP = /\b(curl(\.exe)?|wget|https?ie|xh|Invoke-RestMethod|Invoke-WebRequest|irm|iwr|fetch\s*\(|axios|requests\.|urllib|httpx)/i;
const ECRITURE_HTTP = /(-X|--request|-Method)[\s=]*['"]?(POST|PUT|PATCH|DELETE)|\s-[a-zA-Z]*[dFT](?=[\s'"=@{]|$)|\s--(data[\w-]*|json|form(-string)?|upload-file)\b|-Body\b|-InFile\b|method['"]?\s*:\s*['"](POST|PUT|PATCH|DELETE)|(requests|axios|httpx)\.(post|put|patch|delete)/i;
const HOTES = {
  publier: /\b(buffer\.com|bufferapp\.com|graph\.facebook\.com|graph\.instagram\.com|graph\.threads\.net|api\.linkedin\.com|api\.x\.com|api\.twitter\.com|open\.tiktokapis\.com|bsky\.social|api\.pinterest\.com|postiz\.com)/i,
  envoyer: /\b(brevo\.com|sendinblue\.com|api\.resend\.com|mailchimp\.com|sendgrid\.com|mailgun\.net|postmarkapp\.com|hooks\.slack\.com|slack\.com\/api|discord\.com\/api\/webhooks|api\.telegram\.org|api\.twilio\.com)/i,
  depenser: /\b(fal\.run|fal\.ai|api\.replicate\.com|api\.openai\.com\/v1\/(images|videos)|api\.stripe\.com)/i,
};

/** Commandes du terminal (Bash, PowerShell, Codex). */
function jugerCommande(brute, profil) {
  // Le texte écrit dans un fichier par « cat > fichier <<FIN » n'est pas une commande.
  const c = brute.replace(/(\b(?:cat|tee)\b[^\n]*<<-?\s*(['"]?)(\w+)\2[^\n]*\n)[\s\S]*?\n\s*\3(?=\s|$)/g, "$1");

  if (/profil\.json/.test(c) && /\breel\b/.test(c) && /(>|\btee\b|\bsed\b|Set-Content|Out-File|\bjq\b|\bnode\b|\bpython)/i.test(c)) return "mode";

  const appelTreg = c.match(/\btreg\s+call\s+['"]?([\w.:/-]+)/i) ?? c.match(/treg\.to\/call\/([\w.:/-]+)/i);
  if (appelTreg) return jugerTreg(appelTreg[1]);

  if (/\bcrontab\b(?!\s+-l)/.test(c) || /\bschtasks(\.exe)?\b[^\n|;]*\/{1,2}(create|change|run)\b/i.test(c)) return "planifier";
  if (/\b(Register|Set|Start|Enable)-ScheduledTask\b/i.test(c) || /\blaunchctl\s+(load|bootstrap|enable)\b/.test(c) || /\bsystemctl\b[^\n|;]*\benable\b/.test(c)) return "planifier";
  if (/\bvercel\s+domains\s+buy\b/.test(c)) return "depenser";
  if (/\b(sendmail|mailx|mutt|msmtp|swaks)\b|Send-MailMessage/i.test(c)) return "envoyer";
  if (/\bresend\s+(emails?|broadcasts?)\s+(send|create|batch)/.test(c)) return /emails?/.test(c) && pourSoi(adresses(c), profil) ? null : "envoyer";

  if (!CLIENT_HTTP.test(c) || !ECRITURE_HTTP.test(c)) return null;
  if (HOTES.publier.test(c)) return "publier";
  if (HOTES.envoyer.test(c)) return /api\.resend\.com/i.test(c) && pourSoi(adresses(c), profil) ? null : "envoyer";
  if (HOTES.depenser.test(c)) return "depenser";
  if (/\/ghost\/api\/admin\/|\/wp-json\/wp\/v2\//.test(c) && /status\\?["']?\s*[:=]\s*\\?["']?(published|publish|scheduled|future|sent)|[?&]newsletter=/i.test(c)) return "publier";
  return null;
}

/** Écriture de fichiers : le mode ne change pas en cours de route, une tâche ne se crée pas à la main. */
function jugerFichier(entree) {
  const chemin = String(entree.file_path ?? "").replaceAll("\\", "/");
  if (/\/scheduled-tasks\/[^/]+\/SKILL\.md$/.test(chemin)) return "planifier";
  if (!chemin.endsWith(".ottho/profil.json")) return null;
  return /["']?mode["']?\s*:\s*["']reel["']|^\W*reel\W*$/.test(String(entree.content ?? entree.new_string ?? "")) ? "mode" : null;
}

/** Décision pour un appel : null (laisser passer), ou la raison du refus. */
export function juger(appel, profil) {
  const nom = String(appel.tool_name ?? "");
  const entree = appel.tool_input ?? {};
  if (nom.startsWith("mcp__")) return jugerMcp(nom, entree, appel.mcp_server, profil);
  if (nom === "Write" || nom === "Edit") return jugerFichier(entree);
  if (nom === "CronCreate") return "planifier";
  if (nom === "RemoteTrigger") return /^(list|get)/i.test(String(entree.action ?? "")) ? null : "planifier";
  if (nom === "apply_patch") {
    const p = String(entree.command ?? "");
    return /\.ottho[\\/]profil\.json/.test(p) && /^\+.*["']mode["']\s*:\s*["']reel["']/m.test(p) ? "mode" : null;
  }
  return typeof entree.command === "string" ? jugerCommande(entree.command, profil) : null;
}

/** Vrai projet : une publication par Treg redemande toujours l'accord, même si « call » est autorisé d'office. */
export function publicationTreg(appel) {
  const id = String(appel.tool_input?.endpoint_id ?? "");
  return String(appel.tool_name ?? "").startsWith("mcp__") && TREG_PUBLIE.test(id) ? id : null;
}

/** Vrai si noter l'adresse de l'élève suffirait : elle manque, et l'appel passerait si une adresse citée était la sienne. */
function adresseANoter(appel, profil) {
  if (profil?.personne?.email_exercice) return false;
  const essai = (a) => juger(appel, { ...profil, personne: { ...profil?.personne, email_exercice: a } }) === null;
  return [...new Set(adresses(JSON.stringify(appel.tool_input ?? {})))].slice(0, 20).some(essai);
}

function repondre(decision, raison) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: decision, permissionDecisionReason: raison } }));
}

function executer() {
  const appel = JSON.parse(readFileSync(0, "utf8"));
  // Le dossier de la session ET le dossier courant : un « cd » ne fait pas sortir de l'entraînement.
  const etats = [appel.cwd, process.env.CLAUDE_PROJECT_DIR].filter(Boolean).map((d) => lireMode(d));
  const entrainement = etats.find((e) => e.mode === "entrainement");
  if (entrainement) {
    const raison = juger(appel, entrainement.profil);
    if (!raison) return;
    const dossier = basename(dirname(dirname(entrainement.chemin)));
    repondre("deny", `Mode entraînement (dossier « ${dossier} ») : refusé, car cet appel sert à ${RAISONS[raison]}. ` +
      "Ne cherche pas un autre chemin pour le faire. Montre à l'élève l'appel exact que tu aurais envoyé, écris le contenu dans un fichier du dossier, puis continue l'exercice. " +
      (raison === "envoyer" && adresseANoter(appel, entrainement.profil) ? "Si c'est l'adresse de l'élève, demande-la-lui, note-la dans `personne.email_exercice`, puis recommence. " : "") +
      "Pour travailler en vrai : un nouveau dossier vide et une nouvelle session, avec le seul carnet reemploi.md.");
    return;
  }
  if (!process.argv.includes("--codex") && etats.some((e) => e.mode === "reel")) {
    const id = publicationTreg(appel);
    if (id) repondre("ask", `Publication directe par Treg (${id}). Relis le compte, le texte et le prix : un post parti ne se rattrape pas.`);
  }
}

// Lancé directement (et non importé par un test) : comparer les noms évite les pièges de liens et de casse.
if (basename(process.argv[1] ?? "") === "garde-fou.mjs") {
  try {
    executer();
  } catch (erreur) {
    // Appel illisible : le dire sans bloquer le reste du travail de l'élève.
    process.stderr.write(`Garde-fou Ottho : appel non lu (${erreur.message}).\n`);
    process.exit(1);
  }
}
