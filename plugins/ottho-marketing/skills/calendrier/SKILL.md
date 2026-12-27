---
name: calendrier
description: "Construit un calendrier de contenu de quatre semaines, par questions : trois canaux au plus, un thème par semaine, 70 % faire connaître, 20 % faire réfléchir, 10 % faire acheter, dates clés, un seul appel à l'action par ligne. Déclencheurs : mon calendrier éditorial, planifier mes posts du mois, plan de contenu, /ottho-marketing:calendrier, $ottho-marketing:calendrier."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)
---

# Le calendrier sur quatre semaines

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `calendrier`. Avec un plan, les thèmes progressent et les dates clés se préparent à temps.

## 1. Les questions

Lis d'abord `positionnement.md`, le panel et, en entraînement, `brief/calendrier-editorial.csv`. Enregistre chaque réponse : `OTTHO noter calendrier en_cours canaux="..."`.

**Question, `Les canaux`** : « Où sont les clients à toucher en premier ? »
- Instagram et LinkedIn (recommandé) : le grand public d'un côté, les professionnels de l'autre
- Instagram et Facebook : grand public et clientèle locale
- LinkedIn et email : clientèle professionnelle
- Un seul réseau : mieux vaut un canal tenu que trois abandonnés

En vrai projet, mets en premier le choix que le panel justifie, et dis pourquoi. Trois canaux au plus.

**Question, `Le rythme`** : « Combien de posts par semaine peux-tu relire sans t'épuiser ? »
- Trois (recommandé) : un rythme visible et tenable
- Un ou deux : le minimum pour exister
- Cinq : une vraie charge de relecture

**Question, `Le but`** : « À quoi sert ce mois ? »
- Faire connaître (recommandé) : on donne, sans vendre
- Installer la confiance : preuves, coulisses, méthode
- Lancer une offre : le mois tourne autour d'une date

Puis une question ouverte, en vrai projet : « Des dates à ne pas rater dans les trois mois ? » Vérifie toute date officielle avant de l'écrire, sinon « à confirmer ».

Option en vrai projet, avec Treg branché : regarder les sujets qui montent ou les derniers posts de deux concurrents. Annonce le prix, attends l'accord.

## 2. Le plan

Au moins **70 % faire connaître**, **20 % faire réfléchir**, **10 % faire acheter**. Un thème par semaine, qui progresse. Des séries qu'on attend, plutôt que de la variété.

| Semaine | Jour | Canal | Thème | Accroche | Type | Client visé | Appel à l'action |
|---|---|---|---|---|---|---|---|
| 1 | Mardi | Instagram | Les bulles | « Qui a mis le bruit dans la canette ? » | Faire connaître | <prénom> | Lire l'article |

- **Un seul** appel à l'action par ligne.
- En vrai projet, laisse `[ton exemple réel]` là où il faut un vécu.
- En entraînement, aucune vente en ligne ni prix : l'action finale est la demande de revendeur ou la découverte des parfums.

## 3. Les quatre pièges

Trop de variété, pas assez de fréquence, une ligne sans appel à l'action, une date clé oubliée. Vérifie-les un par un et dis ce que tu as corrigé.

## 4. Enregistrer

Montre le plan, laisse l'élève déplacer et remplacer, propose de passer deux accroches au panel. Puis écris `calendrier.md` : période, canaux, rythme, répartition, tableau. `OTTHO noter calendrier fait`, fiche de sortie. Suite : `blog`, puis `buffer` et `treg`.
