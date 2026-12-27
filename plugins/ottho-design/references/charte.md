# Le format de DESIGN.md

Garde ces titres et la forme des tableaux : `CHARTE` les lit. Remplis avec les choix de l'élève, jamais avec les valeurs de cet exemple. Première ligne sous le titre, en entraînement : « Marque fictive, exercice de formation. »

```markdown
# Charte de <marque>

Aucune couleur ni police hors de ce fichier.

## L'idée

<Deux ou trois phrases : l'image à garder en tête, ce qui domine, ce qui reste calme.>

## Les couleurs de la marque

| Nom | Valeur | Rôle |
|---|---|---|
| `--fond` | `#......` | fond des pages |
| `--texte` | `#......` | texte courant |
| `--doux` | `#......` | texte secondaire |
| `--marque` | `#......` | titres, boutons |
| `--accent` | `#......` | <un seul usage, écrit en clair> |
| `--champ` | `#......` | fond des champs |
| `--erreur` | `#......` | message d'erreur |

## Les couleurs du contenu

<Seulement si chaque produit ou rubrique a la sienne. Même tableau : nom, couleur, teinte.>

## Les contrastes

<Tableau écrit par la commande CHARTE contrastes, jamais à la main.>

## Les polices

| Police | Usage | Taille |
|---|---|---|
| <Nom exact> | <grands titres> | <de x à y rem, interligne z> |
| <Nom exact> | <texte courant, boutons> | <1 à 1,125 rem, interligne 1,5 à 1,7> |

<Où sont les fichiers et leur licence.>

## Les composants

- **Bouton** : <forme, hauteur, couleurs, survol, clavier>
- **Menu**, **Carte**, **Champ** : <de même>

## L'espace et le mouvement

- <marges, vide entre deux sections, angles, ombres, un seul mouvement>
- Zones à toucher : 44 px de haut au minimum.

## Les photos

- <sujet, cadrage, fond, ce qu'on n'ajoute jamais>
- Le fond clair d'une photo peut se fondre dans l'aplat. Les couleurs du produit, elles, ne changent jamais.

## Le ton des textes

<tu ou vous, trois adjectifs, trois interdits>
```

## Choisir juste

- **Cinq à sept couleurs suffisent**, chacune avec un seul rôle. Un accent qui sert à tout ne sert à rien.
- **Une ou deux polices**, trois si la marque les impose. Des polices libres, gardées dans `polices/` avec leur licence.
- Une police absente du dossier, en vrai projet : propose Google Fonts ou Fontsource, vérifie la licence, demande l'accord avant de télécharger. Fichier direct de Fontsource : `https://cdn.jsdelivr.net/fontsource/fonts/<nom-en-minuscules>@latest/latin-400-normal.woff2`. Le fichier va dans le dossier : la page ne prévient aucun autre site quand on la lit.
- Un noir pur et un blanc pur sont permis, mais ils se déclarent comme les autres.
- Paires à calculer d'office : texte sur fond, texte doux sur fond, texte du bouton sur bouton, titre sur fond, erreur sur fond, accent sur fond. Garde aussi les paires interdites dans le tableau, avec leur verdict : c'est là qu'on se trompe.

## Partir de références sans copier

Demande une à trois pages que l'élève aime, et surtout **ce qu'il aime dedans** : la place du vide, la taille des titres, le rythme, une seule couleur. Reprends ce principe. Jamais le logo, les textes, les images ni la palette exacte d'une autre marque.
