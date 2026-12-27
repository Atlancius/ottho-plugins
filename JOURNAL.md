# Journal

## 2026-12-27

- Création du dépôt : marketplaces Claude Code et Codex, licence MIT.
- Socle : assistant, profil, outil d'état, garde-fou d'entraînement, script de copie (décisions 0002 et 0003).
- `ottho-marketing` 3.0.0, repris de la 2.0.1 : mode entraînement, choix Buffer, Treg ou les deux, skill `treg`, menus de quatre options au plus, réponse enregistrée à chaque question, routines locales (décisions 0001 et 0004).
- `ottho-blog` 2.0.0, repris de la 1.3.0 : articles en fichiers convertis en pages par script, contrôle des faits, des liens et des prix, Ghost en option et en brouillon seulement. Page d'administration et appels payants non repris (`plugins/ottho-blog/docs/decisions.md`).
- `ottho-design` 3.0.0, repris du plugin de `thibaultmarty` (MIT) : wireframe et maquette en HTML par défaut, Frame0, Figma et pen.dev en options, contrastes et écarts à la charte calculés par script, page témoin pour l'avant et après. Corrigé après essais : photos de produit entières et fondues dans la couleur, une critique ne vide plus la page.
- `ottho-site` 3.0.0, repris de la 2.0.0 : HTML, CSS, JavaScript et une fonction, formulaire et tests du corrigé, serveur local avec Brevo simulé, neuf attaques rejouables, contrôle avant mise en ligne inversé en vrai projet. Le serveur local s'arrête seul après une heure sans visite.
- `ottho-automatisation` 1.0.0 et `ottho-analytics` 1.0.0, une commande chacun : calcul du point d'équilibre et lecture des chiffres par des scripts testés, sans dépendance. Corrigés après essais : les réactions des posts sont comptées, les fichiers de `donnees/` ne sont plus jamais modifiés, une position Google absente ou exportée à zéro ne compte plus comme une première place.
- Modèle de plugin et guide de contribution.
- `tests/check.mjs` lance aussi les tests propres aux plugins, en parallèle. Vérifié sur une copie avec un `noindex` retiré : le contrôle échoue.
- Quatre erreurs corrigées et consignées, huit essais au registre.
- Marketing, défauts relevés par l'auteur du module 9 : lien Instagram, accord demandé pour `.claude` et fiche gardée en cas de refus, mesures de la Page Facebook, adresse fictive unique des articles, dates déjà prises, JSON sans commentaire, 30 jours d'historique Buffer. Essais 24 à 26.
- Garde-fou : une automatisation Airtable qui écrit à quelqu'un d'autre que l'élève est refusée (décision 0003, erreur 0006).
- Profil : `outils.statistiques` accepte `google` et `export`.
- `csv.mjs` et `regard.mjs` restent en double : les déplacer dans le socle les copierait dans les sept dossiers et changerait les autorisations de huit skills. Un contrôle refuse deux copies différentes.
- Garde-fou : un artefact Claude privé passe en entraînement. Suppression, écriture dans sa base et artefact déjà partagé sont refusés.
- Garde-fou : adresse de l'élève absente du profil, le refus dit comment la noter (erreur 0009).
- Marketing : aucun souvenir, client ou anecdote sans source, même en entraînement (erreur 0007). Question sur l'outil `call` posée aussi sans compte Treg. Demande d'accord pour `.claude` annoncée avec la dernière question (erreur 0008). Essais 29 à 33.
- `ottho-design` 3.0.1, après la relecture du module 5 : un seul chiffre pour les textes trop pâles, celui de l'écran, et l'avant et l'après mesurés avec les mêmes outils (erreurs 0010 et 0011, essais 35 et 36). Champs renommés : `contrastes_faibles_dans_le_code` et `reste_a_mesurer` dans `comparer`, `textes_trop_pales` dans `regard.mjs`.
- `ottho-marketing` 3.1.0 : réponse « Aucun des deux » à « Tes posts », avec sa suite dans `diffuser`, `routine` et `bilan` (décision 0004, essai 37). `programmer` n'en dépendait pas. Six contrôles dans `plugins/ottho-marketing/tests/sans-compte.mjs`.
- `ottho-site` 3.0.1, après le parcours du module 6 : contrôle en ligne qui reconnaît le `noindex` ajouté par Vercel, pannes Brevo d'un compte neuf, clé restreinte, phrase complète pour revoir le site (erreurs 0012 et 0013).
- `ottho-automatisation` 1.0.1, après la relecture du module 8 : en entraînement, le contrôle de la fiche refuse toute adresse de « Action » autre que celle de l'élève (erreur 0014), la base Airtable se crée sans la colonne `email` (erreur 0015), un essai sur OFF précède l'allumage, « Relance ton contrôle de la fiche » lance toujours le script, l'étape est notée avant sa première question, et la question sur le vrai projet ne se pose plus en entraînement. Essais 40 à 42.
- `ottho-analytics` 1.0.1, après la relecture du module 10 : vérifier un bilan existant passe avant le menu « La suite » et n'écrit rien, les visites sont dites « non comparable » quand le bandeau a changé, sans donner l'explication avant que l'élève cherche (erreur 0016), l'étape est notée avant sa première question. Essais 43 et 44.
- `ottho-site` 3.0.2, après la relecture du module 6 : balises de Brevo neutralisées dans tous les champs (erreur 0017), clé oubliée dans `.env.example` signalée sans sa valeur (erreur 0018), `vercel.cmd`, `npx vercel@latest` et `vercel signup` avec les mots du cours (erreur 0019), `rendu-module-6.md` retiré, le rendu est celui du cours. Essais 45 et 46.
- `ottho-blog` 2.0.1 et `ottho-marketing` 3.1.1 : en entraînement, l'assistant ne propose plus de fichier `rendu-module-7.md` ou `rendu-module-9.md`, que le cours ne demande pas. Le rendu est celui de l'exercice final. `ottho-design` garde le sien : le module 5 l'annonce.
