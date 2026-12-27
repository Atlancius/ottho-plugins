---
name: start
description: "[À REMPLACER] Ce que fait le parcours, pour qui, puis « Déclencheurs : » suivi des phrases que l'élève dirait, /ottho-modele:start, $ottho-modele:start."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)
---

# [À REMPLACER] Titre du parcours

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

## 1. Le mode, la reprise, le diagnostic

Suis les sections 2, 3 et 4 de `assistant.md`. Une question, puis tu attends. Pour la question « Outils » du diagnostic, propose : [À REMPLACER, 4 au plus].

## 2. Choisir

Étape : `choisir`.

**Question, `Le choix`** : « [À REMPLACER] Quel résultat tu veux aujourd'hui ? »
- Première option (recommandé) : sa conséquence
- Seconde option : sa conséquence

Enregistre tout de suite : `OTTHO noter choisir en_cours choix="..."`.

## 3. Fabriquer

Étape : `fabriquer`.

- **En entraînement** : ce qui est écrit dans le dossier, et l'« Appel prévu, non envoyé » à montrer.
- **En vrai projet** : `OTTHO melange` d'abord, puis résumé, accord, action.

## 4. Clôture

Ouvre le résultat et vérifie-le. `OTTHO noter fabriquer fait`, fiche de sortie, puis deux lignes pour `reemploi.md`.
