---
name: start
description: "Lance ou reprend le parcours design, une question à la fois : entraînement sur Natura Fizz ou vrai projet, page témoin sans charte, puis charte, wireframe, maquette, page codée et critique. Retient où l'élève s'est arrêté. Déclencheurs : lance mon parcours design, je veux dessiner une page, on continue mon design, par où je commence, /ottho-design:start, $ottho-design:start."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" *)
---

# Mon design : démarrer ou reprendre

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Objectif : une charte écrite, une page codée qui la respecte, et la preuve mesurée que c'est mieux qu'avant.

## 1. Le mode, la reprise, le diagnostic

Suis les sections 2, 3 et 4 de `assistant.md`, dans cet ordre. Une question, puis tu attends. Pour la question « Outils » du diagnostic, propose : Figma, Frame0, pen.dev, Aucun. « Aucun » convient très bien : dis-le.

## 2. Le choix de départ

**En entraînement**, si l'étape `temoin` est à faire :

**Question, `Le témoin`** : « On commence par une page sans aucune règle, pour avoir un avant ? »
- Oui, la page témoin (recommandé) : 5 minutes, elle rend la différence visible à la fin
- Non, la charte tout de suite : tu gagnes 5 minutes, tu perds la comparaison

Oui : `OTTHO noter temoin en_cours`, puis la page `skills/page/SKILL.md`, partie « La page témoin ». Non : `OTTHO noter temoin saute`, puis `charte`.

**En vrai projet**, passe l'étape `temoin` : `OTTHO noter temoin saute`. Puis une question ouverte si `activite.phrase` est vide : « Tu fais quoi, pour qui, en une phrase ? » Note `activite.phrase`. Ensuite :

**Question de fait, `Le besoin`** : « Tu as besoin de quoi aujourd'hui ? »
- Une charte : on fixe couleurs, polices et règles, tout le reste en dépend
- Une page : on fait la charte d'abord si elle manque, puis le dessin et le code
- Un avis : on mesure une page qui existe, puis on corrige trois choses

Un avis : lance `critique`. Il réclame une charte et sait la relever sur la page.

## 3. Le parcours

| # | Étape | Commande | Ce que tu obtiens | Durée |
|---|---|---|---|---|
| 0 | Page témoin | `page` | facultatif : `design/parfum-avant.html`, écrite sans charte | 5 min |
| 1 | Charte | `charte` | `DESIGN.md` et une planche à regarder | 20 min |
| 2 | Wireframe | `wireframe` | la structure en gris, avant toute couleur | 10 min |
| 3 | Maquette | `maquette` | deux pistes à comparer, une gardée | 20 min |
| 4 | Page | `page` | `design/parfum-apres.html`, lisible au téléphone | 20 min |
| 5 | Critique | `critique` | les écarts mesurés, trois corrections | 10 min |

Affiche l'avancement, propose la première étape à faire. Selon le temps annoncé, dis où s'arrêter aujourd'hui.

Pour lancer une étape : lis la page `skills/<commande>/SKILL.md` et suis-la. À la fin, propose la suivante :

> « On enchaîne avec <suivante> (<durée>), ou on s'arrête là ? Tu reprendras avec /ottho-design:start. »

Une étape déjà faite autrement : `OTTHO noter <etape> saute`.

## 4. Raccourcis

- « Où j'en suis ? » : le tableau avec l'état de chaque étape.
- « Je veux utiliser Figma, Frame0, pen.dev ou Claude Design » : la page `references/outils.md`.
- Une commande lancée directement marche sans `start` : elle pose elle-même la question du mode.

## 5. Le rendu du module

Quand `charte`, `page` et `critique` sont faites, propose d'écrire `rendu-module-5.md` : l'idée de la charte en deux phrases, les liens vers l'avant et l'après, un tableau de mesures (couleurs hors charte, polices hors charte, textes trop pâles, pour chaque page), les trois corrections, ce que l'élève referait pour sa marque. Les couleurs et les polices viennent de `CHARTE comparer`, les textes trop pâles du champ `textes_trop_pales` de `REGARD`, pour les deux pages. En entraînement, le premier titre dit « Exercice, marque fictive ».

Suite : le module 6 fabrique le site avec cette charte, commande `/ottho-site:start`.
