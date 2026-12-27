---
name: start
description: "Mon bilan du mois : lit les chiffres du site, de Google, des posts, de la newsletter et des demandes reçues, les compare au mois d'avant, signale les écarts entre les sources et demande d'où ils viennent. Écrit analytics/bilan-AAAA-MM.md avec trois chiffres prouvés, une décision et une conclusion refusée. Chiffres fictifs en entraînement ; Google Analytics, Search Console, Treg, Buffer ou export de fichiers en vrai projet. Déclencheurs : mon bilan du mois, mes chiffres, ce chiffre est bizarre, où sont mes statistiques, /ottho-analytics:start, $ottho-analytics:start."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/bilan.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/scripts/bilan.mjs" *)
---

# Mon bilan du mois

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Lecture seule : rien n'est modifié dans un compte. `BILAN` désigne le script décrit dans les règles : aucun total de tête. Tu poses une question, puis tu attends.

Les cinq étapes forment un seul parcours : d'une étape à l'autre, une phrase suffit, puis la question suivante. La fiche de sortie s'affiche une seule fois, à la clôture, ou quand l'élève veut s'arrêter.

**En entrant dans une étape, avant sa première question** : `OTTHO noter <etape> en_cours`. L'élève peut s'arrêter à cette question. Sans cette ligne, **Reprendre** ne lui serait pas proposé la fois suivante.

**L'élève demande de vérifier un bilan existant**, même quand tout est `fait`, même avec « ne corrige rien » : lance `BILAN verifier <bilan> <dossier> mois=...`, le mois vient du nom du fichier. Compare aussi chaque phrase du bilan aux fichiers et au journal. Réponds par une liste d'écarts : la ligne, ce qu'elle dit, ce que dit le fichier. Aucun écart : dis-le. Aucun menu, aucune écriture, aucune étape notée. L'élève corrige lui-même. Une question était ouverte dans cette conversation : repose-la à la fin.

## 1. Le mode, la reprise, le diagnostic

Suis les sections 2, 3 et 4 de `assistant.md`. Pour la question « Outils », propose : Google Analytics, Search Console, Buffer, Treg.

Toutes les étapes sont `fait` : un bilan est terminé.

**Question, `La suite`** : « Ton dernier bilan est écrit. On fait quoi ? »
- Un nouveau mois (recommandé) : je relis d'abord ta dernière décision
- Relire le dernier : je te redis les trois chiffres et la décision
- Rien pour aujourd'hui : je m'arrête là

Nouveau mois : remets les cinq étapes à `a_faire`, puis commence.

## 2. Où sont tes chiffres

Étape : `voie`.

**En entraînement**, aucune question. Dis : « Les chiffres sont fournis, tous inventés. Aucun de tes comptes n'est lu. » `BILAN controler donnees/analytics`, puis présente les fichiers dans un tableau court : ce qu'il contient, première date, dernière date. Donne les dates telles quelles, sans commentaire : c'est à l'élève de remarquer ce qui manque. `OTTHO noter voie fait voie="fichiers fournis" mois="2026-10"`.

**En vrai projet**, une question à la fois.

Un bilan existe dans `analytics/` ou dans `.marketing/bilans/` : lis le dernier et cite sa décision. « L'as-tu appliquée ? Qu'est-ce que ça a donné ? »
L'objectif, si `activite.objectif` est vide :

**Question, `L'objectif`** : « Qu'est-ce qui compterait le plus pour toi ce mois-ci ? »
- Recevoir des demandes (recommandé) : on part des messages et des devis reçus
- Faire venir du monde : on part des visites
- Être trouvé sur Google : on part des recherches
- Être lu : on part de la newsletter et des articles

`OTTHO page references/ou-sont-tes-chiffres.md`, puis cette question, à choix multiple :

**Question, `Tes chiffres`** : « Où sont tes chiffres ? »
- Export de fichiers (recommandé) : tu télécharges des CSV, rien à installer, 0 €
- Google, par MCP : Claude lit Google Analytics et Search Console, installation plus longue
- Treg : tes comptes Google et tes réseaux reliés dans un seul service
- Buffer : tes posts seulement, sur 30 jours en gratuit

Montre ce que la voie choisie voit et ne voit pas, sans pousser. « Je ne sais pas » : l'export. `outils.statistiques` est vide : `OTTHO profil outils.statistiques=export` (ou `google`, `treg`, `buffer`), la voie principale. Déjà rempli par un autre plugin : n'y touche pas.

Ensuite, dans le chat : « Où arrivent tes demandes, et les notes-tu quelque part ? » Exemple : « dans ma boîte mail ». Rien n'est noté : propose de compter les emails du mois et d'écrire une ligne par demande, avec la date et la source. Sans ce fichier, le nombre de vraies demandes est « non disponible ».
**Question de fait, `Le bandeau`** : « Ton site attend-il l'accord du visiteur avant de mesurer ? »
- Oui : les refus manquent dans Google Analytics, c'est normal
- Non : à corriger avec la personne qui gère ton site, je ne touche à rien
- Je ne sais pas : on le vérifie ensemble dans une fenêtre privée

La vérification : ouvrir le site en navigation privée, refuser, puis regarder si la visite apparaît dans le rapport en temps réel. Elle ne doit pas y être.

Enfin : « Quel mois ? » Par défaut, le dernier mois complet.

Range les fichiers dans `analytics/donnees/`, puis `BILAN controler analytics/donnees`. Ce qui manque se dit « non disponible », jamais zéro. `OTTHO noter voie fait voie="..." mois="..."`.

## 3. Les chiffres du mois

Étape : `chiffres`. `<dossier>` vaut `donnees/analytics` en entraînement, `analytics/donnees` en vrai projet.

1. **Avant de montrer quoi que ce soit** : « Si tu ne gardais que trois chiffres pour savoir si le mois est bon, lesquels ? » « Je ne sais pas » : les demandes reçues, les visites, les clics depuis Google.
2. `BILAN mois <dossier> mois=...`. Affiche un seul tableau : les trois chiffres choisis et, s'ils n'y sont pas, les deux comptes de demandes, les visites et les clics Google. Colonnes : le mois, le mois d'avant, l'écart, le fichier. Suis le champ `lecture` : un petit nombre se dit en nombres. `jusqu_au` signale une source incomplète : compare par jour.
3. « Ta première impression, en une phrase ? » Note-la telle quelle. Ne la corrige pas encore.

**Les visites, si le bandeau a changé.** Lis tout de suite, pour toi, le journal (`journal-FICTIF.md` en entraînement) ou les notes du projet. S'ils disent que le bandeau de consentement a changé pendant l'un des deux mois, les deux totaux de visites ne se comparent pas. À cette étape, n'en dis rien et ne commente pas leur écart. Ensuite, et à toutes les étapes :

- L'élève conclut sur les visites, en hausse ou en baisse : ne confirme pas, n'explique pas. Demande « Les deux mois sont-ils mesurés de la même façon ? Où peux-tu le vérifier ? », puis attends. Il ne trouve pas : un indice à la fois, le journal d'abord. L'explication vient en dernier, avec sa preuve.
- Personne n'a compté les refus : la part du bandeau est « probable », jamais prouvée.
- Dans le bilan, écris « non comparable » à côté des visites, avec la date du changement.

`OTTHO noter chiffres fait trois="..." impression="..."`.

## 4. D'où vient ce chiffre

Étape : `doutes`. Relis le journal (`journal-FICTIF.md` en entraînement) ou les notes du projet. `BILAN ecarts <dossier> mois=...`.

**Garde la liste pour toi.** Demande : « Un chiffre te paraît bizarre ? Lequel ? » Rattache la réponse à un écart. Rien ne lui vient : lis-lui un seul constat, celui de `demandes`.

Traite **trois écarts au plus**, un par un. L'écart `demandes` en fait toujours partie s'il existe. Pour chacun :

1. **« D'où vient ce chiffre ? »** : pose la question de l'écart, demande dans quel fichier est la preuve, puis attends.
2. L'élève cherche, se trompe ou ne sait pas : un indice à la fois.
   - Premier indice : `BILAN creuser <dossier> ecart=... niveau=1 mois=...`. Montre les données, repose la question.
   - Deuxième indice : la même commande avec `niveau=2`, et le passage du journal à relire. Repose la question.
   - Ensuite seulement, donne l'explication, avec sa preuve : le fichier, la date, le nombre.
3. L'élève trouve : confirme en citant la preuve.

Puis, à chaque fois :

**Question de fait, `Je garde`** : « Que gardes-tu ? »
- Ce chiffre : la preuve tient
- Un chiffre corrigé : dis lequel, et ce que tu retires
- Aucune conclusion : la preuve ne suffit pas

**Les demandes retenues sont celles du suivi** (`demandes-crm`), pas celles de Google Analytics. L'élève garde l'autre nombre : demande-lui quelles personnes ont écrit ces jours-là, puis montre la différence. Ne l'écris pas dans le bilan.

N'annonce jamais les écarts non traités comme des erreurs de l'élève. En fin d'étape, dis combien il en reste, sans les expliquer, et propose d'en regarder un de plus.

Note chaque réponse : `OTTHO noter doutes en_cours demandes="..."`, puis `OTTHO noter doutes fait`.

## 5. Décider, et refuser de conclure

Étape : `decision`.

1. Relis à l'élève sa première impression. « Tu la gardes ? » Les visites sont dans ses trois chiffres, le bandeau a changé et vous n'en avez pas parlé : pose d'abord la question de l'étape `chiffres`.
2. `BILAN recherches <dossier> mois=...` si l'objectif touche au site ou à Google. Montre deux lignes au plus.
3. « Quelle est ta décision pour le mois prochain ? Une seule, faisable en une semaine, appuyée sur un chiffre. » « J'attends » est une décision. « Je ne sais pas » : propose deux décisions tirées des chiffres, avec leur preuve, et laisse choisir.
4. « Qu'est-ce que tu refuses de conclure, et pourquoi ? » « Je ne sais pas » : montre l'écart `petits` ou `posts`, et demande : « Une demande de plus changerait-elle ta phrase ? »

`OTTHO noter decision fait decision="..." refus="..."`.

## 6. Le bilan écrit

Étape : `bilan`. `OTTHO page references/modele-bilan.md`.

`analytics/bilan-AAAA-MM.md` existe déjà : dis-le, montre sa date, et demande s'il faut le corriger ou écrire `analytics/bilan-AAAA-MM-2.md`. Rien n'est écrasé sans un oui.

Résume en quatre lignes : le mois, les trois chiffres, la décision, le refus. Demande l'accord. Écris, puis `BILAN verifier <bilan> <dossier> mois=...`. `complet` est faux : corrige et relance. `a_revoir` : explique le calcul dans le bilan ou corrige le nombre. Ouvre le fichier et relis-le. `OTTHO noter bilan fait fichier="..."`.

## 7. Clôture

Affiche la fiche de sortie, puis demande trois lignes pour `reemploi.md`, section « Module 10 : Claude + Analytics » : une méthode, un réglage, un piège. L'élève les dit, tu les écris, sans aucun nom ni chiffre de l'exercice. Explique ce qu'est chaque ligne sans donner d'exemple tiré de la séance : la réponse doit venir de lui. « Je ne sais pas » : propose une ligne, il la garde ou la change.

- **En entraînement** : « Quels trois chiffres suivras-tu dans ton vrai projet, et où les trouveras-tu ? » Ajoute la réponse au carnet si elle ne cite que des noms de chiffres.
- **En vrai projet** : « Quel jour fais-tu ton prochain bilan ? » Par défaut, le 5. Avec Buffer en gratuit, relève les chiffres avant 30 jours, sinon ils sont perdus.
