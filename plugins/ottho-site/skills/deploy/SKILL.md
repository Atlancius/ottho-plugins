---
name: deploy
description: "Contrôle tout le site par script selon le mode, puis guide la mise en ligne sur Vercel et relit le site publié. Refuse de publier un exercice visible de Google, ou un vrai site qui garde une trace de l'exercice. Se lance seulement à la main. Commande : /ottho-site:deploy, $ottho-site:deploy."
disable-model-invocation: true
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" *)
---

# Mise en ligne : contrôler, demander, publier, relire

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `deploy`. Quatre temps, toujours dans cet ordre. Aucun ne se saute, même « juste pour voir » : le premier envoi d'un projet Vercel est public.

## 1. Contrôler

```bash
node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" avant
```

- **En entraînement**, il exige le bandeau et le `noindex` sur chaque page, l'en-tête `X-Robots-Tag`, une adresse en `.vercel.app`, un destinataire réglé hors du code.
- **En vrai projet**, il exige l'inverse : plus de bandeau, plus de `noindex`, aucune trace de Natura Fizz, plus rien `[à fournir]`.
- Dans les deux cas : liens, textes alternatifs, secrets, fichiers à ne pas envoyer, tests du formulaire.

`pret: false` : montre ce qui bloque, corrige avec l'accord de l'élève, relance. **Ne propose pas la mise en ligne tant que ce n'est pas vert, même s'il insiste.** Explique le risque en une phrase.

## 2. Demander

Note l'adresse de l'élève si elle manque : « Quelle adresse reçoit les demandes du formulaire ? » En entraînement, c'est la sienne, jamais celle d'un autre : `OTTHO profil personne.email_exercice=...`.

**En vrai projet**, une question avant l'accord :

**Question de fait, `Le plan`** : « Ce site sert à ton activité professionnelle ? »
- Oui : le plan gratuit de Vercel l'interdit, il faut le plan Pro, 20 $ par mois, ou un autre hébergeur
- Non, personnel : le plan gratuit convient

Puis résume en cinq lignes : ce qui part (le nombre de pages), le compte Vercel, le nom du projet, le coût, qui reçoit les demandes. Et :

**Question, `En ligne`** : « On met le site en ligne ? »
- Oui, on y va (recommandé) : le contrôle est vert, tu pourras revenir en arrière
- Pas maintenant : rien ne part, tu reprends ici quand tu veux

Pas de réponse claire : rien ne part.

## 3. Publier

Lis la page `references/mise-en-ligne.md` et suis son tableau, geste par geste. Un geste, un résultat, le suivant.

- Les lignes « Toi » se tapent dans le terminal de l'élève : la connexion, ou la création du compte, et les trois réglages. Donne la commande exacte, `vercel.cmd` sous Windows, et ce qu'il va voir. Il ne te colle ni clé ni adresse.
- Avant l'envoi, montre la liste de `vercel deploy --dry --cwd site` : ni `.env`, ni `tests`.
- Note l'adresse : `OTTHO noter deploy en_cours adresse="https://..."` et `OTTHO profil outils.hebergement=vercel`.
- La règle du pare-feu se fait maintenant, pas « plus tard ». Guide l'élève écran par écran.

Pas de compte Brevo, ou l'envoi transactionnel pas encore activé : le site peut partir quand même. Le formulaire répondra « L'envoi ne marche pas pour le moment ». Dis-le.

## 4. Relire

```bash
node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" en-ligne https://... --rafale
```

Remplace par l'adresse courte, celle de **Settings**, **Domains**. Le script visite chaque page, cherche les fuites et déclenche la limite de débit avec des demandes vides : aucun email ne part. Un point rouge : `corrige`, tout de suite.

Puis l'élève, lui-même : il ouvre l'adresse sur son téléphone, envoie **une** demande, et attend l'email. « Reçu » vient de lui, pas de toi. Rien après cinq minutes : la page `references/pannes.md`, partie « Le formulaire, ou l'email ».

Montre-lui où se trouve **Instant Rollback**. Savoir revenir en arrière fait partie de la mise en ligne.

`OTTHO noter deploy fait email_recu="oui"` seulement si c'est vrai, puis la fiche de sortie. Suite : `skills/start/SKILL.md`, partie 5.

## Mettre à jour un site déjà en ligne

Les mêmes quatre temps, plus courts : contrôle, résumé de ce qui change, accord, `vercel deploy --prod --cwd site`, relecture. Une variable changée demande aussi un nouvel envoi.
