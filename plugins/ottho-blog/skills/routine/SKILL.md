---
name: routine
description: "Prépare un article par semaine, en brouillon : un prompt autonome prend le prochain sujet du cocon, écrit avec les faits vérifiés, passe le contrôle et s'arrête avant toute page. Tâche planifiée locale de Claude Desktop en vrai projet, écrite et essayée à la main en entraînement. À lancer soi-même : /ottho-blog:routine, $ottho-blog:routine."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *)
disable-model-invocation: true
---

# Un article par semaine, en brouillon

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `routine`. Lis la page : `OTTHO page references/taches-planifiees.md`.

## 1. Avant d'automatiser

Un article est déjà passé par `article`, du sujet à la page. Sinon, commence par lui : on n'automatise pas ce qu'on n'a jamais vu marcher.

Annonce la règle : **la routine écrit, tu relis, tu décides.** Un brouillon attend encore ? Elle n'en écrit pas un autre.

## 2. Le moment

**Question, `Le moment`** : « Quand la routine doit-elle écrire ? »
- Lundi à 8 h (recommandé) : tu relis le lundi, l'article sort dans la semaine
- Jeudi à 9 h : tu relis avant le week-end
- Tous les quinze jours, le lundi : si relire chaque semaine est trop

« Tous les quinze jours » : garde une tâche chaque lundi. Elle s'arrête d'elle-même si le journal montre un article écrit il y a moins de treize jours.

En entraînement, pose la question quand même : elle fait partie du prompt. `OTTHO noter routine en_cours moment="..."`

## 3. Le prompt

Écris `blog/routine/article.md` avec les vraies valeurs :

```text
Tu tournes en tâche planifiée. Ne pose aucune question.
Une information manque ou une étape échoue : arrête-toi et note-le
dans blog/routine/journal.md.

OBJECTIF
Écrire un article du blog <nom>, en BROUILLON.

ÉTAPES
1. Lis blog/routine/journal.md. Un article écrit il y a moins de
   <6 ou 13> jours : arrête-toi, note « trop tôt ».
2. Lis blog/cocon.json. Un article au statut draft attend une
   relecture : arrête-toi, note-le.
3. Utilise le skill ottho-blog:article, section « Quand personne
   n'est là ». Il choisit le prochain article du cocon, écrit
   blog/articles/<slug>.md, le contrôle et le marque draft.
4. Ajoute une ligne dans blog/routine/journal.md : date, article,
   contrôle (accepté ou refus restants), faits ajoutés avec leur
   adresse, ce que le lecteur doit vérifier en premier.

INTERDIT
Fabriquer la page, appeler Ghost, publier, envoyer, dépenser,
supprimer, inventer un fait.
```

Vérifie avec l'élève : le mot BROUILLON y est-il ? Le journal est-il lu **et** écrit ? Que se passe-t-il s'il part en vacances ?

## 4. L'essai

Crée `blog/routine/journal.md` avec une ligne de titre. Joue le prompt une fois, tel quel, dans cette session. Ouvre l'article et le journal. Puis joue-le une **seconde** fois : il doit s'arrêter, parce que c'est trop tôt et qu'un brouillon attend. C'est la preuve qu'elle ne s'emballe pas.

**En entraînement**, montre ensuite « Tâche prévue, non créée » : nom, dossier, jour, heure, mode de permission. Ne crée aucune tâche. Passe à la clôture.

## 5. Planifier, vrai projet seulement

L'essai compte dans le journal : retire sa ligne ou attends la semaine suivante. Résume : prompt, dossier, jour, heure, coût (celui de ton abonnement). Après un oui, suis `references/taches-planifiees.md`, puis « Run now ».

## 6. Clôture

> « Chaque semaine : ouvre le brouillon, lis-le, corrige, puis "fais la page de cet article". Trois semaines sans relire ? Mets la tâche en pause. »

`OTTHO noter routine fait`, fiche de sortie. Carnet `reemploi.md` : la règle « un brouillon à la fois ». Suite : `/ottho-blog:start`, qui dit ce qu'il reste.
