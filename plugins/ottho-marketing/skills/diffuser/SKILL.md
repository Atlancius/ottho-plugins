---
name: diffuser
description: "Transforme un article en posts, un angle et un ton par réseau, avec une image et un texte alternatif. En entraînement : fichiers et appel exact affiché, rien ne part. En vrai projet : brouillons datés dans Buffer, publication par Treg avec un oui par post, ou textes à copier sans aucun compte. Déclencheurs : diffuser mon article, un article en 5 posts, décliner mon article sur les réseaux, /ottho-marketing:diffuser, $ottho-marketing:diffuser."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)
---

# Un article, plusieurs portes d'entrée

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `diffuser`. L'article est la source. Chaque post donne envie de le lire, aucun ne le résume platement.

Lis aussi la page `references/images.md`, puis selon `outils.publication` : `references/buffer-posts.md` (`buffer` ou `les_deux`) ou `references/treg-posts.md` (`treg`). Voie « Aucun des deux » (règles du plugin) : aucune des deux pages, aucun compte. Champ vide sans ce choix : pose la question « Tes posts » de la page `skills/start/SKILL.md`.

## 1. L'article

**En entraînement**, regarde `blog/articles/`, puis `brief/calendrier-editorial.csv`. Rien : écris un article court de 200 mots sur un sujet du calendrier, dans `.marketing/brouillons/article-exercice.md`. L'étape `blog` n'est pas faite : continue, l'adresse fictive de l'article est dans les règles du plugin.

**Question, `L'article`** : « Quel article on diffuse ? »
- Le plus récent (recommandé) : <titre>
- Un autre : <titre du second>

**En vrai projet** : son adresse, « le dernier » si `blog.json` existe, ou le texte collé. L'adresse publique est obligatoire, chaque post y renvoie. Lis `.marketing/diffusion.md` : l'article y figure déjà, dis-le avant de continuer.

## 2. Les réseaux et les angles

**Question, `Les réseaux`** : « Sur quels réseaux ? »
- LinkedIn et Instagram (recommandé) : deux publics, deux tons, le meilleur exercice
- LinkedIn seul : le plus simple, texte sans image
- Instagram et Facebook : grand public, une image par post

En vrai projet, ne propose que des réseaux présents dans `buffer.json` ou `treg.json`. Il manque : lance `buffer` ou `treg` d'abord. Voie « Aucun des deux » : propose les réseaux où l'élève publie déjà, aucun fichier n'est attendu.

**Question, `Les posts`** : « Combien de posts pour cet article ? »
- Trois (recommandé) : une semaine tranquille
- Cinq : un angle par jour ouvré, seulement si l'article dépasse 300 mots

Un angle par post, jamais le même texte décliné : le **problème** (la gêne que l'article résout), le **contre-pied** (une croyance qu'il démonte), l'**histoire** (un avant, un après, pris dans l'article), la **liste** (trois points), la **coulisse** (pourquoi cet article existe, d'après l'article ou une réponse de l'élève). Pour chaque angle, cite la phrase de l'article qui le porte ; aucune phrase : prends un autre angle. Propose les angles retenus et fais valider.

Dates par défaut : prochains jours ouvrés, 9 h, un post par jour. Saute les dates déjà prises : lis `.marketing/diffusion.md` et chaque `posts.md` de `.marketing/brouillons/`, plus la liste des posts de Buffer en vrai projet, si c'est ta voie.

## 3. Écrire

Lis le skill de voix (`ton.skill_voix`) avant d'écrire. Absent : dis-le, le ton sera deviné.

| Réseau | Longueur | Ton |
|---|---|---|
| LinkedIn | 150 à 250 mots, lignes courtes | professionnel, une leçon ; « je » seulement pour un vécu donné par l'élève |
| Instagram | 100 à 150 mots | l'image d'abord, un texte qui accroche |
| Facebook | 100 à 200 mots | accessible, on raconte |
| Threads | 100 à 200 mots | conversation, une question |
| X | 280 caractères | direct, une idée |

Un seul appel à l'action. L'adresse de l'article va dans chaque post, **sauf sur Instagram** : la légende dit « lien dans le profil », sans adresse. Aucun emoji ni flèche, sauf si la voix les admet. Aucun chiffre, témoignage, client ni souvenir inventé.

Avant d'afficher, relis chaque phrase en « je », « nous », « un client » ou « hier » : d'où vient-elle ? Ni de l'article, ni du profil, ni d'une réponse : récris-la.

Affiche chaque post avec son réseau, son angle et sa date, puis :

**Question, `Les textes`** : « On garde ces posts ? »
- Je les garde (recommandé) : on passe aux images
- J'en modifie un : dis lequel et quoi
- Je les passe au panel : deux posts notés avant de décider

Attends la réponse et reboucle tant que l'élève ajuste.

## 4. Les images

Selon `outils.images`. En entraînement (`pack`) : une photo de `images/photos/`, sinon une étiquette de `images/etiquettes/`. Une image par post, liée à son angle, avec un texte alternatif qui décrit ce qu'on voit. Pas d'image : retire Instagram et TikTok, et dis-le.

## 5. La sortie, en entraînement

Aucun compte n'est nécessaire. Écris dans `.marketing/brouillons/AAAA-MM-JJ-<sujet>/` :

- `posts.md` : première ligne « Exercice, marque fictive, jamais publié ». Puis chaque post : réseau, date, angle, texte, image, texte alternatif.
- `appels.md` : pour chaque post, un bloc « Appel prévu, non envoyé » avec l'outil et tous ses champs, texte du post compris, au format de la page lue. L'élève doit voir exactement ce qui serait parti : du JSON valide, sans commentaire `//`. Les explications vont sous le bloc. Identifiants d'exemple : `canal-linkedin-exemple`. Voie « Aucun des deux » : pas de `appels.md`, rien n'est appelé.

Montre un appel à l'écran, s'il y en a, et explique ses champs en une ligne chacun. Puis fais jouer la décision, un post à la fois :

- Voie Buffer (`buffer`, `les_deux`) : affiche la file simulée, réseau, date, accroche, statut « brouillon ». L'élève approuve comme il le ferait dans Buffer.
- Voie Treg (`treg`) : la question « Ce post » de la section 7, avec la mention « simulation ».
- Voie « Aucun des deux » : affiche le texte prêt à copier et l'image. L'élève dit « gardé » ou ce qu'il change. Aucune publication, même à la main : la marque est fictive.

Note la décision dans `posts.md`. L'élève demande de publier pour de vrai : refuse en une phrase et montre l'appel.

## 6. La sortie, vrai projet avec Buffer

D'abord `OTTHO melange`. Une trace de l'exercice : arrête-toi.

1. Relis le schéma de l'outil de création de post, il change.
2. Annonce le compte, les réseaux, les dates, le nombre de places libres. Demande l'accord pour déposer les brouillons.
3. Envoie chaque image, attends `ready`, puis crée chaque post avec `saveToDraft: true`, **toujours**. Format : `references/buffer-posts.md`.
4. Relis chaque réponse : brouillon, bon canal, bonne date. Un post qui n'est pas en brouillon est un incident : dis-le tout de suite.

> « Ouvre Buffer, relis chaque brouillon, vérifie le lien, puis approuve. Rien ne part tant que tu n'as pas cliqué. »

## 7. La sortie, vrai projet avec Treg

D'abord `OTTHO melange`. Treg publie **directement** : il n'y a pas de brouillon à rattraper sur LinkedIn, Instagram et X.

Garde les textes dans `.marketing/brouillons/`. Puis, **un post à la fois**, affiche le compte, le réseau, le texte final, l'image et le prix, et demande :

**Question de fait, `Ce post`** : « Je publie ce post maintenant sur <compte> ? »
- Garder en brouillon : le texte reste dans le dossier
- Publier maintenant : il part tout de suite, sans retour possible
- Modifier : dis quoi changer
- Abandonner : on passe au suivant

Jamais de « tout publier ». Pas de oui clair : brouillon. Après un oui, suis `references/treg-posts.md` : ligne « en cours » dans `.marketing/diffusion.md` **avant** l'appel, appel avec `idempotency_key`, puis résultat. Réponse perdue : regarde le profil, ne relance jamais à l'aveugle.

## 8. La sortie, vrai projet sans Buffer ni Treg

D'abord `OTTHO melange`. Écris `.marketing/brouillons/AAAA-MM-JJ-<sujet>/posts.md`. Pour chaque post : réseau, date et heure, angle, texte seul dans un bloc à copier, chemin de l'image, texte alternatif.

> « Tes posts sont dans `posts.md`. Le jour dit, ouvre le réseau, colle le texte, ajoute l'image et son texte alternatif, vérifie le lien, puis publie. Reviens me le dire : je le note au journal. »

Dans `.marketing/diffusion.md`, le statut est « à publier à la main ». Il passe à « publié » avec sa date et l'adresse du post seulement quand l'élève le dit. Ne propose pas d'ouvrir un compte.

## 9. Clôture

Vrai projet : ajoute à `.marketing/diffusion.md` la date, le titre, l'adresse, les posts (réseau, date, identifiant, statut) et les échecs. Dans les deux modes : `OTTHO noter diffuser fait`, fiche de sortie. Suite : `email`, puis `routine`.
