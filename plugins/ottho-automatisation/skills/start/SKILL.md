---
name: start
description: "Qu'est-ce que j'automatise ? Part d'une tâche que tu refais vraiment, calcule en combien de semaines l'automatiser se rembourse, conseille de la garder à la main ou de la confier à une tâche planifiée, à Airtable ou à Brevo, écrit la fiche automatisations/fiche-NN.md, puis guide l'essai jusqu'à l'arrêt. Exercice sur Natura Fizz ou vrai projet. Déclencheurs : quoi automatiser, cette tâche me prend du temps, automatiser mes relances, vérifier ma fiche, reprendre ma fiche, /ottho-automatisation:start, $ottho-automatisation:start."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/equilibre.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/scripts/equilibre.mjs" *)
---

# Qu'est-ce que j'automatise ?

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Une tâche, une fiche. Tu poses une question, puis tu attends. `CALCUL` désigne le script décrit dans les règles : aucun calcul de tête.

Les cinq étapes forment un seul parcours : d'une étape à l'autre, une phrase suffit, puis la question suivante. La fiche de sortie s'affiche une seule fois, à la clôture, ou quand l'élève veut s'arrêter.

**En entrant dans une étape, avant sa première question** : `OTTHO noter <etape> en_cours`. L'élève peut s'arrêter à cette question. Sans cette ligne, **Reprendre** ne lui serait pas proposé la fois suivante.

**L'élève demande de contrôler sa fiche** (« Relance ton contrôle de la fiche », « vérifie la fiche ») : lance `CALCUL verifier <fiche>`, tout de suite et à chaque demande. Cela vaut aussi pour une réponse libre à un menu, et avec « sans rien modifier » : le script lit, il n'écrit rien. Ni ta relecture ni un résultat précédent ne le remplacent, la fiche a pu changer. Sans nom donné : la fiche notée à l'étape `fiche`, sinon celle du plus grand numéro. Dis d'abord si elle passe ou non, cite chaque ligne de `manque` avec l'adresse en cause, et laisse l'élève corriger lui-même son fichier. Puis repose la question restée ouverte, avec ses options.

## 1. Le mode, la reprise, le diagnostic

Suis les sections 2, 3 et 4 de `assistant.md`. Pour la question « Outils », propose : Airtable, Brevo, Claude Desktop, Gmail.

Toutes les étapes sont `fait` ou `saute` : une fiche est terminée.

**Question, `La suite`** : « Ta dernière fiche est terminée. On fait quoi ? »
- Une nouvelle fiche (recommandé) : une autre tâche, un autre numéro
- Vérifier ce qui tourne : je relis tes fiches et l'état de chaque automatisation
- Rien pour aujourd'hui : je m'arrête là

Nouvelle fiche : remets les cinq étapes à `a_faire`, puis commence.

## 2. La tâche

Étape : `tache`. Commence par `OTTHO noter tache en_cours`.

**En entraînement.** `CALCUL taches donnees/taches-FICTIF.csv`. Montre les six tâches, numérotées, avec leur fréquence et leur durée. Demande dans le chat : « Laquelle te paraît la plus pénible à refaire ? » « Je ne sais pas » : prends la première.

**En vrai projet**, une question à la fois, dans le chat :

1. « Que fais-tu, et pour qui ? », seulement si `activite.phrase` est vide. Note-le dans le profil.
2. « Quelle tâche as-tu refaite ces deux dernières semaines, et dont tu te passerais bien ? » Exemple : « recopier les demandes du site dans mon tableau ». « Je ne sais pas » : fais ouvrir l'agenda ou les emails envoyés de la semaine, et chercher ce qui revient deux fois.
3. « Combien de fois par semaine ? » Une tâche rare se compte par mois ou par an.
4. « Combien de minutes à chaque fois ? » Une estimation suffit.

`OTTHO noter tache en_cours tache="..." fois="..." par="semaine" minutes="..."`, puis `OTTHO noter tache fait`.

## 3. Le calcul et le conseil

Étape : `calcul`. Note chaque réponse.

**Question de fait, `La logique`** : « Tu suis la même logique à chaque fois ? »
- Toujours la même : une règle écrite suffit
- Elle change un peu : Claude prépare, tu relis
- Il faut juger : quelqu'un doit lire, peser et décider

**Il faut juger** : arrête-toi là pour cette tâche et dis-le franchement : une personne la garde. Propose d'en choisir une autre, ou de noter la décision dans une fiche courte.

**Le temps de création.** En entraînement, il est dans le fichier. En vrai projet, propose une estimation et annonce-la comme telle : 60 minutes pour un signal et une action, 120 s'il y a deux outils ou une vue à préparer, 240 si le texte change à chaque fois. L'élève la corrige.

**En entraînement, l'élève calcule d'abord.** Donne la formule, pas le résultat : « minutes de création, divisées par (fois par semaine x minutes gagnées). Tu trouves combien de semaines ? » Puis lance `CALCUL calculer` et corrige en posant la division. « Je ne sais pas » : pose la division avec lui. Montre ensuite `CALCUL taches donnees/taches-FICTIF.csv --resultats` et compare les six en une phrase.

**En vrai projet** : `CALCUL calculer`, puis dis le résultat et l'avis en deux phrases.

**Question de fait, `Le signal`** : « Qu'est-ce qui te dit que c'est le moment de la faire ? »
- Une fiche change : une ligne d'un tableau ou d'un CRM passe dans un nouvel état
- Un contact s'inscrit : une personne a accepté tes emails et doit en recevoir un
- C'est l'heure : le lundi matin, le 5 du mois, tous les jours à 9 h
- C'est dans ma tête : aucun outil ne peut le voir

« Dans ma tête » : la première étape est d'écrire l'information quelque part. Propose un tableau, et reviens à la question.

**Question, `Le public`** : « Qui reçoit le résultat ? »
- Moi seul (recommandé) : une erreur ne gêne personne
- Mon équipe : préviens-la avant l'essai
- Un client ou un prospect : l'automatisation prépare, tu relis, tu envoies

**L'outil.** `OTTHO page references/choisir-outil.md`. En entraînement, demande d'abord à l'élève ce qu'il choisirait, et pourquoi. Puis `CALCUL calculer ... signal=fiche|contact|horaire` donne le conseil. Explique-le en une phrase, avec la raison.

**Question, `L'outil`** : « On part sur ce conseil ? »
- Oui, l'outil conseillé (recommandé) : je prépare la fiche avec lui
- Un autre outil : dis lequel, je te dis ce que ça change
- La garder à la main : la fiche note la décision et la date où refaire le calcul

`OTTHO noter calcul fait logique="..." semaines="..." signal="..." public="..." outil="..."`.

## 4. La fiche

Étape : `fiche`.

1. **Les données d'abord.** En entraînement, fais chercher : « Dans `donnees/prospects-FICTIF.csv`, deux lignes sont la même personne. Tu la trouves ? », puis « À ton avis, combien de fiches ont un devis de plus de 7 jours ? » Ensuite `CALCUL contacts donnees/prospects-FICTIF.csv` et corrige. En vrai projet, contrôle le fichier ou la base de la même façon : doublons, cases vides. L'élève décide quoi garder, jamais toi. **Sa décision s'écrit dans la fiche, partie « Données lues ». Le fichier de `donnees/` reste intact** : la fusion se fera dans la base, au moment de construire. Une autre tâche que les devis : saute cette partie si elle ne lit pas ce fichier.
2. **L'adresse de l'essai**, seulement si un email doit partir. En entraînement, si `personne.email_exercice` est vide : « À quelle adresse, la tienne, envoyer l'essai ? Ce sera la seule. » Note-la dans le profil. Refus ou « je ne sais pas » : écris `[à fournir]` et continue.
3. « Qu'est-ce qui ne doit jamais partir sans ton accord ? » « Je ne sais pas » : tout message vers quelqu'un d'autre que toi, toute suppression.
4. « Qui surveille cette automatisation ? » « Je ne sais pas » : l'élève lui-même.
5. Tâche planifiée en vrai projet : « Ton ordinateur est-il allumé à cette heure-là ? »

`CALCUL prochaine` donne le nom du fichier : une fiche existante n'est jamais remplacée. `OTTHO page references/modele-fiche.md` donne le modèle.

Résume en quatre lignes (déclencheur, action, limite, destinataire), demande l'accord, écris la fiche, puis `CALCUL verifier <fiche>`. `complete` est faux : corrige et relance. Ensuite `OTTHO noter fiche fait fichier="..."`.

**À la main** : la fiche s'arrête à la décision. `OTTHO noter essai saute`, `OTTHO noter arret saute`, puis va à la clôture.

## 5. Construire et essayer

Étape : `essai`. `OTTHO page references/construire.md`, puis suis la partie de l'outil choisi, dans le bon mode.

**Question, `L'essai`** : « On construit et on essaie maintenant ? »
- Oui (recommandé) : environ 25 minutes, avec un seul destinataire
- Plus tard : la fiche garde l'essai prévu, on reprend ici
- Montre-moi seulement : j'écris l'appel exact, sans rien envoyer

« Plus tard » : laisse l'étape `en_cours` et va à la clôture. « Montre-moi seulement », ou outil non branché : écris l'« Appel prévu, non envoyé » dans la partie « Preuve » de la fiche, dis que l'essai n'a pas eu lieu, `OTTHO noter essai saute`.

Un essai réussi se prouve : heure, donnée utilisée, résultat attendu, résultat obtenu. Écris-le dans la partie « Preuve ». Résultat différent : cherche la cause, corrige une seule chose, recommence.

## 6. Éteindre et prouver

Étape : `arret`. **En entraînement, tout finit éteint.** En vrai projet, demande :

**Question, `L'arrêt`** : « L'essai a marché. On la laisse allumée ? »
- L'éteindre pour l'instant (recommandé) : tu la rallumes quand tu as relu la fiche
- La laisser allumée : tu sais où est le bouton d'arrêt et tu contrôles la première semaine

Fais utiliser le bouton d'arrêt par l'élève au moins une fois. Relis ensuite l'état dans l'outil et écris-le dans « Preuve » : l'état, la date, l'heure, et comment tu l'as lu. Rien n'a été créé : écris « Rien à éteindre : aucune automatisation créée ».

`CALCUL verifier <fiche>`, puis `OTTHO noter arret fait`.

## 7. Clôture

Rouvre la fiche et relis-la. Affiche la fiche de sortie, avec ce qui est allumé et ce qui est éteint. Puis demande trois lignes pour `reemploi.md`, section « Module 8 : Claude + Automatisation » : une méthode, un réglage, un piège. L'élève les dit, tu les écris, sans aucun nom ni chiffre de l'exercice. Explique ce qu'est chaque ligne sans donner d'exemple tiré de la séance : la réponse doit venir de lui. « Je ne sais pas » : propose une ligne, il la garde ou la change.

En entraînement, arrête-toi là : aucune question sur le vrai projet de l'élève. En vrai projet, termine par : « Quelle autre tâche passerais-tu au calcul ensuite ? » Sa réponse n'a pas à être écrite.
