# 0001. Un dépôt, une adresse, plusieurs plugins

Date : 2026-12-27. Statut : acceptée.

## Contexte

La formation utilise six plugins. L'élève ne doit ajouter qu'une adresse. `ottho-marketing` 2.0.1 est déjà distribué depuis `Atlancius/ottho-marketing`, et ces installations doivent continuer de marcher.

## Options

1. **Déplacer Marketing dans ce dépôt**, source relative `./plugins/ottho-marketing`.
2. **Référencer l'ancien dépôt** depuis cette marketplace. C'est permis (sources `github`, `url`, `git-subdir`).
3. **Un seul plugin** avec toutes les commandes.

## Décision

Option 1. L'ancien dépôt n'est pas touché : il sert toujours la 2.0.1 à ceux qui l'ont.

## Pourquoi

- Le socle est copié dans chaque plugin (décision 0002). Avec l'option 2, il faudrait le synchroniser et le tester entre deux dépôts.
- Une correction du garde-fou part en un seul commit pour tous les plugins.
- L'option 3 charge plus de quarante commandes, avec des noms en double (`start`, `seo-audit`, `corrige`).

## Conséquences

- L'élève déjà équipé retire l'ancien plugin avant d'installer le nouveau : deux plugins du même nom, et les hooks de l'un ne sont pas chargés. Le README le dit.
- La version passe à 3.0.0. L'avancement de la version 2 est repris.
- Possible plus tard, **non fait** : faire pointer l'ancienne marketplace vers ce dépôt par `git-subdir`, pour mettre à jour les anciennes installations.
