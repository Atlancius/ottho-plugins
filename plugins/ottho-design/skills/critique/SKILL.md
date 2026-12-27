---
name: critique
description: "Critique une page en deux temps : un script liste les couleurs, polices et contrastes hors de DESIGN.md, puis un regard sur les captures en grand et en téléphone. Finit par trois corrections, pas dix. Déclencheurs : critique ma page, qu'est-ce qui cloche, donne-moi un avis, audit visuel, est-ce que c'est beau, /ottho-design:critique, $ottho-design:critique."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *)
---

# Critique : mesurer, puis regarder

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `critique`. « C'est joli » ne se corrige pas. Un écart mesuré, si.

## 1. La page et la charte

**En entraînement**, c'est `design/parfum-apres.html`, sans demander. Elle manque : propose `page`. **En vrai projet**, prends la dernière page faite, ou demande laquelle : un fichier du dossier ou une adresse.

`DESIGN.md` manque :

**Question, `La charte`** : « Il n'y a pas de charte. On compare à quoi ? »
- On la relève sur la page (recommandé) : on note ce qu'elle utilise, tu dis ce qui est voulu
- On l'écrit d'abord : 20 minutes, puis la critique devient vraiment utile
- Sans charte : seulement les six principes, sans mesure des écarts

Relever : `CHARTE relever <fichier ou adresse>`, fais confirmer, puis la page `skills/charte/SKILL.md`.

Note la page : `OTTHO noter critique en_cours page="..."`.

## 2. Le script d'abord

```bash
node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" comparer design/parfum-apres.html
node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" design/parfum-apres.html
```

Une adresse en ligne : seulement `REGARD <adresse>`. Une deuxième page à comparer : les deux mêmes commandes sur elle aussi. Rapporte les écarts en clair : la valeur, la ligne, ce que la charte prévoit à la place. N'en cache aucun, même petit.

**Textes trop pâles : un seul chiffre par page**, `textes_trop_pales`, donné par `REGARD`. `CHARTE` lit seulement le code : son `conforme` ne couvre pas l'écran, et sa liste aide à trouver la ligne à corriger, pas à compter. `REGARD` répond « non mesuré » ou un refus : dis que la mesure à l'écran n'a pas été faite, et pourquoi. N'écris pas zéro. Un texte posé sur une image ou un dégradé n'est pas mesuré : juge-le sur la capture.

## 3. Le regard ensuite

Lis la page `references/principes.md`. Ouvre **toutes** les captures, en 1440 et en 390 px. Un tableau de six lignes : le principe, tenu, à revoir ou bloquant, et ce que tu vois précisément. Puis la liste des signes « fabriqué à la chaîne » présents, ou « aucun ».

Demande aussi l'avis de l'élève **avant** de donner le tien : « Regarde deux secondes, ferme les yeux. Qu'est-ce qui te reste ? » Compare avec ce qu'il a voulu montrer en premier au wireframe (`reponses.wireframe.premier`), à défaut avec la charte. Écart : c'est le premier défaut. Pas d'écart : la hiérarchie tient, dis-le.

Sois honnête : une page faite par toi mérite la même sévérité. Rien à dire sur un principe : écris « tenu », sans inventer un défaut.

## 4. Trois corrections

Choisis trois corrections selon la fin de `references/principes.md`. Pour chacune : le défaut, la raison, le changement exact.

**Corriger n'est pas vider.** Le produit reste au moins aussi grand qu'avant. Une image mal posée se recadre, se change ou s'agrandit. Tu proposes de la retirer seulement si elle ne montre rien, et tu le dis avant la question.

**Question, `À corriger`** : « Je corrige lesquelles ? »
- Les trois (recommandé) : on refait les mesures juste après
- La première seulement : la plus grave, le reste est noté
- Aucune : tu gardes la liste, rien ne change

Applique, relance les deux commandes, montre avant et après, avec les mêmes trois mesures : couleurs hors charte, polices hors charte, textes trop pâles. Un défaut bloquant reste : dis-le, ne marque pas l'étape faite.

## 5. Enregistrer

Écris `design/critique.md` : la date, les mesures avant et après, le tableau des six principes, les corrections faites, celles laissées. En entraînement, première ligne : « Exercice, marque fictive ».

`OTTHO noter critique fait`, puis la fiche de sortie. Suite : le rendu du module, page `skills/start/SKILL.md`, partie 5. Ensuite `/ottho-site:start` pour faire le site.
