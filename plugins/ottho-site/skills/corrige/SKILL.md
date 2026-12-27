---
name: corrige
description: "Répare un site à partir de ce que tu vois : page blanche ou sans style, page 404, formulaire ou email qui n'arrive pas, variable absente. Cherche la cause avant de toucher au code, liste les pages modifiées, puis prouve que c'est réparé. Déclencheurs : mon site ne marche pas, page blanche, 404, je ne reçois pas l'email, erreur Vercel, change ce texte partout, /ottho-site:corrige, $ottho-site:corrige."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/serveur.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/serveur.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *)
---

# Dépannage : partir de ce que tu vois

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `corrige`, facultative, à tout moment. Un symptôme, une cause, une correction, une preuve.

## 1. Ce que tu vois

Avant toute hypothèse :

**Question de fait, `Tu vois quoi`** : « Qu'est-ce que tu vois à l'écran ? »
- Page blanche ou moche : rien ne s'affiche, ou le texte est là sans mise en forme
- Page introuvable : une erreur 404, sur tout le site ou une seule page
- Formulaire ou email : un message sous le bouton, ou rien dans la boîte
- Autre chose : un texte à changer, un défaut au téléphone, une erreur de mise en ligne

Puis deux questions ouvertes, l'une après l'autre, si la réponse manque :

1. « À quelle adresse ? » Une adresse en ligne et `localhost` n'ont pas les mêmes pannes.
2. « Quel est le texte exact, ou une capture ? » Le mot à mot d'une erreur vaut mieux qu'un résumé.

Demande aussi : « Ça marchait avant ? Qu'est-ce qui a changé ? » La réponse contient la cause une fois sur deux.

Note `OTTHO noter corrige en_cours symptome="..." adresse="..."`.

## 2. Trouver la cause

Lis la page `references/pannes.md`, la partie qui correspond. **Reproduis avant de corriger** : vois la panne toi-même.

- En local : `CONTROLE avant`, puis `REGARD` sur la page.
- En ligne : `CONTROLE en-ligne <adresse>`, sans `--rafale` si le problème est « trop de demandes ».
- Formulaire : `CONTROLE attaques`. Tout tient en local, mais pas en ligne : la cause est chez Vercel ou Brevo, pas dans le code.

Le contrôle est vert et la panne est réelle : crois l'élève, pas le script.

Dis la cause en une phrase simple, avec la preuve : la ligne, le code, le réglage. Pas de cause trouvée après trois essais : dis ce que tu as écarté et ce qu'il te manque. Ne change rien au hasard.

## 3. Corriger

Liste **tous** les fichiers touchés avant d'agir. Un défaut du menu ou du pied existe dans toutes les pages : cherche-le partout.

**Question, `Je corrige`** : « Voilà la cause et les fichiers touchés. J'y vais ? »
- Oui, corrige (recommandé) : seulement ça, rien d'autre ne bouge
- Explique d'abord : on regarde la ligne ensemble

Ne profite pas d'une réparation pour refaire autre chose. **Un réglage manquant chez Vercel** : l'élève l'ajoute lui-même, `vercel env add <NOM> --environment production --cwd site`, puis il remet en ligne. La valeur ne passe pas par le chat.

Le site en ligne est cassé et des gens le visitent : propose d'abord **Instant Rollback**, répare ensuite au calme.

## 4. Prouver

Refais exactement ce qui échouait, au même endroit. En local, montre avant et après. En ligne, rien n'est réparé avant une nouvelle mise en ligne : `/ottho-site:deploy`, que l'élève lance.

`OTTHO noter corrige fait cause="..."`, puis la fiche de sortie. Propose la ligne pour `reemploi.md` : le symptôme et sa cause. C'est la page que l'élève relira le plus.
