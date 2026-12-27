# Construire et essayer

Une partie par outil. Résume et demande l'accord avant toute création dans un compte.

## Airtable

**Brancher.** Aucun outil Airtable dans la session : `claude mcp add --transport http --scope user airtable https://mcp.airtable.com/mcp`, puis `/mcp`, `airtable`, se connecter. Dans Codex : `codex mcp add airtable --url https://mcp.airtable.com/mcp`. L'élève préfère ne pas brancher : écris l'appel prévu dans la fiche.

**En entraînement**, dans l'ordre :

1. **Le compte.** Liste les espaces de travail, nomme celui que tu vas utiliser, fais confirmer.
2. **La base.** Cherche « Natura Fizz (exercice) ». Elle existe : réutilise-la. Sinon crée-la. Il lui faut une table « Prospects » : les colonnes de `donnees/prospects-FICTIF.csv` **sauf `email`**, plus une date « derniere_alerte ». **Aucune adresse de prospect n'entre dans la base : elle sait envoyer des emails.** L'alerte n'en a pas besoin. Une table « Prospects » existe déjà avec une colonne `email` : dis-le, et fais supprimer la colonne par l'élève avant de continuer. Dix fiches au plus par appel. **Le doublon se règle ici, avant l'essai** : une seule fiche est créée pour cette personne, selon la décision notée dans la fiche, avec les deux notes réunies. Le fichier CSV ne change pas.
3. **La vue** « Devis de plus de 7 jours » : statut égal à « devis envoyé » et `jours_depuis_contact` supérieur à 7. Crée-la avec l'outil Airtable qui crée les vues, ses deux filtres compris. L'outil manque ou refuse : l'élève pose les deux filtres à la main. **Dans les deux cas, l'élève ouvre la vue et compte les fiches**, puis compare avec la prévision de la fiche.
4. **L'automatisation** « Relance des devis (exercice) ». Lis d'abord les instructions de création données par le serveur Airtable. Déclencheur : une fiche entre dans la vue. Première action : un email à `personne.email_exercice`, et à personne d'autre, avec le nom du lieu et le nombre de jours. Deuxième action : la date dans « derniere_alerte ». **Avant l'appel, l'adresse est dans le profil** : `personne.email_exercice` vide, ou différente de celle du compte Airtable, demande-la à l'élève et note-la d'abord. Sans elle, le garde-fou refuse l'automatisation, même adressée à l'élève. Il ne veut pas la donner : écris l'« Appel prévu, non envoyé ». **Relis ensuite `to`, `cc` et `bcc`.** Une adresse autre que celle du compte Airtable peut être refusée par l'offre gratuite : préviens-le.
5. **La contre-épreuve.** L'interrupteur est sur OFF. Prends une fiche « devis envoyé » restée hors de la vue : ce sera la fiche d'essai. Passe `jours_depuis_contact` à 8 : elle entre dans la vue. Attends deux minutes : aucun email, et « derniere_alerte » reste vide. Remets sa valeur de départ : elle sort de la vue. Un email est parti : arrête-toi et cherche ce qui est allumé.
6. **L'élève allume** : dans Airtable, onglet Automations, l'interrupteur à côté du nom passe sur ON.
7. **L'essai.** Les fiches déjà dans la vue ne déclenchent rien. Reprends la fiche d'essai, passe `jours_depuis_contact` à 8. Attendu : un email, un seul, chez l'élève. Remets ensuite la valeur de départ.
8. **La preuve** : l'historique des exécutions, lu avec l'outil Airtable, et l'email reçu, confirmé par l'élève. L'historique ne montre que les vrais passages, interrupteur sur ON : un essai fait avec les boutons de test n'y apparaît pas.
9. **L'arrêt** : l'élève remet l'interrupteur sur OFF. Relis l'automatisation avec l'outil : l'état doit dire qu'elle n'est plus déployée.

Le bouton « Run test » d'Airtable envoie un vrai email. « Generate a preview » n'envoie rien.

**En vrai projet** : même ordre, avec la base de l'élève. Commence par une vue qui ne contient qu'une fiche d'essai à son nom. Le premier destinataire est toujours l'élève. Un message vers un client reste un brouillon ou une alerte « à relancer ».

**Un nombre de jours saisi à la main n'augmente pas tout seul** : la relance ne partirait jamais. Il faut une colonne avec la date du dernier contact, et une colonne formule : `DATETIME_DIFF(TODAY(), {dernier_contact}, 'days')`. La vue filtre sur cette formule. Airtable la recalcule à l'ouverture de la base, et environ toutes les heures quand elle est fermée et qu'une automatisation dépend de la date. Dans l'exercice, le nombre est figé exprès : c'est l'élève qui le change pour déclencher l'essai.

Sources, lues le 27 décembre 2026 : `https://support.airtable.com/articles/3199652922-managing-airtable-automations`, `https://support.airtable.com/articles/7330071120-airtable-formula-field-functions-reference`

## Tâche planifiée locale

Écris le prompt dans `automatisations/taches/<nom>.md`, en cinq blocs : le but, les fichiers à lire, ce qu'il faut écrire et où, ce qui est interdit, quoi faire si une donnée manque. Personne ne sera là pour répondre : aucune question dans le prompt. Le mot BROUILLON y figure si un texte est destiné à quelqu'un.

**En entraînement** : joue le prompt une fois, maintenant, à la main. Vérifie le fichier produit. Aucune tâche n'est créée : montre les valeurs à saisir dans un bloc « Appel prévu, non envoyé ».

**En vrai projet**, après l'accord, dans une session locale de Claude Desktop : crée la tâche avec l'outil de tâches planifiées, sur le dossier du projet, avec le prompt « Lis automatisations/taches/<nom>.md et suis-le à la lettre. ». Sans cet outil, à la main :

1. Onglet Code, « Scheduled » dans la barre latérale, « New task ». Selon la version, l'entrée s'appelle « Routines ».
2. Nom, et la même phrase en instructions.
3. Advanced settings, General : « Only on this computer », puis le dossier. Dans l'autre formulaire, choisis « Local ».
4. Trigger : Weekly, le jour et l'heure.
5. Mode de permission : « Accept edits ».
6. Create, puis **Run now**. L'élève répond aux demandes d'autorisation de ce premier passage.

Preuve : le fichier produit et la ligne dans « History ». Arrêt : page de la tâche, Status, Paused.

## Brevo

**En entraînement** : rien n'est créé, aucun contact n'est importé. Écris dans la fiche l'« Appel prévu, non envoyé » : le déclencheur, le délai, l'email (objet et texte), la condition de sortie. Pas d'essai réel : `OTTHO noter essai saute`.

**En vrai projet** : le compte est nommé et confirmé. L'expéditeur vient de la liste rendue par Brevo. Crée le scénario **en brouillon**. L'essai se fait avec une liste d'une seule personne, l'élève. C'est lui qui active, dans Brevo. Preuve : l'email reçu et le compteur du scénario. Arrêt : mettre en pause, puis vérifier s'il reste des contacts à l'intérieur.

## À la main

Rien à construire. Propose une aide plus légère : une réponse type, une liste à cocher, ou un skill que l'élève lance quand il en a besoin.
