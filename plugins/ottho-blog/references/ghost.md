# Ghost : ce qu'il faut savoir

Facultatif, pour un vrai blog. L'entraînement s'en passe : tout y vit dans des fichiers, à 0 €.

## Où l'héberger

Prix lus le 27 décembre 2026. Fais rouvrir la page officielle avant tout paiement.

| Hébergement | Prix | À savoir |
|---|---|---|
| PikaPods | à partir de 3,30 $ par mois hors taxes, 5 $ offerts à l'inscription : https://www.pikapods.com/apps | clé Admin disponible, tu gères les réglages |
| Ghost(Pro) Publisher | 29 $ par mois, facturé à l'année : https://ghost.org/pricing/ | géré par l'équipe de Ghost, clé Admin disponible |
| Ghost(Pro) Starter | 18 $ par mois, facturé à l'année | **sans clé Admin : le plugin ne peut pas s'y connecter** |

L'élève crée son compte et paie lui-même. Tu ne remplis aucun formulaire à sa place.

## La clé

Dans Ghost : Settings, Integrations, « Add custom integration », nom « Claude Code ». Il faut l'**Admin API key** : 24 caractères, deux-points, 64 caractères. La clé Content ne suffit pas.

L'élève la range lui-même dans une variable d'environnement nommée `GHOST_ADMIN_KEY` :

- **Windows** : menu Démarrer, « Modifier les variables d'environnement pour votre compte », Nouvelle, nom `GHOST_ADMIN_KEY`, coller la clé, OK.
- **Mac** : ouvrir le fichier `.zshrc` de son dossier personnel, ajouter `export GHOST_ADMIN_KEY="la clé"`, enregistrer.

Puis fermer complètement Claude Code ou Claude Desktop, et le rouvrir. **La clé ne passe jamais par le chat.** Elle y a été collée : supprime l'intégration dans Ghost, crée-en une autre, recommence.

Cette clé donne tous les droits sur le blog. Elle ne va dans aucun fichier du projet, ni sur le site, ni dans une page.

## Pendant l'installation

Demande à Google d'attendre : Settings, Code injection, Site header, `<meta name="robots" content="noindex">`. **À retirer le jour de l'ouverture**, sinon le blog restera invisible.

## Ce que fait `GHOST`

| Commande | Effet |
|---|---|
| `GHOST apercu <article>` | montre l'appel, n'envoie rien |
| `GHOST tester` | lit le nom du blog et les derniers articles, écrit `blog.json` |
| `GHOST brouillon <article>` | refait le contrôle, envoie l'image et le texte, au statut brouillon |
| `GHOST brouillon <article> --remplacer` | écrase un brouillon du même nom, après accord |

Il ne sait pas publier. Il refuse de toucher un article en ligne, programmé ou envoyé. Pour corriger un article publié, c'est dans Ghost.

Les images placées dans le texte ne partent pas : ajoute-les dans l'éditeur. Un tableau peut changer d'aspect : relis le brouillon dans Ghost.

Documentation : https://docs.ghost.org/admin-api
