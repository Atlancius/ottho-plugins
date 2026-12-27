---
name: blog
description: "Dit à l'agent où lire les articles publiés et où écrire les brouillons : dossier local, Ghost, WordPress, Notion ou CMS. Teste la lecture et écrit blog.json, sans aucune clé dedans. Déclencheurs : brancher mon blog, blog.json, lire mes articles, /ottho-marketing:blog, $ottho-marketing:blog."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)
---

# Brancher le blog

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `blog`. `diffuser`, `programmer` et `routine` doivent savoir où lire un article et où en écrire un. Aucune publication ici.

## 1. Entraînement

Le blog est le dossier `blog/articles/`. Ne demande rien. Écris `blog.json` avec `"mode": "dossier"` et `"exercice": true`, lis le titre du dernier article et passe à la clôture. Dossier vide : dis que `diffuser` écrira un article court.

## 2. Vrai projet : la plateforme

`blog.json` existe déjà, écrit par un autre plugin : relis-le, teste la lecture, ne redemande rien.

**Question de fait, `Ton blog`** : « Où vit ton blog ? »
- Je n'en ai pas : les articles s'écrivent dans `articles/`, tu les publies à la main
- Ghost : lecture et brouillons par l'intégration
- WordPress : lecture publique, brouillons avec un mot de passe d'application
- Ailleurs : Notion, un CMS ou un site sans accès

Réponse « Ailleurs » :

**Question de fait, `Ailleurs`** : « Plus précisément ? »
- Notion : un connecteur et l'adresse de la base d'articles
- Un CMS relié à mon site : on écrit dans le CMS, jamais dans le code du site
- Un site sans accès : lecture par le flux RSS, brouillons dans `articles/`

## 3. L'accès

- **Ghost** : Réglages, Intégrations, intégration personnalisée. Une clé Content (lecture) et une clé Admin (écriture). Le plugin `ottho-blog` est installé : réutilise sa connexion. Un serveur MCP Ghost non officiel : lis sa source et sa date avant de lui confier une clé.
- **WordPress** : `https://<domaine>/wp-json/wp/v2/posts`, lecture sans clé. Écriture : mot de passe d'application.

Une clé vit dans une variable d'environnement ou dans la configuration du serveur, jamais dans le chat ni dans un fichier du projet.

## 4. Le test, obligatoire

Lis le dernier article publié : titre, date, adresse, image, 200 premiers caractères. Échec : corrige avant de continuer. Causes fréquentes : espace en trop dans une clé, barre finale dans l'adresse, intégration désactivée.

## 5. Écrire `blog.json`

```json
{
  "mode": "ghost",
  "url_publique": "https://blog.exemple.fr",
  "lecture": "serveur MCP ghost",
  "ecriture": "serveur MCP ghost, statut draft",
  "credentials": "variable GHOST_ADMIN_KEY",
  "statut_par_defaut": "draft",
  "dernier_test": "AAAA-MM-JJ"
}
```

`credentials` dit où est la clé, jamais sa valeur. `statut_par_defaut` reste `draft`.

`OTTHO profil outils.blog=<mode>` en vrai projet, `OTTHO noter blog fait`, fiche de sortie. Suite : `buffer` et `treg`, ou `diffuser` sans Buffer ni Treg.
