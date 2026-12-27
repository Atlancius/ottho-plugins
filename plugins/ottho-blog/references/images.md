# L'image d'un article

## Entraînement

Les images du pack, rien d'autre : une photo de `images/photos/`, sinon une étiquette de `images/etiquettes/`. La légende dit « Image créée par une IA pour l'exercice », le plugin l'ajoute.

## Vrai projet

**Question, `Ton image`** : « Quelle image pour cet article ? »
- Une photo à moi (recommandé) : gratuite et vraie, donne-moi le fichier
- Sans image : l'article part sans, on l'ajoutera plus tard
- Une image générée : avec un outil que tu as déjà, prix annoncé avant

Réponse « Une image générée » : dis l'outil trouvé, le prix par image, le nombre, le total. Attends le oui. Aucun outil branché, ou pas de prix connu : écris le prompt et laisse l'élève créer l'image où il veut.

Retiens le choix : `OTTHO profil outils.images=article` pour ses photos, `aucune`, ou le nom de l'outil. La fois suivante, propose-le sans reposer la question.

## Les règles

- Le fichier va dans `images/`, en WebP, JPEG ou PNG, avec un nom qui décrit : `atelier-freins.webp`.
- `image_alt` décrit ce qu'on voit, en une phrase. Ce n'est ni le titre, ni le prompt.
- Ni logo, ni label, ni certification inventés. Pas de visage reconnaissable sans accord.
- Une image générée se dit dans `image_legende`.
- Une photo trouvée sur le web n'est pas libre. Pas de licence lisible, pas de photo.
