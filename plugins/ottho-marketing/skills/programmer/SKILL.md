---
name: programmer
description: "Prépare la production régulière d'articles de blog en brouillon : un lot maintenant ou un article par semaine en tâche planifiée locale de Claude Desktop. Rédige le prompt autonome, impose le brouillon et le teste. En entraînement, un seul passage à la main. À lancer soi-même : /ottho-marketing:programmer, $ottho-marketing:programmer."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)
disable-model-invocation: true
---

# Programmer la production d'articles

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `programmer`, facultative. Le prompt compte plus que la mécanique : l'agent qui le lira n'a aucun contexte et personne ne lui répondra.

Lis la page `references/taches-planifiees.md`.

## 1. Le rythme

`blog.json` manque : lance `blog` d'abord.

**En entraînement**, dis que l'exercice consiste à écrire le prompt et à le jouer **une fois, à la main**. Passe à la section 2.

**En vrai projet** :

**Question, `Le rythme`** : « Comment veux-tu produire tes articles ? »
- Un par semaine (recommandé) : une tâche planifiée sur ton ordinateur, un brouillon à relire
- Un lot maintenant : `/loop 30m`, session ouverte, tu relis entre deux articles

Puis jour et heure, dans leur propre question. Annonce le fuseau.

## 2. Le prompt

Lis `calendrier.md`, le panel et la voix avant de demander quoi que ce soit. Écris `.marketing/taches/articles.md` :

```text
Tu tournes en tâche planifiée. Ne pose aucune question.
Une information manque : arrête-toi et note-le dans .marketing/articles.md.

Tu écris un article pour <blog>.

SUJET
Prends le prochain sujet de <source> absent de .marketing/articles.md.
La liste est vide : n'écris rien et note-le.

PUBLIC
<les trois clients types en trois lignes : douleur, attente, ce qui les fait fuir>

VOIX
Lis le skill <nom> et respecte-le. <trois règles en rappel>

STRUCTURE
<longueur> mots, un titre qui promet un résultat concret, <n> intertitres,
un seul appel à l'action.

INTERDIT
Publier : l'article reste en BROUILLON, sans exception.
Inventer un chiffre, un prix, une date, une citation, un témoignage
ou un souvenir en « je » ou en « nous ».
Utiliser un tiret cadratin.

RÉSULTAT
Un BROUILLON dans <destination>, puis une ligne dans .marketing/articles.md :
date, sujet, titre, emplacement du brouillon ou erreur.
```

Relis-le avec l'élève : un inconnu pourrait-il écrire l'article avec ça seul ? Le mot BROUILLON y est-il ? Manque-t-il un interdit ?

## 3. L'essai

Joue le prompt une fois, tel quel, sans l'aider. Ouvre le résultat : bon sujet, bonne voix, brouillon, ligne au journal. Un trou apparaît : corrige le prompt, pas l'article.

**En entraînement**, l'article va dans `blog/articles/<slug>.md` avec `statut: brouillon`. Montre la fiche de la tâche que tu aurais créée (nom, dossier, jour, heure), titre « Tâche prévue, non créée ». Fin.

## 4. Planifier, vrai projet seulement

Résume : prompt, dossier, jour, heure, ce qui sera écrit, coût. Après un oui, suis `references/taches-planifiees.md`. Puis « Run now », et ouvre le résultat : un statut vert ne prouve rien.

## 5. Clôture

`OTTHO noter programmer fait`, fiche de sortie. Compte 15 à 20 minutes de relecture par article.
