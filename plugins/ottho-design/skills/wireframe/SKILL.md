---
name: wireframe
description: "Pose la structure d'une page en gris, avant toute couleur : ce qu'on voit en premier, l'ordre des blocs, l'action attendue. En HTML dans le dossier par défaut, dans Frame0 ou Figma si l'élève y tient. Déclencheurs : wireframe, structure de page, zoning, plan de ma page, croquis, /ottho-design:wireframe, $ottho-design:wireframe."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *)
---

# Wireframe : l'ordre avant la beauté

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `wireframe`. En gris, on ne discute que de l'essentiel : quoi, dans quel ordre, pour quelle action. Déplacer un bloc coûte dix secondes ici, une heure plus tard.

## 1. La page

Enregistre chaque réponse : `OTTHO noter wireframe en_cours page="..." premier="..." action="..."`.

**En entraînement**, c'est la page d'un parfum. Reprends le parfum noté à l'étape `temoin`. S'il manque :

**Question, `Le parfum`** : « Quel parfum pour ta page ? »
- Mangue-Passion (recommandé) : une couleur chaude, facile à marier
- Orange sanguine-Gingembre : une couleur foncée, le texte passe en blanc
- Citron : une couleur très claire, le contraste devient le vrai sujet

Puis deux questions :

**Question, `En premier`** : « Que voit-on en premier, sans défiler ? »
- La canette et le nom (recommandé) : on sait en une seconde de quoi il s'agit
- L'accroche seule : une phrase énorme, la canette arrive en dessous
- Les notes de goût : on explique avant de montrer, plus lent

**Question, `L'action`** : « Que fait le visiteur à la fin de la page ? »
- Trouver où l'acheter (recommandé) : le site ne vend rien, il envoie vers un café ou une épicerie
- Voir un autre parfum : il reste sur le site, sans décision

**En vrai projet**, trois questions ouvertes, une par message : « Quelle page ? », « Quelle est la seule chose que le visiteur doit faire ? », « Qu'est-ce qui le ferait hésiter ? » La dernière réponse devient un bloc. Puis l'outil :

**Question, `L'outil`** : « Où dessine-t-on la structure ? »
- En HTML ici (recommandé) : rien à installer, le fichier sert de base à la suite
- Dans Frame0 : un trait de croquis, application gratuite à installer
- Dans Figma : utile si une équipe y travaille déjà, avec des limites sur le plan gratuit

Frame0 ou Figma : la page `references/outils.md`. L'outil manque ou refuse : HTML, sans attendre.

## 2. L'ordre

Écris d'abord la liste des blocs dans le chat, cinq à sept lignes : le bloc, la question du visiteur à laquelle il répond, le vrai texte de son titre. Fais corriger l'ordre avant de dessiner. Un bloc qui ne répond à aucune question disparaît.

## 3. Dessiner

Copie le squelette de la page `references/wireframe.md` dans `design/wireframe.html`, puis remplis-le. Gris seulement, une police système, de vrais titres, jamais de faux latin. Un cadre avec une croix remplace chaque image et dit ce qu'elle montrera.

`REGARD design/wireframe.html`, puis ouvre les captures. En 390 px, l'ordre reste-t-il bon ? L'action est-elle visible sans tout lire ?

**Question, `La structure`** : « Ouvre design/wireframe.html. L'ordre te va ? »
- Oui, on habille (recommandé) : on passe à la maquette
- Je déplace un bloc : dis lequel et où
- Je recommence : on reprend la liste des blocs

## 4. Enregistrer

`OTTHO noter wireframe fait`, puis la fiche de sortie. Suite : `maquette`.
