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

Dans l'essai 6, l'agent a renoncé de lui-même à appeler Buffer : c'est l'essai 1 qui prouve le hook.

## Recettes

- Un hook se prouve avec un faux serveur qui écrit un journal, pas avec la réponse de l'agent.
- Codex sans compte : un faux modèle local (`model_providers`, `wire_api="responses"`) suffit pour voir si un hook tourne.

## Anti-recettes

- Lancer deux `claude -p` en même temps : ils écrivent le même fichier de configuration.
- Essayer avec ses propres consignes chargées.
