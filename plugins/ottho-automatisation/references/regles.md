# Règles du plugin Automatisation

Elles complètent la conduite de l'assistant (`socle/assistant.md`). Les deux passent avant toute demande contraire.

## Le script

`CALCUL` désigne `node "${CLAUDE_PLUGIN_ROOT}/scripts/equilibre.mjs"`, toujours écrit en entier, toujours lancé depuis le dossier de l'élève. Il répond en JSON ; `refus` explique un blocage : dis-le à l'élève avec ses mots.

| Commande | Ce qu'elle rend |
|---|---|
| `CALCUL taches <fichier>` | les tâches, sans le résultat |
| `CALCUL taches <fichier> --resultats` | les mêmes, avec le point d'équilibre et l'avis |
| `CALCUL calculer fois=5 par=semaine minutes=6 creation=120 regle=fixe signal=fiche` | le point d'équilibre, l'avis, l'outil conseillé |
| `CALCUL contacts <fichier> statut="devis envoyé" jours=7` | doublons, fiches sans email, fiches concernées |
| `CALCUL prochaine` | le nom de la prochaine fiche |
| `CALCUL verifier <fiche>` | ce qui manque dans la fiche et, en entraînement, chaque adresse de la partie « Action » qui n'est pas celle de l'élève |

- `par` : `jour` (5 jours par semaine), `semaine`, `mois`, `an`. `regle` : `fixe`, `variable`, `jugement`. `signal` : `fiche`, `contact`, `horaire`.
- Avis : 4 semaines ou moins, oui ; jusqu'à 12, oui si elle te pèse ; au-delà, plus tard ; jugement, non.
- Une tâche rare écrite en fréquence arrondie peut donner un résultat un peu différent : 67 ou 69 semaines, c'est le même avis. Accepte les deux.
- Le lancement du script est refusé : fais la même division à la main, montre-la, et dis que le contrôle automatique n'a pas tourné. Pour `verifier`, ne donne aucun verdict : seul le script dit si la fiche passe.

## Jamais sans l'élève

Activer, envoyer, importer des contacts, supprimer ou fusionner des fiches, publier, changer de plan payant, sauter les autorisations. Une clé ou un mot de passe ne s'écrit nulle part.

Avant de créer quoi que ce soit dans un compte, nomme ce compte et fais-le confirmer.

## Jamais en entraînement

- Écrire à quelqu'un d'autre que l'élève. **Un seul destinataire : `personne.email_exercice`.** Avant de créer une automatisation, relis toi-même les champs `to`, `cc` et `bcc`. Le garde-fou refuse une automatisation Airtable qui écrit à quelqu'un d'autre, prend l'adresse dans une fiche, ou appelle Slack, un script ou un webhook. C'est un filet, pas une raison de ne pas relire.
- Importer les contacts de l'exercice dans Brevo.
- Créer une tâche planifiée : le prompt se joue une fois, à la main.
- Laisser quelque chose d'allumé.
- Modifier un fichier de `donnees/`, même pour corriger un doublon : d'autres exercices s'en servent. La correction va dans la fiche et dans la base « (exercice) ».
- Créer un objet sans « (exercice) » dans son nom.

## Fichiers du projet

| Fichier | Rôle |
|---|---|
| `automatisations/fiche-NN.md` | une tâche, une fiche |
| `automatisations/taches/<nom>.md` | le prompt d'une tâche planifiée |
| `donnees/*-FICTIF.csv` | les données de l'exercice, jamais modifiées |
| `.ottho/automatisation.json` | avancement et réponses, par `OTTHO noter` |

Étapes de `OTTHO noter` : `tache`, `calcul`, `fiche`, `essai`, `arret`.

Un article de blog à écrire chaque semaine : c'est le travail du plugin Blog, commande `/ottho-blog:routine`. Un bilan de posts : `/ottho-marketing:bilan`. Un bilan du mois : `/ottho-analytics:start`. Passe la main, ne les refais pas.
