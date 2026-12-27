# Planifier sur ton ordinateur (Claude Desktop)

Vérifié dans la documentation le 27 décembre 2026. **Vrai projet seulement** : en entraînement, le prompt se joue une fois à la main.

## Pourquoi en local

Une tâche locale lit ton dossier, tes skills et tes serveurs MCP. Une tâche cloud démarre sur une copie neuve, sans aucun de tes fichiers : elle n'est utile que si tout ton projet vit dans un dépôt GitHub et que tes services sont des connecteurs claude.ai. Présente-la comme une option avancée.

Contrepartie : Claude Desktop doit être ouvert et l'ordinateur éveillé. Une exécution manquée est rattrapée une fois au réveil, dans les sept jours.

## Créer la tâche

**Depuis une session locale de Claude Desktop**, l'outil de tâches planifiées est présent : après l'accord de l'élève, crée la tâche avec un identifiant court, le prompt « Lis .marketing/taches/<fichier>.md et suis-le à la lettre. », le dossier du projet et l'horaire. L'expression cron est en heure locale : `0 8 * * 2` pour mardi 8 h.

**Sinon, à la main** :

1. Onglet Code, « Scheduled » dans la barre latérale, puis « New task ». Selon la version, l'entrée s'appelle « Routines ».
2. Nom et instructions : la même phrase que ci-dessus.
3. Advanced settings, General : « Only on this computer », puis choisis le dossier du projet. Dans l'autre formulaire, choisis « Local ».
4. Trigger : Weekly, le jour et l'heure.
5. Mode de permission : « Accept edits », pour que la tâche puisse écrire ses fichiers.
6. Create, puis **Run now**.

Pendant ce premier passage, autorise les outils utiles un par un. **N'autorise jamais « toujours » l'outil `call` de Treg** : il publie aussi.

Garder le prompt dans un fichier du projet permet de le corriger sans rouvrir la tâche.

## Codex

Une automatisation planifiée de l'application Codex, sur le dossier du projet, avec la même phrase. Le garde-fou du plugin n'y agit qu'après ton accord dans `/hooks`.

## Arrêter

Page de la tâche : Status, Paused. Ou Delete.
