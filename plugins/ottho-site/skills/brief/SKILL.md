---
name: brief
description: "Écrit brief-site.md en quelques questions : à quoi sert le site, l'action attendue, les pages, les preuves, les textes clés. Une page que tout le reste suit. Déclencheurs : le brief de mon site, quelles pages pour mon site, arborescence, plan du site, cadrer mon site, /ottho-site:brief, $ottho-site:brief."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)
---

# Brief : décider avant de construire

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `brief`. Un site flou vient d'un brief flou. Quinze minutes ici en évitent trois heures ensuite.

`brief-site.md` existe : montre-le en cinq lignes et demande ce qui a changé. Ne le réécris pas entier.

## 1. Les questions

Enregistre chaque réponse : `OTTHO noter brief en_cours taille="..." action="..."`.

**En entraînement**, tout est dans `brief/brief-marque.md`. Lis-le, avec `brief/parfums.json` et `brief/points-de-vente.csv`. Lis aussi `brief/note-agence.md` : **elle contredit le brief sur un point**. Trouve lequel, montre les deux lignes et demande :

**Question, `Qui croire`** : « Le brief et la note de l'agence ne disent pas la même chose. On suit lequel ? »
- Le brief de marque (recommandé) : c'est le document validé, la note est plus ancienne ou moins sûre
- La note de l'agence : on corrige le brief, et tout ce qui en dépend

C'est la leçon de l'étape : deux documents qui se contredisent, on le dit, on ne choisit pas en silence. Puis :

**Question, `La taille`** : « On fait quel site aujourd'hui ? »
- La version courte (recommandé) : une seule page de parfum, 8 pages, tient dans la séance
- La version complète : les dix parfums, 17 pages, compte une heure de plus

**Question, `L'accueil`** : « Que doit faire quelqu'un qui arrive sur l'accueil ? »
- Trouver une adresse (recommandé) : la marque ne vend rien en ligne, elle envoie en boutique
- Découvrir les parfums : il se promène, puis cherche une adresse
- Devenir revendeur : l'accueil parle aux cafés, moins aux buveurs

Cette question règle le bouton principal de l'accueil, lu surtout par des buveurs. Le site garde un second but, celui qu'on mesure : la demande de revendeur, sur la page `espace-revendeur.html`, avec un rappel sur l'accueil. Écris les deux dans `brief-site.md`.

**En vrai projet**, une question ouverte par message, en sautant ce que le profil contient déjà (`activite.phrase`, `activite.cible`, `activite.offre`, `activite.objectif`) :

1. « Tu fais quoi, pour qui ? »
2. « Quelle est la seule chose que tu veux qu'un visiteur fasse ? » Une seule. « Qu'il découvre mon univers » n'est pas une action : creuse.
3. « Qu'est-ce qui le ferait hésiter ? » Chaque réponse devient un passage du site.
4. « Qu'est-ce que tu peux prouver ? » Photos, clients d'accord pour être nommés, chiffres vérifiables. « Rien encore » est une bonne réponse : on n'inventera rien.
5. « Donne-moi un site que tu aimes et un que tu détestes, et pourquoi. »

Puis propose les pages selon le tableau de `references/pages.md`, et :

**Question, `Les pages`** : « On part avec ces pages ? »
- Oui, celles-là (recommandé) : on en ajoutera quand un visiteur en réclamera une
- Une de moins : dis laquelle, un site court se finit
- Une de plus : dis la question du visiteur à laquelle elle répond

## 2. Écrire

`brief-site.md`, une page, à la racine du dossier (pas dans `site/`) :

- **À quoi sert le site**, en une phrase, et l'action attendue.
- **Les pages** : un tableau avec le fichier, la question du visiteur, le titre exact, l'action.
- **Les textes clés** : la première phrase de l'accueil, trois arguments, le texte du bouton. Suis la partie « Un texte qui parle du lecteur » de `references/pages.md`.
- **Les preuves** : ce qui existe, ce qui est `[à fournir]`.
- **Interdits** : ce que la marque ne dit jamais.
- En entraînement, première ligne : « Marque fictive, exercice de formation », puis la contradiction trouvée et la décision.

Fais lire à l'élève la première phrase de l'accueil, à voix haute. Elle sonne faux : réécris-la maintenant, pas dans le code.

## 3. Enregistrer

`OTTHO profil documents.brief=brief-site.md` (en entraînement, laisse `brief/brief-marque.md` : `OTTHO noter brief en_cours fichier="brief-site.md"`), `OTTHO noter brief fait`, puis la fiche de sortie. Suite : `build`.
