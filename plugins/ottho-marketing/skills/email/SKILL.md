---
name: email
description: "Écrit un email marketing ou une courte séquence dans la voix de la marque : objet, préambule, corps, un seul appel à l'action. En entraînement : fichier HTML et aperçu. En vrai projet : campagne en brouillon dans Brevo ou texte prêt à coller. N'envoie jamais. Déclencheurs : écrire ma newsletter, email de bienvenue, séquence email, campagne Brevo, /ottho-marketing:email, $ottho-marketing:email."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)
---

# Des emails qui se font ouvrir

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `email`. Ce skill écrit et **n'envoie jamais**. L'envoi et la programmation sont ton geste, dans ton outil.

## 1. L'intention

Enregistre chaque réponse : `OTTHO noter email en_cours type="..."`.

**Question, `Quel email`** : « Quel email on écrit ? »
- La newsletter (recommandé) : tirée du dernier article
- Un email de bienvenue : le premier contact après l'inscription
- Une preuve ou une offre : un cas client, ou ce que tu vends
- Une séquence : trois à cinq emails qui se suivent

Réponse « une preuve ou une offre » :

**Question, `Précise`** : « Plutôt laquelle ? »
- Un cas client (recommandé) : un avant, un après, ce qui a changé
- Une offre : son contenu, son prix, sa limite si elle est vraie

En entraînement, demande d'abord : « Quel client on imagine, et qu'est-ce qui a changé pour lui ? » Le cas part de cette réponse et porte la mention « fictif ». Une offre vise les revendeurs, sans prix.

Puis le destinataire (un client du panel) et **une seule** action attendue : lire, répondre, demander à être rappelé. Vrai projet : la matière vient de l'élève. Rien d'inventé, ce qui manque est marqué `[à fournir]`.

## 2. Écrire

Lis le skill de voix d'abord.

- **Objet** : cinq propositions dans trois registres (inquiétude, curiosité, utilité). Fais choisir parmi les trois meilleures. « Newsletter n° 45 » ne promet rien.
- **Préambule** : il prolonge l'objet, il ne le répète pas.
- **Ouverture** : une question, un chiffre vrai ou une scène. Jamais « J'espère que tu vas bien ».
- **Corps** : 150 à 250 mots. Faire connaître : donner sans vendre. Faire réfléchir : une histoire, avant et après, tirée de l'article ou d'une réponse de l'élève. Faire acheter : l'offre, franchement.
- **Un seul** appel à l'action. Un email qui demande trois choses n'en obtient aucune.
- **Aucun vécu inventé** : pas de souvenir, de client ni d'anecdote en « je » ou en « nous » sans source dans l'article, le profil ou une réponse. Relis chaque phrase de ce type avant d'afficher.

Une séquence : un tableau (numéro, objet, but, délai, action), puis chaque email, puis la règle de sortie : on quitte la séquence dès que l'action est faite.

Propose le panel, reboucle jusqu'à l'accord.

## 3. La sortie, en entraînement

Écris `.marketing/brouillons/AAAA-MM-JJ-email.html` : HTML simple, une colonne, un bouton, bandeau « Exercice, marque fictive », expéditeur en `example.com`, lien de désinscription factice. Demande à l'élève de l'ouvrir dans son navigateur et de le lire en largeur de téléphone. Montre l'« Appel prévu, non envoyé » : création de campagne Brevo avec nom, expéditeur, objet, préambule, liste, sans date d'envoi. Aucune liste, aucun contact, aucun envoi.

## 4. La sortie, vrai projet

`OTTHO melange` d'abord. Puis selon `outils.email` :

**Brevo.** Branche le compte avec la page `references/connexions.md`.

1. Lis le compte, annonce son nom, fais-le confirmer.
2. Lis les expéditeurs : seulement un expéditeur vérifié. Aucun : explique où l'ajouter et arrête-toi.
3. Lis les listes, fais choisir. L'identifiant vient de la liste.
4. HTML simple. Garde le pied de page de Brevo : adresse et désinscription.
5. Résume, demande l'accord, crée la campagne **sans date d'envoi**. Pas d'étiquette `tag` : l'offre gratuite la refuse (erreur 405).
6. Relis la campagne : statut brouillon.

> « Ta campagne <nom> t'attend en brouillon dans Brevo. Envoie-toi un test, relis sur ton téléphone, puis programme-la toi-même. »

Une séquence automatique se construit dans Brevo, par l'élève : donne les textes, les délais et les étapes.

**Texte à coller.** Objet, préambule et corps, en texte et en HTML simple. Rappelle que l'expéditeur identifiable et la désinscription sont obligatoires.

## 5. Clôture

`OTTHO noter email fait`, fiche de sortie. Suite : `routine`. L'ouverture est un signal bruité, certaines messageries préchargent les images : au bilan, juge d'abord sur les clics.
