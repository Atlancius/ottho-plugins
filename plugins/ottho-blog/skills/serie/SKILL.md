---
name: serie
description: "Écrit jusqu'à trois articles du cocon à la suite, avec un contrôle et une relecture entre chacun, et refuse d'en commencer un quatrième tant que trois brouillons attendent. Déclencheurs : écris plusieurs articles, prépare une série d'articles, avance mon blog de trois articles, /ottho-blog:serie, $ottho-blog:serie."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *)
---

# Une série : trois articles au plus

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `serie`. Un premier article est passé par `article` : sinon, commence par lui.

## 1. Pourquoi trois

Tu ne relis pas sérieusement dix textes d'affilée, et un blog rempli sans relecture dessert son auteur : Google vise les pages produites en nombre sans valeur pour le lecteur. Dis-le en une phrase.

`BLOG etat` : la ligne `serie` dit combien d'articles sont possibles. Trois brouillons attendent déjà : propose de relire le plus ancien, et n'écris rien.

## 2. Le lot

**Question, `Combien`** : « Combien d'articles dans cette série ? »
- Deux (recommandé) : une bonne heure, relecture comprise
- Trois : le maximum
- Un seul : on passe par la commande article

Propose les suivants du cocon, dans la même rubrique de préférence : ils se relient entre eux. Montre titre, requête, et ce qui manque dans `blog/faits.json` pour chacun. Demande l'accord sur la liste. `OTTHO noter serie en_cours articles="a|b"`.

## 3. Les faits, pour tout le lot

Complète `blog/faits.json` en une fois, comme à la section 2 de cette page : `OTTHO page skills/article/SKILL.md`. Les titres et les premières phrases des articles doivent être différents : le contrôle voit les titres, pas les phrases.

## 4. Un article, puis stop

Pour chacun, dans l'ordre :

1. Sections 3 et 4 de la page `skills/article/SKILL.md` : plan court, écriture, `BLOG controler`, `BLOG marquer <slug> draft`.
2. Affiche l'article en entier.

**Question, `Et celui-ci`** : « Tu l'as lu. Que fait-on ? »
- Il me va, page et suivant (recommandé) : la page s'écrit, on passe au prochain
- Je corrige d'abord : dis quoi
- On arrête la série : le reste attendra

3. Page ou brouillon Ghost, comme à la section 7 de `article`. **Jamais l'article suivant avant la réponse.** `OTTHO noter serie en_cours fini="a"`.

## 5. Relier

Les articles du lot existent maintenant : ajoute dans chacun un lien vers les autres, là où il aide le lecteur. Lien `autre-article.md`, relance `BLOG page` sur les articles changés.

## 6. Clôture

Un tableau : article, état, page, faits ajoutés. `OTTHO noter serie fait`, fiche de sortie. Carnet : ce qui s'est répété d'un article à l'autre et qu'il faudra varier. Suite : `seo-audit`.
