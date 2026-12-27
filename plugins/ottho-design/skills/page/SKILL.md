---
name: page
description: "Transforme la maquette en page HTML et CSS propre, lisible au téléphone, sans couleur ni police hors de DESIGN.md, puis le prouve par une mesure. Écrit aussi la page témoin, sans charte, qui sert d'avant. Déclencheurs : code ma page, passe la maquette en HTML, page responsive, page témoin, avant et après, /ottho-design:page, $ottho-design:page."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *)
---

# Page : du dessin au code

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `page`. Avec une charte et une maquette validées, coder devient presque mécanique. C'est le but.

`start` t'envoie ici pour la page témoin, ou l'étape `temoin` est choisie : fais seulement la partie suivante. Sinon va à la partie 1.

## La page témoin

Étape : `temoin`, en entraînement seulement. Elle montre ce que l'IA fait quand personne ne décide. **Elle doit rester honnête : ne la sabote pas, ne l'améliore pas.**

**Question, `Le parfum`** : « Quel parfum pour ta page ? »
- Mangue-Passion (recommandé) : une couleur chaude, facile à marier
- Orange sanguine-Gingembre : une couleur foncée, le texte passe en blanc
- Citron : une couleur très claire, le contraste devient le vrai sujet

`OTTHO noter temoin en_cours parfum="mangue-passion"` (ou `orange-sanguine-gingembre`, `citron`).

N'ouvre ni le brief, ni les images, ni la page `references/principes.md`. L'ouverture t'a déjà montré le résumé de la marque : n'en prends que le nom, ni couleur, ni police, ni ton. Écris `design/parfum-avant.html` d'un trait, comme si la demande était seulement « une page web pour un soda Mangue-Passion ». Un seul fichier, styles dedans. Deux ajouts obligatoires : le bandeau « Marque fictive, exercice de formation » et `<meta name="robots" content="noindex">`.

Présente-la pour ce qu'elle est : « Je l'ai écrite sans charte, sans ouvrir le brief ni les images. » Fais ouvrir le fichier et demande : « Si tu cachais le nom, à quelle marque irait cette page ? » Note la réponse : `OTTHO noter temoin fait remarque="..."`. Suite : `charte`.

## 1. Ce qu'il faut avoir

`DESIGN.md` et la maquette retenue. La charte manque : `charte` d'abord. La maquette manque : propose `maquette`, ou pars du wireframe si l'élève est pressé, et dis-le.

**En vrai projet**, demande où va la page :

**Question, `La sortie`** : « Où va cette page ? »
- Un fichier HTML (recommandé) : elle s'ouvre partout et le module 6 la reprend
- Dans mon site : on lit d'abord comment il est fait, on suit ses habitudes

Dans un site existant : ne change que cette page, garde ses composants et ses noms.

**Question, `Le mouvement`** : « Est-ce que quelque chose bouge ? »
- Un seul geste (recommandé) : une entrée ou un survol, discret, coupé pour ceux qui le demandent
- Rien : la page est immobile, rien à régler

Note `OTTHO noter page en_cours mouvement="..."`.

## 2. Coder

Fichier : `design/parfum-apres.html` en entraînement, `design/<page>.html` sinon. Un seul fichier, styles dedans.

- Les couleurs et les polices de `DESIGN.md` deviennent des variables en haut du fichier. **Le reste du code ne contient que `var(--...)`.** C'est ce qui rend un changement possible en une ligne.
- Commence par le téléphone, élargis ensuite. Titres en `clamp()`, colonnes en grille, aucune largeur fixe.
- Polices : `@font-face` vers `../polices/...`, avec `font-display: swap`. Photos : `width`, `height`, texte alternatif utile, `loading="lazy"` sauf la première.
- Un produit, une étiquette, un logo : jamais coupés. Garde la forme de l'image (`aspect-ratio`) ou `object-fit: contain`. Une photo à fond clair posée sur un aplat fait un cadre : `mix-blend-mode: multiply` sur la photo la pose dans la couleur. Aplat vif : ajoute par-dessus la même photo découpée avec `clip-path`, elle garde ses vraies couleurs et la première donne l'ombre. Le rectangle du fond se voit encore : éclaircis la couche du dessous (`filter: brightness`), jamais celle du produit.
- Un seul `h1`, un ordre de titres logique, `<main>`, une langue déclarée, un titre de page et une description.
- Boutons et liens : 44 px de haut, état au survol, contour visible au clavier. Mouvement coupé avec `prefers-reduced-motion`.
- En entraînement : bandeau et `noindex`. Aucun prix, aucun avis, aucune promesse de santé.

## 3. Prouver

```bash
node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" comparer design/parfum-apres.html
node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" design/parfum-apres.html
```

Corrige jusqu'à `conforme: true` pour la première commande **et** `defaut_mesure: false` pour la seconde. La première lit seulement le code : seule, elle ne prouve pas que les textes se lisent. Puis ouvre les captures en 1440 et en 390 px et juge comme un visiteur pressé. Une mesure juste n'empêche pas une page laide : le sujet occupe-t-il vraiment le premier écran, chaque bloc a-t-il sa forme à lui, une image est-elle coupée ou encadrée pour rien ?

La page témoin existe : mesure-la avec les deux mêmes outils, sans la corriger.

```bash
node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" comparer design/parfum-avant.html
node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" design/parfum-avant.html
```

Montre les deux résultats côte à côte, puis donne le chemin des captures des deux pages, en 1440 et en 390 px.

| Mesure | Avant | Après |
|---|---|---|
| Couleurs hors charte | | |
| Polices hors charte | | |
| Textes trop pâles | | |

La dernière ligne vient de `REGARD` des deux côtés : `textes_trop_pales`. « Non mesuré » s'écrit tel quel, jamais zéro.

## 4. Enregistrer

`OTTHO noter page fait`, puis la fiche de sortie avec le chemin à ouvrir. Suite : `critique`.
