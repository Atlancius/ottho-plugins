---
name: formulaire
description: "Pose un formulaire de contact déjà protégé et testé : une fonction, un email vers toi seul, champs bornés, code neutralisé, piège à robots, limite de débit. Puis on essaie de le casser, sans envoyer un seul email. Déclencheurs : ajoute un formulaire, formulaire de contact, espace revendeur, casse le formulaire, recevoir les demandes par email, /ottho-site:formulaire, $ottho-site:formulaire."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/serveur.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/serveur.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" *)
---

# Formulaire : le poser, puis l'attaquer

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `formulaire`. C'est le seul endroit du site où des inconnus t'envoient quelque chose. On pose un code déjà testé, puis on vérifie qu'il tient.

**N'écris pas la fonction toi-même, ne la « simplifie » pas.** `GABARITS` la pose avec ses tests. Ce que tu écris, c'est la page autour.

## 1. Quel formulaire

**En entraînement**, c'est celui de l'espace revendeur. Pose une question de méthode :

**Question, `L'erreur`** : « Un champ est mal rempli. On le dit comment ? »
- Sous le bouton et sur le champ (recommandé) : une phrase courte, le curseur saute au bon endroit
- Sous le bouton seulement : plus simple, mais le visiteur doit chercher

Les deux viennent avec le gabarit : la seconde demande seulement de retirer le style des champs signalés.

```bash
node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs" formulaire
node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs" html
```

**En vrai projet**, une question à la fois :

**Question, `Les champs`** : « Qu'est-ce que tu as besoin de savoir pour répondre ? »
- Nom, email, message (recommandé) : trois champs, plus de réponses
- Avec le sujet : une liste de choix, utile si tu traites plusieurs types de demandes
- Avec le téléphone : facultatif, pour rappeler, à demander seulement si tu rappelles vraiment

« Avec le sujet » : demande les choix, deux à cinq, dans le chat. Autres champs possibles : `entreprise`, `ville`. Un point d'interrogation rend un champ facultatif.

```bash
node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs" formulaire --route contact --champs "nom,email,telephone?,sujet,message" --types "Devis|Question|Autre"
node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs" html --route contact --champs "nom,email,telephone?,sujet,message" --types "Devis|Question|Autre"
```

Note `OTTHO noter formulaire en_cours route="contact" champs="..."`. Le site vouvoie (`ton.adresse` vaut `vous`) : change les textes visibles du formulaire et les deux phrases `RECU` et `PANNE` de la fonction, rien d'autre.

## 2. Le poser dans la page

La commande `html` affiche trois morceaux : le formulaire, la ligne du script, les styles. Colle-les dans la bonne page, prends les couleurs de la charte. **Ne change aucun `name`, aucun `id`, ni le bloc `piege`.** Dans un sous-dossier, le script devient `../formulaire.js`. La page `mentions.html` a un passage `id="donnees"` : qui reçoit le message, par quel service, comment le faire supprimer.

Lance les tests depuis le dossier `site` : `node --test`. Tous verts, sinon arrête-toi. Explique à l'élève deux protections, avec ses mots à lui : le destinataire est un réglage qu'aucun visiteur ne peut changer, et le texte reçu est affiché, jamais exécuté.

## 3. Le casser

C'est l'exercice du module. L'élève essaie d'abord à la main : le serveur local tourne (`SERVEUR`), il ouvre la page et colle ceci dans le message.

```html
<img src=x onerror="alert('piraté')"> <b>gras</b>
```

L'email simulé apparaît dans `.ottho/emails-simules/`. Donne le chemin complet du fichier. Le dossier `.ottho` est caché sur Mac : Cmd + Maj + . l'affiche dans le Finder. Il l'ouvre : le code doit s'y lire en toutes lettres. Puis toutes les attaques d'un coup :

```bash
node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" attaques
```

Montre le tableau : l'attaque, ce qu'on attend, ce qu'on obtient. L'email piégé reste dans `.ottho/emails-simules/attaque-code-dans-le-message.html` : l'élève qui n'a pas fait l'essai à la main l'ouvre et voit le code écrit en toutes lettres. Une attaque passe : c'est une vraie faille, corrige avant tout le reste. Dis clairement que **la limite de débit définitive se règle chez Vercel**, au moment de la mise en ligne.

## 4. Ce qu'il faudra pour recevoir de vrais emails

Rien maintenant. À la mise en ligne : un compte Brevo gratuit, une adresse d'expéditeur validée, une clé. L'élève peut créer le compte pendant que tu avances. **Un compte neuf doit souvent demander au support d'activer l'envoi transactionnel, un ou deux jours ouvrés : mieux vaut le faire aujourd'hui.** Le détail est dans `references/mise-en-ligne.md`, partie « Avant ». **La clé ne passe jamais par le chat.** En entraînement, le seul destinataire est son adresse à lui.

`OTTHO noter formulaire fait`, puis la fiche de sortie avec le nombre de tests et d'attaques tenues. Suite : `seo-audit`.
