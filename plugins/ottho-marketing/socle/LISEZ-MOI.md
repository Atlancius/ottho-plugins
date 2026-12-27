# Socle commun

Ce dossier est **copié** dans chaque plugin par `node outils/synchroniser-socle.mjs`. Ne modifie jamais une copie : change `socle/` à la racine du dépôt, relance la commande, puis `node tests/check.mjs`.

| Fichier | Rôle |
|---|---|
| `assistant.md` | comment mener un assistant à questions, lu par tous les skills |
| `profil.md` | le profil du dossier : champs, règles, commandes |
| `profil.schema.json` | les champs et valeurs admis |
| `natura-fizz.json`, `natura-fizz.md` | le cas fictif préchargé |
| `ottho.mjs` | lit et écrit profil et avancement, cherche les mélanges |
| `garde-fou.mjs`, `mode.mjs` | refusent publication, envoi, planification et dépense en entraînement |
| `hooks-claude.json`, `hooks-codex.json` | branchent le garde-fou |
