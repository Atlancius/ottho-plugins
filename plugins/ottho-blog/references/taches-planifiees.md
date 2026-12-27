# Planifier sur ton ordinateur (Claude Desktop)

Vérifié le 27 décembre 2026 : https://code.claude.com/docs/en/desktop-scheduled-tasks. **Vrai projet seulement** : en entraînement, le prompt se joue à la main.

## Pourquoi en local

Une tâche locale lit ton dossier et tes plugins. Contrepartie : Claude Desktop ouvert, ordinateur éveillé. Un passage manqué est rattrapé une seule fois au réveil, s'il date de moins de sept jours.

## Créer la tâche

**Depuis une session locale de Claude Desktop**, l'outil de tâches planifiées est présent : après l'accord de l'élève, crée la tâche avec un nom court, le prompt « Lis blog/routine/article.md et suis-le à la lettre. », le dossier du projet et l'horaire. L'horaire est en heure locale : `0 8 * * 1` pour lundi 8 h.

**Sinon, à la main** :

1. Onglet Code, « Scheduled » dans la barre latérale, puis « New task ». Selon la version, l'entrée s'appelle « Routines ».
2. « Set up manually ». Nom, puis la même phrase que ci-dessus.
3. Advanced settings, General : « Only on this computer », puis le dossier du projet.
4. Trigger : Weekly, le jour et l'heure.
5. Mode de permission : « Accept edits », pour que la tâche puisse écrire ses fichiers.
6. Create, puis **Run now**.

Pendant ce premier passage, choisis « toujours autoriser » pour les deux outils du plugin, `ottho.mjs` et `blog.mjs`. **Jamais pour `ghost.mjs`** : la routine n'en a pas besoin.

Le prompt vit dans un fichier du projet : tu le corriges sans rouvrir la tâche.

## Codex

Une automatisation planifiée de l'application Codex, sur le dossier du projet, avec la même phrase.

## Arrêter

Page de la tâche : Status, Paused. Ou Delete.
