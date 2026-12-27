---
name: start
description: "Lance ou reprend le blog, une question à la fois : entraînement sur Natura Fizz ou vrai projet, voie fichiers à 0 € ou voie Ghost, puis cocon, article, série, audit et routine. Retient où l'élève s'est arrêté. Déclencheurs : lance mon blog, on continue mon blog, par où je commence, change la voie de mon blog, /ottho-blog:start, $ottho-blog:start."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *)
---

# Mon blog : démarrer ou reprendre

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `depart`. Objectif : un cocon de sujets, un article aux faits vérifiés en page sur ton site, une routine écrite. Rien ne part tout seul.

## 1. Le mode, la reprise, le diagnostic

Suis les sections 2, 3 et 4 de `assistant.md`, dans cet ordre. Une question, puis tu attends. Pour la question « Outils » du diagnostic, propose : Un site en fichiers, Ghost, Treg, Aucun.

## 2. La voie

**En entraînement, ne pose pas la question** : c'est la voie fichiers. Dis-le en une ligne : « Ton article sera un fichier, puis une page du site Natura Fizz, sur ton ordinateur. Rien ne part en ligne. » Lance `BLOG regler`, puis `BLOG etat`.

**En vrai projet**, une question à la fois :

1. `blog.json` existe déjà, écrit par le plugin Marketing : relis-le, dis ce que tu as trouvé, saute la question 2.

2. **Question, `Ton blog`** : « Où vivra ton blog ? »
- Dans mon site, en fichiers (recommandé) : 0 €, chaque article devient une page HTML du dossier de ton site
- Dans Ghost : un vrai blog avec éditeur et newsletter, à partir de quelques dollars par mois
- Ailleurs : WordPress, Notion ou un site fait avec un cadre comme Next, l'article reste un fichier à coller

3. Question ouverte, si `activite.phrase` est vide : « Tu proposes quoi, à qui, en une phrase ? » Note `activite.phrase`.
4. Question ouverte, si le site existe : « Quelle est l'adresse de ton site ? » Note `projet.url` avec `OTTHO profil projet.url=...`.

| Réponse | À faire |
|---|---|
| Dans mon site | `OTTHO profil outils.blog=fichiers`. Le site n'est pas dans `site/` : demande le dossier, écris-le dans `blog.json`, champ `site`. Puis `BLOG regler` |
| Dans Ghost | `OTTHO profil outils.blog=ghost`, `BLOG regler`, puis lis la page `skills/ghost/SKILL.md` après le premier article |
| Ailleurs | `OTTHO profil outils.blog=fichiers`, `BLOG regler`. Dis que `BLOG page` fera une page simple, et que le Markdown de `blog/articles/` se colle ailleurs |

`OTTHO noter depart fait voie="..."`.

## 3. Le parcours

| # | Étape | Commande | Ce que tu obtiens | Durée |
|---|---|---|---|---|
| 1 | Cocon | `cocon` | les sujets reliés, contrôlés, dans un fichier | 25 min |
| 2 | Article | `article` | un article aux faits vérifiés, puis sa page | 40 min |
| 3 | Série | `serie` | facultatif : trois articles au plus, relus un par un | 45 min |
| 4 | Audit | `seo-audit` | les défauts des pages, classés, puis corrigés | 15 min |
| 5 | Ghost | `ghost` | facultatif : la connexion et un premier brouillon | 30 min |
| 6 | Routine | `routine` | le prompt qui prépare un brouillon par semaine | 15 min |

À un débutant, explique le cocon en une phrase : un grand sujet, trois à cinq rubriques, et des articles qui se renvoient les uns aux autres.

Affiche l'avancement et propose la première étape à faire. Selon le temps annoncé, dis où s'arrêter aujourd'hui.

Pour lancer une étape : lis la page `skills/<commande>/SKILL.md` et suis-la. `routine` se lance seulement à la main : donne la commande à l'élève. À la fin d'une étape :

> « On enchaîne avec <suivante> (<durée>), ou on s'arrête là ? Tu reprendras avec /ottho-blog:start. »

Une étape déjà faite autrement : `OTTHO noter <etape> saute`.

## 4. Raccourcis

- « Où j'en suis ? » : le tableau avec l'état de chaque étape, puis les articles à relire de `BLOG etat`.
- « Change la voie » : repose la question 2, puis `OTTHO profil outils.blog=... --accord`. Les articles restent dans `blog/articles/`, rien n'est perdu.
- « Ça ne marche pas » : lis la page `skills/corrige/SKILL.md`.
- Une commande lancée directement marche sans `start` : elle pose elle-même la question du mode.

## 5. Le rendu du module

Quand cocon, article, audit et routine sont faits, propose d'écrire `rendu-module-7.md` : la mère et les filles, l'idée choisie, la modification du plan, le format retenu et pourquoi, le fait vérifié avec sa source, le premier paragraphe, ce que le contrôle a trouvé dans le piège et ce qu'il ne peut pas voir, le prompt de la routine. En entraînement, le premier titre dit « Exercice, marque fictive ».
