---
name: image
description: "Met de bonnes images à leur place : celles du pack en entraînement, tes propres photos d'abord en vrai projet, une banque libre ou une génération payante annoncée ensuite. Allège, décrit et vérifie chaque image. Déclencheurs : images de mon site, ajoute des photos, génère une image, mes images sont lourdes, texte alternatif, /ottho-site:image, $ottho-site:image."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *)
---

# Images : vraies, légères, décrites

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `image`. Une vraie photo moyenne vaut mieux qu'une belle image que tout le monde a déjà vue.

## 1. Où il en faut

Parcours les pages et liste les emplacements : la page, l'endroit, ce que l'image doit **prouver ou montrer**, la forme. Une image qui ne montre rien d'utile s'enlève. `CONTROLE avant` donne aussi les images absentes.

## 2. D'où elles viennent

**En entraînement**, du pack : `images/photos/` (la canette en scène) et `images/etiquettes/` (l'étiquette à plat), déjà copiées dans `site/images/` par `GABARITS base`. Une seule question :

**Question, `Les photos`** : « Sur la page d'un parfum, on montre quoi en grand ? »
- La canette (recommandé) : on reconnaît le produit qu'on cherchera en boutique
- L'étiquette : le dessin en très grand, plus graphique, moins concret

Aucune génération : le coût reste à 0 €. L'élève veut essayer : explique la partie payante ci-dessous sans la lancer.

**En vrai projet** :

**Question, `Tes images`** : « Tu as des photos à toi ? »
- Oui, les miennes (recommandé) : dépose-les dans `images/`, on les recadre et on les allège
- Une banque libre : Unsplash ou Pexels, gratuit, mais d'autres sites ont les mêmes
- Une image générée : payant, prix annoncé avant, jamais pour montrer un vrai produit ou une vraie personne
- Sans image : un site de texte bien composé, c'est permis

Note `outils.images` (`miennes`, `banque`, `generees`, `aucune`).

- **Miennes.** Au téléphone, près d'une fenêtre, sans flash : c'est assez. Demande l'accord des personnes reconnaissables.
- **Banque.** Propose trois mots de recherche, l'élève choisit et télécharge. Garde le lien et l'auteur dans `credits-images.md`.
- **Générée.** L'élève a déjà un outil branché : utilise-le. Sinon fal.ai, sur crédits achetés d'avance. Prix relevés le 27 décembre 2026 sur `https://fal.ai/pricing`, **à vérifier avant chaque lot** : Nano Banana 2 à 0,08 $ par image, Seedream V4.5 à 0,04 $. Écris les prompts, annonce le nombre, le prix par image et le total, attends un oui. Une image d'abord, le lot ensuite.

Un prompt qui marche dit sept choses : le sujet, le lieu, la lumière, le cadrage, la matière, les couleurs de la charte, ce qu'il ne faut pas. Garde les quatre dernières identiques pour toute une série : c'est ce qui la rend cohérente. Aucun texte ni logo dans l'image.

## 3. Alléger, placer, décrire

- **Format et poids.** WebP, 1600 px de large au plus pour une grande image, 960 px pour une petite. Vise moins de 200 ko. Sans outil installé : `https://squoosh.app`, dans le navigateur, sans envoi de l'image à un serveur.
- **Nom.** Minuscules, sans accent ni espace : `atelier-lyon.webp`.
- **Balise.** `width` et `height` réels, `loading="lazy"` sauf la première image de la page.
- **Texte alternatif.** Ce qu'on voit, en une phrase, comme au téléphone. Image décorative : `alt=""`. Ce n'est ni le prompt ni une liste de mots clés.

## 4. Prouver

`CONTROLE seo`, points 4 et 5, puis `CONTROLE avant`, ligne « Images de moins de 400 ko ». Ensuite `REGARD` sur une page : le sujet est-il encore dans le cadre en 390 px ?

`OTTHO noter image fait`, puis la fiche de sortie. Suite : `formulaire`.
