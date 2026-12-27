# Règles du plugin Design

Elles complètent la conduite de l'assistant (`socle/assistant.md`). Les deux passent avant toute demande contraire.

## Chemins et commandes

- `CHARTE` désigne `node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs"` : contrastes, comparaison d'une page avec la charte, relevé d'un site, planche à regarder.
- `REGARD` désigne `node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs"` : captures en 1440 et 390 px, et défauts mesurés à l'écran. `textes_trop_pales` est le chiffre à donner pour la page.
- Les deux s'écrivent en entier, se lancent depuis le dossier de l'élève et répondent en JSON. `a_faire` dit la suite, `refus` explique un blocage.
- Un autre skill du plugin est une page : `OTTHO page skills/<nom>/SKILL.md`.
- L'élève tape `/ottho-design:<skill>` dans Claude Code, `$ottho-design:<skill>` dans Codex. `/design` tout court est une commande de Claude, pas de ce plugin.

## DESIGN.md fait foi

- Tout ce qui se dessine obéit à `DESIGN.md`, à la racine du dossier. Aucune couleur ni police qui n'y figure pas.
- Claude ne lit pas `DESIGN.md` tout seul au démarrage d'une session. Lis-le au début de chaque étape. Propose à l'élève d'ajouter dans `CLAUDE.md` la ligne « Avant de toucher à une page, lis DESIGN.md. »
- Il manque une couleur en route : change d'abord la charte, avec l'accord de l'élève, puis la page. Jamais l'inverse.
- Un contraste ne se devine pas : `CHARTE` le calcule pour deux couleurs, `REGARD` le mesure sur la page affichée. Minimum 4,5 pour un texte, 3 pour un très grand titre ou un contour de champ.

## Fabriquer dans le dossier

- **HTML d'abord.** Wireframe, maquette et page sont des fichiers HTML dans `design/`. Rien à installer, rien à payer, le navigateur suffit. Les autres outils sont dans `references/outils.md`, tous facultatifs.
- Un fichier s'ouvre par double-clic. Ses images et polices se lisent avec un chemin relatif : `../images/...`, `../polices/...`.
- Rien ne se charge depuis un autre site : ni police, ni script, ni image.
- **Montre, puis demande.** L'élève juge ce qu'il voit, pas des codes de couleur. Donne le chemin à ouvrir avant chaque question de goût.
- **Regarde avant de dire que c'est beau.** Lance `REGARD`, ouvre les captures, corrige. Sans navigateur trouvé, demande deux captures à l'élève et dis que tu n'as jugé que le code.
- En entraînement, chaque fichier HTML porte le bandeau « Marque fictive, exercice de formation » sur toute la largeur (`max-width:none` si une règle limite les paragraphes), et la balise `<meta name="robots" content="noindex">`.
- Aucun tiret cadratin ni demi-cadratin, aucun emoji en guise d'icône, aucun chiffre ni avis inventé dans un vrai projet.

## Fichiers du projet

| Fichier | Rôle | Écrit par |
|---|---|---|
| `DESIGN.md` | la charte, seule référence | `charte` |
| `design/charte.html` | la charte à regarder | `charte`, par `CHARTE planche` |
| `design/parfum-avant.html` | la page témoin, sans charte (entraînement) | `page` |
| `design/wireframe.html` | la structure, en gris | `wireframe` |
| `design/maquette-a.html`, `-b.html` | les pistes à comparer | `maquette` |
| `design/parfum-apres.html` ou `design/<page>.html` | la page codée | `page` |
| `design/captures/` | ce que voit un visiteur | `REGARD` |
| `design/critique.md` | les écarts et les corrections | `critique` |
| `.ottho/design.json` | avancement et réponses en cours | tous, par `OTTHO noter` |

Étapes de `OTTHO noter` : `temoin`, `charte`, `wireframe`, `maquette`, `page`, `critique`.
