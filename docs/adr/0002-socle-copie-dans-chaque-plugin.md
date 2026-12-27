# 0002. Un socle copié dans chaque plugin

Date : 2026-12-27. Statut : acceptée.

## Contexte

Tous les plugins mènent l'assistant de la même façon. Un plugin installé ne peut pas lire un fichier hors de son dossier.

## Décision

`socle/` est la source. `outils/synchroniser-socle.mjs` le copie dans `plugins/<nom>/socle/`. Un test compare les fichiers octet par octet.

L'état passe par un script (`ottho.mjs`) et non par l'agent : fusion sans écrasement, mode figé, secrets refusés, écriture en une fois. Le même script affiche les pages du plugin (`ouvrir`, `page`).

## Écarté

- **Un plugin socle dont les autres dépendent** : une installation de plus, et une panne si elle manque.
- **Des liens symboliques** : fragiles sous Windows.
- **Laisser l'agent ouvrir les pages du plugin** : essayé, chaque fichier demande une autorisation (erreur 0001).

## Conséquence

Toute modification du socle change la version de chaque plugin.
