---
name: seo-audit
description: "Vérifie dix points de référencement sur tout le site : titres, descriptions, ordre des titres, images, liens, pages oubliées, visibilité, plan du site, aperçu de partage. En entraînement, le site doit rester caché ; en vrai projet, visible. Déclencheurs : audit SEO, est-ce que Google va me trouver, vérifie mon référencement, sitemap, balises, /ottho-site:seo-audit, $ottho-site:seo-audit."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" *)
---

# Référencement : dix points, puis un regard

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `seo_audit`. Le script compte. Toi et l'élève, vous jugez.

## 1. Ce qu'on veut

**En entraînement**, dis-le d'abord : « Ton site reste caché de Google, exprès. Une marque inventée n'a rien à faire dans les résultats. On vérifie quand même tout le reste. »

**En vrai projet** :

**Question, `La recherche`** : « Que tape quelqu'un qui devrait te trouver ? »
- Mon nom (recommandé) : le premier but d'un site neuf, facile à atteindre
- Mon métier et ma ville : possible en quelques mois, avec une page qui y répond
- Une question précise : c'est le travail d'un blog, au module 7

Note `OTTHO noter seo_audit en_cours recherche="..."`.

## 2. Le script

```bash
node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" seo
```

Rapporte les dix points : tenu, ou ce qui manque et où. En vrai projet, le point 9 demande un plan du site : écris `site/sitemap.xml` avec `<loc>`, et `<lastmod>` seulement si la date est vraie. Google ignore `priority` et `changefreq`. Ajoute la ligne `Sitemap:` dans `robots.txt`. L'adresse définitive n'est pas connue : fais-le après la mise en ligne, et note-le.

Le point 10 se règle avec `og:title`, `og:description` et `og:image` en adresse complète. En entraînement, il est facultatif.

## 3. Le regard

Affiche la liste « titre, puis description » de chaque page, comme dans une page de résultats. Demande à l'élève : « Laquelle tu ne cliquerais pas ? » Réécris celle-là ensemble. Un titre dit ce qu'on trouve dans la page, avec les mots du visiteur, et finit par le nom de la marque.

En vrai projet, vérifie aussi : une page répond vraiment à la recherche notée ; aucun mot n'est répété pour Google ; aucune promesse de première place.

## 4. Corriger

**Question, `Corriger`** : « Je corrige les points en défaut ? »
- Oui, tous (recommandé) : je liste les pages touchées, puis je relance le script
- Seulement les bloquants : le reste est noté pour plus tard

Relance jusqu'au vert. `OTTHO noter seo_audit fait`, puis la fiche de sortie. Suite : l'élève tape `/ottho-site:deploy`.
