# Les images des posts

Le choix se fait une fois et se note dans `outils.images` du profil. En entraînement il vaut `pack` : les images sont fournies, ne pose pas la question.

## La question (vrai projet)

**Question, `Tes images`** : « Pour les images de tes posts, tu fais comment ? »
- L'image de l'article (recommandé) : gratuit, toujours disponible, la même pour tous les posts
- Une image par post : générée selon l'angle, avec un outil à choisir
- Sans image : Instagram et TikTok sont alors retirés

Réponse « Une image par post » :

**Question, `Quel outil`** : « Avec quel outil ? »
- Celui que j'ai déjà (recommandé) : fal, Higgsfield, Magnific, Flora ou un autre, branché à ton agent
- ChatGPT : je t'écris le prompt, tu me donnes le fichier
- Treg : paiement à l'image, prix annoncé avant chaque lot

Valeurs : `article`, `chatgpt`, `treg`, `aucune`, ou le nom de l'outil (`fal`, `higgsfield`, `magnific`, `flora`, `autre`).

## Ce que fait le skill

| Choix | Méthode |
|---|---|
| `pack` | une photo de `images/photos/`, sinon une étiquette de `images/etiquettes/` |
| `article` | l'image à la une, ou la balise `og:image` de la page publique |
| outil de l'élève | l'outil branché. Absent : le dire et proposer l'image de l'article pour cette fois. Payant : prix d'abord, accord ensuite |
| `chatgpt` | un prompt par post, puis attendre le fichier |
| `treg` | chercher un modèle dans le catalogue, annoncer prix par image et total, attendre l'accord. L'adresse rendue expire : télécharger le fichier tout de suite |
| `aucune` | texte seul |

Serveur fal qui génère : `https://mcp.fal.ai/mcp-relay`. Celui de `docs.fal.ai` ne fait que chercher dans la documentation.

## Un bon prompt d'image

- Une image traduit **l'angle du post**, pas le sujet de l'article : cinq images semblables valent une seule image.
- Format : LinkedIn et Facebook 1200 × 627, X 16:9, Instagram 4:5, Threads 1:1.
- Ni texte incrusté, ni logo inventé, ni visage d'une personne réelle sans son accord.
- Le texte alternatif décrit ce qu'on voit. Ce n'est pas le prompt.
