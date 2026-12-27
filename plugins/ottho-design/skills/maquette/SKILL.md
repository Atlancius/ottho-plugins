---
name: maquette
description: "Habille le wireframe avec la charte et propose deux pistes vraiment différentes à comparer, puis garde la bonne. En HTML dans le dossier par défaut, dans Claude (mode Design), Figma ou pen.dev si l'élève y tient. Déclencheurs : maquette, mockup, habiller ma page, propose-moi deux versions, direction visuelle, /ottho-design:maquette, $ottho-design:maquette."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *)
---

# Maquette : deux pistes, une décision

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `maquette`. Une seule version, on la trouve « bien ». Deux versions, on sait enfin pourquoi on préfère l'une.

## 1. Ce qu'il faut avoir

- `DESIGN.md`. Absent : dis-le et propose `charte` d'abord. L'élève refuse : arrête-toi là, une maquette sans charte est une page témoin de plus.
- `design/wireframe.html`. Absent : propose `wireframe`, ou demande l'ordre des blocs en une question et continue.

Lis les deux, puis la page `references/principes.md`.

**En entraînement**, on reste en HTML. Dis en une ligne que Claude (mode Design), Figma et pen.dev existent et que la page `references/outils.md` donne leurs limites. **En vrai projet**, demande :

**Question, `L'outil`** : « Où fait-on la maquette ? »
- En HTML ici (recommandé) : gratuit, et la maquette devient directement la page
- Dans Claude, mode Design : on retouche à la souris, puis on ramène le fichier ici
- Dans Figma ou pen.dev : pour un fichier d'équipe, avec des limites sur les plans gratuits

Note `OTTHO noter maquette en_cours outil="html"` (ou `claude_design`, `figma`, `pen_dev`). L'outil bloque : HTML, sans attendre.

## 2. Deux pistes

**Question, `Le contraste`** : « Jusqu'où les deux pistes s'éloignent-elles ? »
- Franchement (recommandé) : une calme, une audacieuse, le choix t'apprend quelque chose
- Un peu : deux réglages de la même idée, utile si la direction est déjà sûre

Écris `design/maquette-a.html` et `design/maquette-b.html`. **Même contenu, même ordre, même charte.** Ce qui change : la taille du titre, la place de la photo, le vide, l'endroit où la couleur apparaît. Changer seulement la couleur d'un bouton ne fait pas une piste.

- Vraies images : `images/etiquettes/` et `images/photos/` en entraînement, celles de l'élève en vrai projet. Une image manque : un cadre gris qui dit ce qu'elle montrera, jamais une image prise ailleurs.
- Vrais textes, au ton de la charte.
- Cinq règles CSS suffisent souvent. Pas d'animation à cette étape.

## 3. Mesurer avant de montrer

Pour chaque piste : `CHARTE comparer design/maquette-a.html`, puis `REGARD design/maquette-a.html`. Ouvre les captures, corrige ce qui est hors charte, coupé ou illisible. L'élève ne voit que des pistes propres.

## 4. Choisir

Donne les deux chemins à ouvrir, et une phrase par piste : ce qu'elle gagne, ce qu'elle perd. Dis ta préférence et pourquoi, puis :

**Question de fait, `La piste`** : « Tu as ouvert les deux. Laquelle continue ? »
- La piste A : on la garde comme elle est
- La piste B : on la garde comme elle est
- Un mélange : dis ce que tu prends de chacune
- Aucune : dis ce qui manque, on en refait deux

Demande **une raison** : elle va dans l'état et sert au carnet. `OTTHO noter maquette en_cours piste="a" raison="..."`.

## 5. Enregistrer

`OTTHO noter maquette fait`, puis la fiche de sortie. Garde la piste écartée, elle montre le chemin. Suite : `page`.
