---
name: buffer
description: "Branche Buffer à Claude Code ou à Codex, vérifie organisation, fuseau, canaux et places libres, en lecture seule, et écrit buffer.json. En entraînement, montre le principe sans exiger de compte. Déclencheurs : brancher Buffer, connecter mes réseaux, erreur Buffer, /ottho-marketing:buffer, $ottho-marketing:buffer."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)
---

# Brancher Buffer

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `publication`. Buffer garde tes posts en brouillon, avec une date, jusqu'à ce que tu les approuves. **Aucun post n'est créé ici.**

## 1. Entraînement

**Question, `Buffer`** : « On fait comment pour l'exercice ? »
- Sans compte (recommandé) : je te montre ce que Buffer répond et on écrit un fichier d'exemple
- Avec mon compte : on le branche et on lit la liste de tes réseaux, rien d'autre

**Sans compte** : explique les quatre mots utiles (organisation, canal, file, brouillon), puis écris `buffer.json` avec `"exercice": true` et deux canaux inventés, `canal-linkedin-exemple` et `canal-instagram-exemple`. **Avec le compte** : suis les sections 2 et 3, sans écrire les identifiants réels dans le dossier d'exercice.

## 2. Le compte et le branchement

- Compte sur buffer.com, offre gratuite : 3 réseaux, 10 posts programmés par réseau (relevé le 27 décembre 2026).
- Dans Buffer, Channels, « Connect a channel », jusqu'à voir « Connected ». Aide au choix avec le panel et `calendrier.md`.
- Instagram exige un compte professionnel pour publier automatiquement. C'est une règle d'Instagram.
- Branche le serveur en suivant la page `references/connexions.md`, section Buffer.

## 3. Vérifier, en lecture seule

1. **Le compte** : organisations, limites, fuseau, heure locale. Plusieurs organisations : demande laquelle, ne choisis jamais seul. Annonce son nom.
2. **Les canaux** : nom, réseau, identifiant, état. Un identifiant vient toujours de cette liste.
3. **La file** : posts en attente par canal, comparés aux limites.

Affiche un tableau : réseau, compte, posts en attente, places libres.

## 4. Écrire `buffer.json` (vrai projet)

```json
{
  "organisation": "<nom>",
  "organisationId": "<identifiant>",
  "fuseau": "Europe/Paris",
  "canaux": [{ "service": "linkedin", "nom": "<compte>", "channelId": "<identifiant>" }],
  "mode_publication": "draft",
  "dernier_test": "AAAA-MM-JJ"
}
```

Ces identifiants ne sont pas des secrets. `mode_publication` vaut `draft` et ne change pas.

## Quand ça coince

| Symptôme | Que faire |
|---|---|
| authentification échouée, « needs additional permissions » | `/mcp` (Claude) ou `codex mcp login buffer` (Codex), se reconnecter et accepter tous les droits |
| serveur introuvable | revoir la commande d'ajout, relancer l'agent |
| canal non autorisé | refaire « Connect a channel » dans Buffer |
| trop de posts programmés | limite de l'offre : attendre une publication ou espacer |
| erreur 429 | trop de requêtes : attendre le délai indiqué |

## 5. Clôture

`outils.publication` vaut `les_deux` et `treg.json` manque : note `en_cours` et propose `treg`. Sinon `OTTHO noter publication fait`. Fiche de sortie. Suite : `diffuser`.
