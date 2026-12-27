# Rapport : socle et plugin Marketing

27 décembre 2026. Dépôt local, sans remote, rien de publié.

## Livré

- `socle/` : assistant, profil et schéma, outil d'état `ottho.mjs`, garde-fou, cas Natura Fizz. Copié dans chaque plugin par `outils/synchroniser-socle.mjs`.
- `plugins/ottho-marketing/` 3.0.0 : 14 skills, 7 pages de référence.
- `plugins/_modele/` : point de départ des cinq autres plugins.
- `tests/check.mjs` : un seul contrôle pour tout.

## Prouvé

| Preuve | Résultat |
|---|---|
| `node tests/check.mjs` | tous les contrôles réussis, dont 82 cas du garde-fou en entraînement |
| `claude plugin validate`, marketplace et plugin | `Validation passed` |
| Installation isolée, Claude Code et Codex | plugin 3.0.0 actif, 14 skills |
| Hook dans Claude Code | `create_post` refusé, `list_channels` passe |
| Hook dans Codex sous Windows | refuse après approbation, ne tourne pas sans |
| `start` et `diffuser` en `claude -p`, sans consignes personnelles | question du mode seule, profil écrit, brouillons écrits, rien envoyé |

Détail : [registre des essais](essais/REGISTRE-ESSAIS.md).

## Pas prouvé

- L'installation depuis GitHub : le dépôt n'est pas publié.
- L'affichage des menus `AskUserQuestion` : absent en `claude -p`, seule la version écrite a été vue.
- Un parcours entier des onze étapes. Joués : `start`, `diffuser`.
- La branche vrai projet avec de vrais comptes : Buffer, Treg, Brevo.
- La création d'une tâche planifiée dans Claude Desktop : suivie dans la documentation seulement.
- macOS et Linux.

## Pour ajouter un plugin

Suivre [CONTRIBUER.md](../CONTRIBUER.md). Trois points à ne pas manquer :

1. Un script qui publie ou envoie vérifie le mode avec `socle/mode.mjs` : le garde-fou ne lit pas les scripts.
2. Un email d'exercice réel demande d'abord l'adresse de l'élève et la note dans `personne.email_exercice`, sinon il est refusé.
3. Le déploiement Vercel n'est pas bloqué : le skill `deploy` porte lui-même la règle `.vercel.app` et `noindex`.
