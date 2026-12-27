---
name: positionnement
description: "Trouve le positionnement en une phrase (« Je suis X pour Y qui veulent Z, sans W »), par questions et variantes, le teste contre quatre critères et le fait noter par le panel. Déclencheurs : mon positionnement, pourquoi moi plutôt qu'un autre, phrase de positionnement, /ottho-marketing:positionnement, $ottho-marketing:positionnement."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)
---

# Positionnement : pourquoi cette marque plutôt qu'une autre

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `positionnement`. Sans réponse en une phrase, aucun post ne peut fonctionner.

## 1. La matière

Enregistre chaque réponse : `OTTHO noter positionnement en_cours cible="..."`.

**En entraînement**, la matière est dans le brief : ne la demande pas. Pose deux questions de méthode, avec trois propositions que tu tires du brief :

**Question, `La cible`** : « À qui parle la phrase en premier ? »
- Jeunes actifs (recommandé) : ils cherchent une boisson sans alcool qui a du goût
- Familles : elles veulent un parfum que tout le monde aime
- Cafés et épiceries : ils décident de la revente, et le site leur demande d'agir

**Question, `L'angle`** : « Qu'est-ce qui rend Natura Fizz difficile à remplacer ? »
- Le goût du fruit (recommandé) : dix parfums reconnaissables, dont des mélanges rares
- Le caractère : un ton espiègle, une étiquette qu'on repère de loin
- Le moment : la boisson de l'apéro pour ceux qui ne boivent pas d'alcool

**En vrai projet**, cinq questions ouvertes, une par message :

1. « Qu'est-ce qui te rend difficile à remplacer : un croisement rare de compétences, une spécialité étroite, une philosophie assumée ? »
2. « Quel résultat concret tu promets, avec un chiffre que tu peux prouver ? » « Un gain de temps considérable » ne promet rien : creuse.
3. « À qui exactement ? » « Tout le monde » égale personne : demande la situation et le moment.
4. « Qu'est-ce que tes clients veulent éviter à tout prix ? » C'est souvent elle qui déclenche l'achat.
5. « Deux ou trois concurrents que tes clients comparent avec toi ? » Facultatif. Avec Treg branché, propose de lire leurs pages publiques : annonce le prix d'abord.

## 2. La phrase

Format : « **Je suis** [différence] **pour** [cible] **qui veulent** [résultat], **sans** [ce qu'ils veulent éviter]. » Pour une marque, « Je suis » devient son nom.

Écris trois versions qui diffèrent vraiment (par la cible, le résultat ou la peur) et fais choisir. L'élève corrige, tu reproposes : compte cinq ou six allers-retours, c'est là que le travail se fait. N'invente aucun résultat chiffré.

Exemple de l'écart à viser, jamais à recopier :

- Faible : « Coach sportif depuis 10 ans »
- Fort : « Je suis coach spécialisé en musculation pour les femmes de 45 à 60 ans qui veulent se sentir fortes, sans côtoyer les habitués des poids lourds. »

## 3. Les quatre critères

1. Elle se lit à voix haute, d'une traite.
2. Un concurrent ne pourrait pas la signer.
3. Elle nomme une cible qu'on pourrait aller chercher demain.
4. Elle promet un résultat qu'on peut constater.

Un critère échoue : retour à la phrase.

## 4. Le panel

Un panel existe (`ton.skill_panel`) : fais noter les versions en suivant la page `skills/panel-audit/SKILL.md`. **Sous 7 sur 10, on réécrit.** Pas de panel : propose `panel`, puis reviens noter la phrase.

## 5. Enregistrer

Écris `positionnement.md` : la phrase retenue, deux variantes courtes, la différence, le résultat, la cible, la peur enlevée, la note du panel et sa date. En entraînement, première ligne : « Exercice, marque fictive ».

Puis `OTTHO profil documents.positionnement=positionnement.md`, `OTTHO noter positionnement fait`, et la fiche de sortie. Suite : `panel` s'il manque, sinon `voix`.
