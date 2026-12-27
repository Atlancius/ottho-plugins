---
name: build
description: "Montre le site ou construit ses pages. « Montre-moi le site », « ouvre le site », « relance le site » : charge ce skill avant d'ouvrir site/index.html, seul son serveur local fait marcher le formulaire et la page 404. Construit les pages en HTML, CSS et JavaScript simples dans site/, à partir de brief-site.md et de DESIGN.md : l'accueil d'abord, à valider, puis les autres, mesurées en grand et au téléphone. Déclencheurs : montre-moi le site, construis mon site, code les pages, ajoute une page, fais l'accueil, /ottho-site:build, $ottho-site:build."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/serveur.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/serveur.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *)
---

# Pages : l'accueil d'abord, le reste ensuite

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `build`. On valide une page avant d'en faire huit : corriger une fois vaut mieux que corriger huit fois.

## 1. Ce qu'il faut avoir

- `brief-site.md`. Absent : propose `brief`. L'élève veut avancer : en entraînement, prends `brief/brief-marque.md` et la version courte. En vrai projet, pose les questions 1 et 2 de `brief`, puis continue.
- `DESIGN.md`. Absent, et aucun choix déjà noté : pose la question « La charte » de `skills/start/SKILL.md`. **Version courte** : écris tout de suite un `DESIGN.md` de cinq couleurs et deux polices, en entraînement depuis le brief, en vrai projet depuis le logo ou deux adjectifs, et montre-le. Ne renvoie jamais l'élève deux fois vers la charte.

Lis la page `references/pages.md` et les fichiers de `design/` s'ils existent.

## 2. Les réglages

`GABARITS base` crée `site/` avec ses réglages et copie `images/` et `polices/`. Les fichiers déjà là ne bougent pas. Le mode décide du `noindex` : ne l'écris pas à la main dans `vercel.json`.

## 3. L'accueil

Une question avant d'écrire :

**Question, `Premier jet`** : « L'accueil, tu le veux comment ? »
- Une image forte (recommandé) : une photo, une phrase, un bouton, le reste en dessous
- Une phrase forte : un très grand titre, l'image vient après
- Tout de suite l'utile : l'action attendue dans le premier écran, sobre

Note `OTTHO noter build en_cours accueil="..."`. Puis écris `site/styles.css` et `site/index.html`, rien d'autre. Le menu mène aux pages prévues, même si elles n'existent pas encore. En entraînement : bandeau et balise `noindex`.

## 4. Montrer

L'élève demande seulement à voir le site : cette partie, jusqu'à l'adresse, puis arrête-toi. Pas de question, pas de reconstruction.

Lance le serveur en tâche de fond et donne l'adresse affichée :

```bash
node "${CLAUDE_PLUGIN_ROOT}/outils/serveur.mjs"
```

Il s'arrête après une heure sans visite, ou quand la session se ferme. Le serveur imite Vercel. Un double-clic sur le fichier ne suffit pas : le formulaire et la page 404 ne marcheraient pas. Pas de tâche de fond possible : donne la commande à l'élève, dans son propre terminal.

Puis `REGARD http://localhost:4173/`. Ouvre les captures en 1440 et en 390 px, corrige ce qui dépasse, se coupe ou se lit mal. Ensuite seulement :

**Question, `On continue`** : « Tu as regardé l'accueil. On continue ? »
- Oui, fais les autres (recommandé) : elles reprennent ce style, on n'y revient plus
- Je change quelque chose : dis ce que tu vois et ce que tu voudrais
- Je recommence : on repart d'un autre premier jet

La recommandation ne vaut qu'après avoir regardé.

## 5. Les autres pages

Écris-les d'un trait, avec le même en-tête, le même menu, le même pied. Toujours `mentions.html` et `404.html`. En entraînement :

- Les parfums viennent de `brief/parfums.json`, les adresses de `brief/points-de-vente.csv`. Ne retape pas les données de mémoire : lis-les.
- `espace-revendeur.html` : les textes, et un emplacement pour le formulaire. `formulaire` le remplit.
- `magazine/index.html` : une page d'attente honnête, le module 7 la remplit.
- Aucun prix, aucun avis, aucune promesse de santé, aucune vente.

Plus de six pages : annonce la liste, puis avance sans redemander à chaque page.

## 6. Prouver

`REGARD` sur l'accueil, une page de contenu et la page la plus chargée. Une recherche dans `site/` : le menu et le pied sont identiques partout, chaque page a son titre et sa description. Le plugin `ottho-design` est installé : propose `/ottho-design:critique` sur l'accueil, facultatif.

`OTTHO noter build fait`, puis la fiche de sortie avec l'adresse locale, et la phrase entière pour revoir le site un autre jour, à copier : `/ottho-site:start montre-moi le site`. Suite : `image`, ou `formulaire` si les photos sont déjà en place.

## Ajouter ou modifier une page plus tard

Une page de plus : le menu change dans **toutes** les pages. Dis lesquelles avant de le faire, puis vérifie par une recherche. Sur un site déjà en ligne, rien ne change pour le visiteur avant `/ottho-site:deploy`.
