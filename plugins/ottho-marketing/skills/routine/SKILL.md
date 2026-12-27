---
name: routine
description: "Prépare la diffusion de chaque semaine : un prompt autonome prend le dernier article pas encore diffusé, écrit les posts dans la bonne voix et les laisse en brouillon, avec un journal contre les doublons. Tâche planifiée locale de Claude Desktop en vrai projet, un seul passage à la main en entraînement. À lancer soi-même : /ottho-marketing:routine, $ottho-marketing:routine."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)
disable-model-invocation: true
---

# La diffusion de chaque semaine, en brouillon

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `routine`. `diffuser` te fait valider chaque texte. Une routine tourne sans toi : le brouillon remplace ta validation.

Lis la page `references/taches-planifiees.md`.

## 1. Avant d'automatiser

`diffuser` a réussi au moins une fois : sinon, commence par lui. On n'automatise pas ce qu'on n'a jamais vu marcher.

| `outils.publication` | Ce que la routine produit |
|---|---|
| `les_deux`, `buffer` | des brouillons datés dans Buffer |
| `treg` | des fichiers dans `.marketing/brouillons/`. **La routine ne publie jamais** : tu passes ensuite par `diffuser`, un oui par post |
| vide, voie « Aucun des deux » | des fichiers dans `.marketing/brouillons/`, aucun compte. Tu copies le texte depuis `posts.md` et tu publies à la main |
| entraînement | des fichiers, dans tous les cas |

Une image générée et payante chaque semaine : annonce le coût mensuel et demande l'accord. ChatGPT à la main ne marche pas sans toi : propose l'image de l'article.

## 2. Le moment

**Question, `Le moment`** : « Quand la routine doit-elle tourner ? »
- Mardi à 8 h (recommandé) : le lendemain d'un article du lundi
- Le jour de l'article, à 14 h : pour un article du matin
- Vendredi à 9 h : pour préparer la semaine suivante

Annonce le fuseau. En entraînement, pose la question quand même : elle fait partie du prompt.

## 3. Le prompt

Écris `.marketing/taches/diffusion.md` avec les vraies valeurs :

```text
Tu tournes en tâche planifiée. Ne pose aucune question.
Une information manque ou une étape échoue : arrête-toi et note-le
dans .marketing/diffusion.md.

OBJECTIF
Décliner en posts le dernier article de <blog>, en BROUILLON.

ÉTAPES
1. Lis .marketing/diffusion.md : les articles déjà diffusés.
   Relève aussi les dates déjà prises, là et dans chaque posts.md
   de .marketing/brouillons/.
2. Prends l'article publié le plus récent qui n'y figure pas.
   Aucun : arrête-toi et note-le.
3. Lis le skill <voix> et respecte-le.
4. Écris <n> posts, un angle chacun : le problème, le contre-pied,
   l'histoire, la liste, la coulisse. Un seul appel à l'action.
   L'adresse de l'article va dans chaque post, sauf sur Instagram :
   écris « lien dans le profil », jamais l'adresse dans la légende.
   Aucun chiffre ni témoignage inventé. Aucun tiret cadratin.
   Aucun souvenir, client ni anecdote en « je » ou en « nous » absent de
   l'article. L'article n'en donne pas : prends un autre angle.
   Dates : les <n> prochains jours ouvrés encore libres, 9 h (<fuseau>).
5. Images : <image de l'article, ou outil choisi>, avec un texte alternatif.
6. <Destination, voir ci-dessous>
7. Ajoute une ligne dans .marketing/diffusion.md : date, titre, adresse,
   posts préparés (réseau, date, identifiant ou fichier), erreurs.

INTERDIT
Publier, mettre en file, envoyer, supprimer, dépenser.
```

Étape 6, voie Buffer :

```text
6. Organisation Buffer <nom> (<identifiant>), canaux <liste>.
   Liste les posts programmés et les brouillons : leurs dates sont prises.
   Crée chaque post EN BROUILLON : saveToDraft true, mode customScheduled,
   schedulingType automatic, dueAt aux dates libres de l'étape 4.
   Relis chaque réponse : le post est bien en brouillon.
```

Étape 6, voie Treg, voie « Aucun des deux » ou entraînement :

```text
6. Écris les posts dans .marketing/brouillons/<date>-<sujet>/posts.md.
   N'appelle ni Treg ni Buffer.
```

Vérifie avec l'élève : la source est-elle « le dernier article pas encore diffusé » ? Le mot BROUILLON y est-il ? Le journal est-il lu **et** écrit ? Le post Instagram renvoie-t-il au profil, sans adresse ?

## 4. L'essai

Crée `.marketing/diffusion.md` avec les articles déjà diffusés. En entraînement, il part vide : les simulations de `diffuser` ne comptent pas comme des diffusions, mais leurs dates restent prises. Joue le prompt une fois, tel quel. Ouvre le résultat. Puis joue-le une **seconde** fois : il doit s'arrêter, l'article est déjà au journal. C'est la preuve contre les doublons.

**En entraînement**, montre « Tâche prévue, non créée » : nom, dossier, jour, heure, mode de permission. Fin.

## 5. Planifier, vrai projet seulement

Résume : prompt, dossier, jour, heure, comptes touchés, coût. Après un oui, suis `references/taches-planifiees.md`, puis « Run now ». Ouvre Buffer, ou `posts.md` dans les autres voies : brouillons, bonnes dates, images. Un post parti en ligne : arrête la tâche, corrige, reteste.

## 6. Clôture

> « Chaque semaine, relis les brouillons, passe-en un au panel si tu doutes, approuve ceux qui tiennent. C'est ton accord qui publie, pas la routine. »

Voie « Aucun des deux » : remplace « approuve » par « copie et publie à la main ».

`OTTHO noter routine fait`, fiche de sortie. Suite : `bilan` dans deux semaines, ou tout de suite en entraînement.
