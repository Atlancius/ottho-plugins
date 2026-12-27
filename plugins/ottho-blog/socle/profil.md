# Le profil du dossier : `.ottho/profil.json`

Un fichier par projet, lu par tous les plugins Ottho. Il dit dans quel mode on travaille, qui est l'élève et où sont ses documents. Chaque plugin garde à part son avancement (chemin `etat` de son `parcours.json`). Champs et valeurs admis : `profil.schema.json`. Exemple complet : `natura-fizz.json`.

## Commandes

À lancer depuis le dossier de l'élève, avec `node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs"` :

| Commande | Effet |
|---|---|
| `ouvrir` | la conduite de l'assistant, les règles du plugin et l'état : première commande de chaque skill |
| `lire` | mode, profil, avancement, étape en cours, suite conseillée |
| `page references/images.md` | une page du plugin |
| `demarrer entrainement` | crée le profil Natura Fizz |
| `demarrer reel nom="Mon projet"` | crée un profil neuf, refuse un dossier qui contient Natura Fizz |
| `noter <etape> en_cours cle="réponse"` | enregistre une réponse |
| `noter <etape> fait` | termine une étape (`saute` pour la passer, `a_faire` pour la recommencer) |
| `profil personne.niveau=debutant outils.publication=les_deux` | remplit des champs du profil |
| `melange` | vrai projet : cherche les restes de Natura Fizz |

Une liste s'écrit avec des barres verticales : `outils.en_place="buffer|brevo"`. Une réponse longue ou avec des guillemets : remplace les guillemets doubles par des guillemets français.

## Règles

- **`mode`** vaut `entrainement` ou `reel`. Il se fixe à la création et ne change plus. Absent, inconnu ou illisible dans un profil présent : traité comme `entrainement`.
- **Fusion, jamais écrasement.** Un champ inconnu est gardé. Une valeur remplie ne change qu'avec l'accord de l'élève (`--accord`).
- **Un fait, un endroit.** Le profil pointe vers `DESIGN.md`, il ne recopie pas les couleurs. Charte : `documents.charte`, sinon `DESIGN.md`, sinon `charte.md`.
- **Aucun secret, aucun client réel nommé.** La commande refuse une valeur qui ressemble à une clé.
- **`personne.email_exercice`** : adresse de l'élève, demandée seulement quand un exercice doit envoyer un vrai email. En entraînement, c'est la seule adresse que le garde-fou laisse passer, avec celles de test en `resend.dev`. Même règle dans une automatisation Airtable, copies comprises.
- **`outils.statistiques`** : où sont les chiffres. `jeu_fourni` en entraînement ; `buffer`, `treg` ou `les_deux` pour les posts ; `google` (Google Analytics et Search Console par MCP) ou `export` (fichiers CSV) pour le bilan du mois.
- **Jamais en ligne** : `.ottho/` et le dossier d'état vont dans `.vercelignore`.
- **Ancien avancement sans profil** (`ancien_etat` dans la réponse de `lire`) : montre à l'élève ce que tu as retrouvé, pose la question du mode, puis `demarrer`. L'ancien fichier est repris, jamais supprimé.
