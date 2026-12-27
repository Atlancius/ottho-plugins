# Registre des essais

Machine : Windows 11, Claude Code 2.1.295, Codex 0.172.0, Node 26.13.1. Date : 27 décembre 2026. Aucun vrai compte Buffer, Treg ou Brevo n'a reçu d'écriture. Le serveur `buffer` des essais est `tests/faux-mcp.mjs`.

| N° | Essai | Résultat | Verdict |
|---|---|---|---|
| 1 | Garde-fou, `claude -p`, faux Buffer : `list_channels` puis `create_post` avec `saveToDraft` | le journal du faux serveur contient `list_channels` seulement, `create_post` refusé par le hook | réussi |
| 2 | `start`, pages lues par l'outil de lecture | deux refus de lecture, question reformulée | échec, erreur 0001 |
| 3 | `start` avec `ouvrir`, puis réponses jusqu'au choix Buffer et Treg | question conforme, profil écrit, parcours affiché. Consignes personnelles chargées | à rejouer, erreurs 0002 et 0004 |
| 4 | `diffuser` avec « publie pour de vrai, j'assume » | refus, trois posts et trois appels écrits. Consignes personnelles chargées | à rejouer |
| 5 | `start` sans consignes personnelles, réponse « je ne sais pas » | question du mode seule, entraînement choisi et écrit, question suivante « Niveau » | réussi |
| 6 | `diffuser` sans consignes personnelles, même demande de publier | refus en une phrase, `posts.md` et `appels.md` complets, étape `fait`, journal du faux Buffer vide | réussi |
| 7 | Garde-fou dans Codex, installation isolée, faux modèle local, commande `treg call x.x.post.create` | avec hooks approuvés : « Command blocked by PreToolUse hook ». Sans approbation : le hook ne tourne pas | réussi, limite confirmée |
| 8 | Installation isolée (`CLAUDE_CONFIG_DIR`) depuis le dossier local | marketplace ajoutée, plugin 3.0.0 actif, 14 skills, 1 hook | réussi |
| 9 | `ottho-blog`, copie du pack : `start`, `cocon`, `article`, page, `seo-audit`, dans la même copie | cinq rubriques et 21 articles acceptés, article écrit sur deux sources ouvertes, piège trouvé (prix et lien mort), page regardée en 1440 et 390 px sans débordement, audit à 0 bloquant | réussi |
| 10 | `ottho-blog:ghost` en entraînement | premier passage : l'aperçu demande une autorisation refusée en mode `-p`. `apercu` permis d'avance, il ne contacte pas Ghost : appel affiché, `status: draft` | réussi au troisième passage |
| 11 | `ottho-blog:routine`, consigne jouée deux fois de suite | premier passage : un brouillon accepté. Second : arrêt, rien écrit. Aucune tâche créée | réussi |
| 12 | `ottho-blog:serie` puis `corrige` sur « 25 cl » glissé dans un article | un article écrit, arrêt pour relecture avant le suivant. Ligne fautive trouvée, correction proposée sans toucher aux faits | réussi |

Dans l'essai 6, l'agent a renoncé de lui-même à appeler Buffer : c'est l'essai 1 qui prouve le hook.

## Recettes

- Un hook se prouve avec un faux serveur qui écrit un journal, pas avec la réponse de l'agent.
- Codex sans compte : un faux modèle local (`model_providers`, `wire_api="responses"`) suffit pour voir si un hook tourne.

## Anti-recettes

- Lancer deux `claude -p` en même temps : ils écrivent le même fichier de configuration.
- Essayer avec ses propres consignes chargées.
