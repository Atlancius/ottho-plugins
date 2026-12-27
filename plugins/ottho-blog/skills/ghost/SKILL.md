---
name: ghost
description: "Voie facultative pour un vrai blog : choix de l'hébergement Ghost, clé rangée hors du chat, test en lecture, puis dépôt d'un article en brouillon. Ne publie jamais et ne touche jamais un article en ligne. En entraînement, montre l'appel sans l'envoyer. Déclencheurs : connecte Ghost, envoie mon article dans Ghost, crée un blog Ghost, /ottho-blog:ghost, $ottho-blog:ghost."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/ghost.mjs" apercu *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/scripts/ghost.mjs" apercu *)
---

# Ghost : la connexion et le brouillon

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `ghost`. Lis la page : `OTTHO page references/ghost.md`. `GHOST apercu` passe sans question : il ne contacte pas Ghost. `GHOST tester` et `GHOST brouillon` demandent une autorisation à chaque fois : c'est normal, dis-le.

## 1. En entraînement

Aucun compte, aucune clé, aucun envoi. L'exercice est de lire l'appel :

1. `GHOST apercu <article>` sur l'article déjà écrit.
2. Affiche le résultat sous le titre « Appel prévu, non envoyé ».
3. Demande à l'élève de trouver le champ qui empêche la publication. Réponse : `status`, qui vaut `draft`.
4. Explique où irait la clé, et pourquoi elle ne passe jamais par le chat.

`OTTHO noter ghost fait`, fin. Le reste est pour un vrai projet.

## 2. L'hébergement

`GHOST tester` répond déjà : passe à la section 5.

**Question, `Ghost`** : « Où est ton blog Ghost ? »
- Je n'en ai pas encore (recommandé) : on compare les hébergements avant de payer quoi que ce soit
- J'en ai un, avec une clé Admin : on passe au test
- Finalement, en fichiers : 0 €, ton article devient une page de ton site

« Pas encore » : montre le tableau de la page `references/ghost.md`, fais ouvrir la page de prix. L'élève crée le compte, paie et installe lui-même. Reprends quand son blog s'ouvre dans un navigateur. Le nom de domaine peut attendre : l'adresse fournie suffit pour commencer.

« En fichiers » : `OTTHO profil outils.blog=fichiers --accord`, `OTTHO noter ghost saute`.

## 3. Avant les visiteurs

Fais poser le `noindex` d'installation. Garde le thème par défaut, Source : couleurs, logo et police se règlent dans Settings, Design. Un thème sur mesure est un autre chantier.

## 4. La clé

Guide l'élève pour créer l'intégration et ranger la clé dans `GHOST_ADMIN_KEY`, lui-même, hors du chat. Demande l'adresse du blog et écris-la dans `blog.json`, champ `url_publique`, sans barre finale. Fais redémarrer l'application, puis :

`OTTHO noter ghost en_cours cle_rangee="oui"`

## 5. Le test

`GHOST tester`. Il lit, il n'écrit rien dans Ghost. Annonce le nom du blog et le dernier article, et demande : « C'est bien ton blog ? » Un non : arrête tout, la clé est celle d'un autre.

Un refus : la réponse dit quoi corriger. Au bout de deux essais, lis la page `skills/corrige/SKILL.md`.

## 6. Déposer un brouillon

L'article a été montré en entier et accepté. Puis :

1. `OTTHO melange` : aucune trace de Natura Fizz.
2. `GHOST apercu <article>` : adresse, titre, image, `status: draft`. Un lien de `liens_sans_adresse_publique` bloque l'envoi : mets l'adresse complète ou retire-le.

**Question, `L'envoi`** : « J'envoie ce brouillon dans <nom du blog> ? »
- Oui, en brouillon (recommandé) : visible par toi seul, dans Ghost
- Pas encore : le fichier reste ici

3. `GHOST brouillon <article>`. Un brouillon du même nom existe : demande avant `--remplacer`, l'ancien texte sera perdu.
4. Donne l'adresse `a_relire`. L'élève ouvre le brouillon et regarde l'image, les liens, les tableaux.

**C'est l'élève qui publie, dans Ghost.** Il te demande de le faire : explique que le plugin ne le sait pas, volontairement.

Une fois publié, il te donne l'adresse : `BLOG marquer <article> published adresse=https://...`. Les autres articles pourront alors le citer.

## 7. Clôture

`OTTHO profil outils.blog=ghost`, `OTTHO noter ghost fait`, fiche de sortie. Rappelle le `noindex` à retirer le jour de l'ouverture. Suite : `seo-audit` ou `routine`.
