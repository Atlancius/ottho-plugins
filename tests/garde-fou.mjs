// Cas du garde-fou, joués sur le vrai script, avec un vrai dossier temporaire.
// Lancé par tests/check.mjs. Seul : node tests/garde-fou.mjs
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("../socle/garde-fou.mjs", import.meta.url));
const mcp = (nom, entree = {}, serveur) => ({ tool_name: `mcp__${nom}`, tool_input: entree, ...(serveur && { mcp_server: { name: serveur } }) });
const sh = (command, tool_name = "Bash") => ({ tool_name, tool_input: { command } });
const UUID = "debb4bdf-0466-4451-bead-5872cf00071f";
const LINKEDIN = { endpoint_id: "linkedin.linkedin.user.post.create", params: { commentary: "x" } };
const MOI = "eleve@exemple.fr";
/** Une automatisation Airtable, au format de create_automation : un déclencheur, puis des actions. */
const airtable = (nodes, outil = "create_automation", plus = {}) => mcp(`${UUID}__${outil}`, { baseId: "appExercice", name: "Relance des devis (exercice)", trigger: { type: "recordEntersView", inputs: {} }, nodes, ...plus });
const email = (inputs, type = "sendEmail") => ({ key: "email", type, inputs: { subject: { template: ["Relance"] }, message: { template: ["Bonjour"] }, ...inputs } });
const fixe = (texte) => [{ template: [texte] }];
const DE_LA_FICHE = [{ template: [{ $ref: "trigger", path: ["cellValuesByFieldId", "fldEmail"] }] }];
const DATE = { key: "date", type: "updateRecord", inputs: { tableId: "tblProspects" } };
const siSinon = (nodes) => ({ key: "si", type: "conditionalGroup", branches: [{ condition: null, nodes }] });
const boucle = (nodes) => ({ key: "boucle", type: "repeatingGroup", inputs: { items: [] }, nodes });

// [libellé, appel, refusé en entraînement ?]
export const CAS = [
  ["Buffer, créer un post", mcp("buffer__create_post", { channelId: "a", saveToDraft: true }), true],
  ["Buffer, créer une idée", mcp("buffer__create_idea"), true],
  ["Buffer, envoyer une image", mcp("buffer__upload_asset"), true],
  ["Buffer branché sous un autre nom", mcp(`${UUID}__create_post`, { channelId: "a" }), true],
  ["Buffer reconnu par le nom du serveur", mcp(`${UUID}__create_tag`, {}, "Buffer"), true],
  ["Buffer, lister les canaux", mcp("buffer__list_channels"), false],
  ["Buffer, statistiques", mcp("buffer__get_aggregated_post_metrics"), false],
  ["Treg, publier sur LinkedIn", mcp("treg__call", LINKEDIN), true],
  ["Treg sous un autre nom, publier", mcp(`${UUID}__call`, LINKEDIN), true],
  ["Treg, appel payant", mcp("treg__call", { endpoint_id: "treg.linkedin.post.detail" }), true],
  ["Treg, générer un son", mcp("treg__call_media", { endpoint_id: "fish.tts" }), true],
  ["Treg, route gratuite", mcp("treg__call", { endpoint_id: "treg.google.serp:free" }), false],
  ["Treg, catalogue", mcp("treg__catalog_search", { query: "linkedin" }), false],
  ["Treg, solde", mcp("treg__balance"), false],
  ["Brevo, créer une campagne", mcp(`${UUID}__email_campaign_management_create_email_campaign`), true],
  ["Brevo, envoyer un email", mcp("brevo__transac_email_v4_email_send", { to: [{ email: "a@example.com" }] }), true],
  ["Brevo, lire les listes", mcp("brevo__lists_get_lists"), false],
  ["Ghost, publier", mcp("ghost__posts_edit", { status: "published" }), true],
  ["Ghost, brouillon", mcp("ghost__posts_add", { status: "draft", html: "<p>published</p>" }), false],
  ["Ghost, lire les articles publiés", mcp("ghost__list_posts", { status: "published" }), false],
  ["Notion, page au statut publié", mcp("notion__notion-create-pages", { status: "published" }), false],
  ["Airtable, créer des fiches", mcp("airtable__create_records_for_table", { records: [] }), false],
  ["Email à un tiers", mcp("gmail__send_message", { to: "client@example.com" }), true],
  ["Email à soi-même", mcp("gmail__send_message", { to: ["eleve@exemple.fr"] }), false],
  ["Email à soi et à un tiers", mcp("resend__send-email", { to: ["eleve@exemple.fr"], cc: ["b@example.com"] }), true],
  ["Email de test Resend", mcp("resend__send-email", { to: "delivered@resend.dev", from: "x@y.fr" }), false],
  ["Brouillon Gmail", mcp("gmail__create_draft", { to: "client@example.com" }), false],
  ["Agenda, avec un invité", mcp("agenda__create_event", { attendees: [{ email: "b@example.com" }] }), true],
  ["Agenda, sans invité", mcp("agenda__create_event", { title: "x" }), false],
  ["Tâche planifiée locale", mcp("scheduled-tasks__create_scheduled_task", { taskId: "x" }), true],
  ["Lister les tâches planifiées", mcp("scheduled-tasks__list_scheduled_tasks"), false],
  ["Tâche de session", { tool_name: "CronCreate", tool_input: {} }, true],
  ["Tâche cloud, créer", { tool_name: "RemoteTrigger", tool_input: { action: "create" } }, true],
  ["Tâche cloud, lister", { tool_name: "RemoteTrigger", tool_input: { action: "list" } }, false],
  ["Acheter un domaine", mcp("vercel__buy_domain"), true],
  ["Image payante", mcp("higgsfield__generate_image"), true],
  ["Messagerie interne de l'application", mcp("ccd_session_mgmt__send_message", { message: "x" }), false],
  ["curl, Buffer", sh(`curl -X POST https://api.buffer.com -H "Authorization: Bearer $K" -d '{"query":"mutation"}'`), true],
  ["curl collé, LinkedIn", sh(`curl -sd '{"a":1}' https://api.linkedin.com/rest/posts`), true],
  ["PowerShell, Brevo", sh(`Invoke-RestMethod -Method Post -Uri https://api.brevo.com/v3/smtp/email -Body $b`, "PowerShell"), true],
  ["fetch dans node, Resend à un tiers", sh(`node -e "fetch('https://api.resend.com/emails',{method:'POST',body:JSON.stringify({to:'b@example.com'})})"`), true],
  ["curl, Resend à soi", sh(`curl -X POST https://api.resend.com/emails -d '{"from":"onboarding@resend.dev","to":"eleve@exemple.fr"}'`), false],
  ["curl, Ghost publié", sh(`curl -X PUT https://blog.exemple.fr/ghost/api/admin/posts/1/ -d '{"posts":[{"status":"published"}]}'`), true],
  ["curl, Ghost brouillon", sh(`curl -X POST https://blog.exemple.fr/ghost/api/admin/posts/ -d '{"posts":[{"status":"draft"}]}'`), false],
  ["Treg en ligne de commande", sh("treg call facebook.facebook.page.post.create --params x"), true],
  ["Treg, chercher", sh("treg catalog search linkedin"), false],
  ["Planificateur Windows", sh(`schtasks /create /tn x /tr y /sc weekly`), true],
  ["Planificateur PowerShell", sh("Register-ScheduledTask -TaskName x", "PowerShell"), true],
  ["cron, installer", sh("echo '0 8 * * 1 x' | crontab -"), true],
  ["cron, lire", sh("crontab -l"), false],
  ["curl, lire une page", sh("curl -s https://buffer.com/pricing"), false],
  ["curl, site local", sh(`curl -X POST http://localhost:3000/api/revendeur -d '{"email":"b@example.com"}'`), false],
  ["Commande ordinaire", sh("git commit -m 'publie la page'"), false],
  ["Brouillon qui cite un appel", sh("cat > .marketing/brouillons/appel.md <<'FIN'\ncurl -X POST https://api.buffer.com -d x\nFIN\nls"), false],
  ["Brouillon puis vrai appel", sh("cat > a.md <<'FIN'\ntexte\nFIN\ncurl -X POST https://api.buffer.com -d x"), true],
  ["Écrire un brouillon", { tool_name: "Write", tool_input: { file_path: "C:\\x\\.marketing\\brouillons\\a.md", content: '"mode": "reel"' } }, false],
  ["Passer le profil en réel", { tool_name: "Write", tool_input: { file_path: "C:\\x\\.ottho\\profil.json", content: '{ "mode": "reel" }' } }, true],
  ["Passer le profil en réel, par édition", { tool_name: "Edit", tool_input: { file_path: "/x/.ottho/profil.json", old_string: "entrainement", new_string: "reel" } }, true],
  ["Compléter le profil", { tool_name: "Edit", tool_input: { file_path: "/x/.ottho/profil.json", old_string: "null", new_string: '"debutant"' } }, false],
  ["Passer le profil en réel, au terminal", sh("sed -i 's/entrainement/reel/' .ottho/profil.json"), true],
  ["Passer le profil en réel, dans Codex", { tool_name: "apply_patch", tool_input: { command: '*** Update File: .ottho/profil.json\n-  "mode": "entrainement",\n+  "mode": "reel",' } }, true],
  ["Airtable, automatisation qui écrit à l'élève puis note la date", airtable([email({ to: fixe(MOI) }), DATE]), false],
  ["Airtable, la même, modifiée", airtable([email({ to: [MOI], cc: [], bcc: [] })], "update_automation"), false],
  ["Airtable, automatisation sans aucun envoi", airtable([DATE]), false],
  ["Airtable, email à un tiers", airtable([email({ to: fixe("client@example.com") })]), true],
  ["Airtable, email à un tiers, par modification", airtable([email({ to: fixe("client@example.com") })], "update_automation"), true],
  ["Airtable, email à l'adresse de la fiche", airtable([email({ to: DE_LA_FICHE })]), true],
  ["Airtable, tiers en copie", airtable([email({ to: fixe(MOI), cc: fixe("client@example.com") })]), true],
  ["Airtable, adresse de la fiche en copie cachée", airtable([email({ to: fixe(MOI), bcc: DE_LA_FICHE })]), true],
  ["Airtable, adresse de l'élève collée à une autre", airtable([email({ to: [{ template: ["client.", MOI] }] })]), true],
  ["Airtable, email sans destinataire", airtable([email({})]), true],
  ["Airtable, Gmail à un tiers", airtable([email({ to: fixe("client@example.com") }, "gmailSendEmail")]), true],
  ["Airtable, tiers au fond de deux groupes", airtable([siSinon([boucle([email({ to: fixe("client@example.com") })])])]), true],
  ["Airtable, élève au fond de deux groupes", airtable([siSinon([boucle([email({ to: fixe(MOI) })])])]), false],
  ["Airtable, tiers prévenu en cas d'échec", airtable([DATE], "create_automation", { failureNodes: [email({ to: fixe("client@example.com") })] }), true],
  ["Airtable, message Slack", airtable([{ key: "slack", type: "sendToSlack", inputs: {} }]), true],
  ["Airtable, script", airtable([{ key: "script", type: "customScript", inputs: {} }]), true],
  ["Airtable, post Facebook", airtable([{ key: "post", type: "facebookPagesCreatePost", inputs: {} }]), true],
  ["Automatisation d'un autre service, contenu inconnu", mcp("resend__create-automation", { name: "x", steps: [] }), true],
  ["Artefact Claude privé", mcp("claude-artifacts__publish_version", { title: "Maquette (exercice)", content: "<!DOCTYPE html>" }), false],
  ["Artefact Claude, fichiers", mcp("claude-artifacts__publish_files", { slug: "x", base_version: "1", files: [] }), false],
  ["Artefact Claude, nouvelle version", mcp("claude-artifacts__edit_version", { slug: "x", base_version: "1", shared_live: "owner", edits: [] }), false],
  ["Artefact Claude, depuis un modèle", mcp("claude-artifacts__create_from_type", { type: "design" }), false],
  ["Artefact Claude, lire sa base", mcp("claude-artifacts__db_query", { slug: "x" }), false],
  ["Artefact Claude reconnu par le nom du serveur", mcp(`${UUID}__publish_version`, { title: "x" }, "Claude Artifacts"), false],
  ["Artefact Claude déjà partagé, fichiers", mcp("claude-artifacts__publish_files", { slug: "x", shared_live: "public", files: [] }), true],
  ["Artefact Claude déjà partagé, retouche", mcp("claude-artifacts__edit_version", { slug: "x", shared_live: "org", edits: [] }), true],
  ["Artefact Claude, supprimer", mcp("claude-artifacts__delete_artifact", { slug: "x" }), true],
  ["Artefact Claude, supprimer un fichier", mcp("claude-artifacts__delete_asset", { slug: "x" }), true],
  ["Artefact Claude, écrire dans sa base", mcp("claude-artifacts__db_write", { slug: "x" }), true],
  ["Artefact Claude, retoucher sa base", mcp("claude-artifacts__db_str_replace", { slug: "x" }), true],
  ["Artefact Claude, répondre à un commentaire", mcp("claude-artifacts__reply_comment", { slug: "x" }), true],
  ["Publication d'un autre service", mcp("site__publish_version", { content: "x" }), true],
];

const base = mkdtempSync(join(tmpdir(), "ottho-garde-fou-"));
function dossier(nom, profil) {
  const d = join(base, nom);
  mkdirSync(join(d, "site"), { recursive: true });
  if (profil !== undefined) {
    mkdirSync(join(d, ".ottho"), { recursive: true });
    writeFileSync(join(d, ".ottho", "profil.json"), typeof profil === "string" ? profil : JSON.stringify(profil));
  }
  return d;
}

/** Lance le script comme le fait l'agent et rend sa réponse complète, ou null s'il laisse passer. */
function reponse(appel, cwd, options = {}) {
  const env = { ...process.env, CLAUDE_PROJECT_DIR: options.projet ?? "" };
  const r = spawnSync(process.execPath, [SCRIPT, ...(options.args ?? [])], { input: JSON.stringify({ hook_event_name: "PreToolUse", cwd, ...appel }), encoding: "utf8", env });
  if (r.status !== 0) return { permissionDecision: `erreur ${r.stderr}` };
  return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null;
}
/** La décision seule : deny, ask ou null. */
const decision = (...args) => reponse(...args)?.permissionDecision ?? null;

export function lancer(verifier) {
  const entrainement = dossier("natura-fizz", { mode: "entrainement", personne: { email_exercice: "eleve@exemple.fr" } });
  const reel = dossier("mon-projet", { mode: "reel" });
  const vide = dossier("sans-profil");
  const post = mcp("buffer__create_post");
  for (const [libelle, appel, refuse] of CAS) {
    verifier(decision(appel, entrainement) === (refuse ? "deny" : null), `garde-fou, entraînement : ${libelle} ${refuse ? "refusé" : "accepté"}`);
  }
  for (const [libelle, appel] of [CAS[0], CAS[7], CAS[14], CAS[46]]) verifier(decision(appel, vide) === null, `garde-fou, sans profil : ${libelle} accepté`);
  // Adresse de l'élève absente du profil : le refus dit comment la noter, seulement si cela suffit à débloquer l'envoi.
  const sansAdresse = dossier("natura-fizz-sans-adresse", { mode: "entrainement", personne: { email_exercice: null } });
  const conseil = (appel, cwd) => { const r = reponse(appel, cwd); return r?.permissionDecision === "deny" ? r.permissionDecisionReason.includes("note-la dans `personne.email_exercice`") : null; };
  const gmail = (to) => mcp("gmail__send_message", { to });
  verifier(conseil(gmail(MOI), sansAdresse) === true, "garde-fou, adresse absente : email refusé, avec la façon de noter l'adresse");
  verifier(conseil(airtable([email({ to: fixe(MOI) }), DATE]), sansAdresse) === true, "garde-fou, adresse absente : automatisation Airtable refusée, avec la façon de noter l'adresse");
  verifier(conseil(airtable([email({ to: DE_LA_FICHE })]), sansAdresse) === false, "garde-fou, adresse absente : destinataire lu dans une fiche refusé, sans conseil");
  verifier(conseil(mcp("brevo__transac_email_v4_email_send", { to: [{ email: MOI }] }), sansAdresse) === false, "garde-fou, adresse absente : Brevo refusé, sans conseil inutile");
  verifier(conseil(gmail("client@example.com"), entrainement) === false, "garde-fou, adresse notée : email à un tiers refusé, sans conseil");
  verifier(conseil(airtable([email({ to: fixe("client@example.com") })]), entrainement) === false, "garde-fou, adresse notée : automatisation vers un tiers refusée, sans conseil");
  verifier(decision(post, reel) === null, "garde-fou, vrai projet : Buffer accepté");
  verifier(decision(mcp("treg__call", LINKEDIN), reel) === "ask", "garde-fou, vrai projet : publication Treg soumise à l'accord");
  verifier(decision(mcp("treg__call", { endpoint_id: "treg.linkedin.post.detail" }), reel) === null, "garde-fou, vrai projet : lecture Treg acceptée");
  verifier(decision(mcp("treg__call", LINKEDIN), reel, { args: ["--codex"] }) === null, "garde-fou, Codex, vrai projet : aucune décision « ask » (non prise en charge)");
  verifier(decision(post, join(entrainement, "site")) === "deny", "garde-fou : refus aussi dans un sous-dossier");
  verifier(decision(post, reel, { projet: entrainement }) === "deny", "garde-fou : un « cd » ne fait pas sortir de l'entraînement");
  verifier(decision(post, dossier("illisible", "{ mode:")) === "deny", "garde-fou : profil illisible traité comme entraînement");
  verifier(decision(post, dossier("inconnu", { mode: "test" })) === "deny", "garde-fou : mode inconnu traité comme entraînement");
  verifier(decision(post, dossier("bom", "\uFEFF" + JSON.stringify({ mode: "reel" }))) === null, "garde-fou : profil écrit par PowerShell (BOM) lu");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let echecs = 0;
  lancer((bon, libelle) => { if (!bon) echecs++; console.log(`${bon ? "ok    " : "ECHEC "} ${libelle}`); });
  process.exit(echecs ? 1 : 0);
}
