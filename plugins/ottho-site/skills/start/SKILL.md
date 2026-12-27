---
name: start
description: "Lance ou reprend la création d'un site, une question à la fois : entraînement sur Natura Fizz ou vrai projet, puis brief, pages, images, formulaire, référencement, mise en ligne et dépannage. Retient où l'élève s'est arrêté. Déclencheurs : crée mon site, lance mon parcours site, on continue mon site, je veux un site web, par où je commence, /ottho-site:start, $ottho-site:start."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs" *)
---

# Mon site : démarrer ou reprendre

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Objectif : un site en ligne, avec un formulaire qui résiste, et la preuve de chaque point.

## 1. Le mode, la reprise, le diagnostic

Suis les sections 2, 3 et 4 de `assistant.md`, dans cet ordre. Une question, puis tu attends. Pour la question « Outils » du diagnostic, propose : Vercel, Brevo, Aucun. Les deux comptes sont gratuits et ne servent qu'à la mise en ligne : l'élève peut commencer sans.

## 2. Le choix de départ

Le fichier `DESIGN.md` est absent du dossier (regarde, le profil peut le citer sans qu'il existe) : pose cette question, même à un élève pressé. Ne choisis pas à sa place.

**Question, `La charte`** : « Ton site a besoin d'une charte. On la fait comment ? »
- Avec le module 5 (recommandé) : `/ottho-design:charte`, 20 minutes, tout le site en profite
- En version courte : cinq couleurs et deux polices écrites tout de suite, à reprendre plus tard

« Avec le module 5 » : donne la commande et arrête-toi. Le plugin `ottho-design` est absent : propose la version courte, sans insister. « En version courte » se fait dans `build`. Note `OTTHO noter build en_cours charte="courte"`.

**En entraînement**, c'est tout : passe au parcours.

**En vrai projet**, une question de plus :

**Question de fait, `L'existant`** : « Tu as déjà un site ? »
- Non : on part d'une page blanche
- Oui, je le refais : donne l'adresse, on garde ce qui marche et ses adresses de pages
- Oui, je répare : on ne reconstruit rien, `corrige` part de ce que tu vois

Réparer : la page `skills/corrige/SKILL.md`. Refaire : note `OTTHO profil projet.url=...`, l'adresse de chaque page existante compte pour Google.

## 3. Le parcours

| # | Étape | Commande | Ce que tu obtiens | Durée |
|---|---|---|---|---|
| 1 | Brief | `brief` | `brief-site.md` : les pages, l'action attendue, les textes clés | 15 min |
| 2 | Pages | `build` | `site/`, à ouvrir sur ton ordinateur | 45 min |
| 3 | Images | `image` | des photos à leur place, légères et décrites | 10 min |
| 4 | Formulaire | `formulaire` | un formulaire testé, puis attaqué exprès | 25 min |
| 5 | Référencement | `seo-audit` | dix points vérifiés | 10 min |
| 6 | Mise en ligne | `deploy` | ton adresse en `.vercel.app`, contrôlée | 25 min |
| 7 | Dépannage | `corrige` | quand quelque chose cloche, à tout moment | 10 min |

Affiche l'avancement, propose la première étape à faire. Selon le temps annoncé, dis où s'arrêter aujourd'hui : après `build`, puis après `formulaire`, sont de bons arrêts.

Pour lancer une étape : lis la page `skills/<commande>/SKILL.md` et suis-la. `deploy` se lance seulement à la main : donne la commande à l'élève. À la fin d'une étape, propose la suivante :

> « On enchaîne avec <suivante> (<durée>), ou on s'arrête là ? Tu reprendras avec /ottho-site:start. »

Une étape déjà faite autrement : `OTTHO noter <etape> saute`.

## 4. Raccourcis

- « Où j'en suis ? » : le tableau avec l'état de chaque étape.
- « Montre-moi le site » : le serveur local, comme dans `skills/build/SKILL.md`, partie 4. Dans une nouvelle session, l'élève tape la phrase entière : `/ottho-site:start montre-moi le site`.
- « Ça ne marche pas » : `corrige`, tout de suite.
- Une commande lancée directement marche sans `start` : elle pose elle-même la question du mode.

## 5. Le rendu du module

Quand `build`, `formulaire`, `seo_audit` et `deploy` sont faites, propose d'écrire `rendu-module-6.md` : l'adresse du site, le tableau des attaques du formulaire et leur résultat, la preuve du 429 en ligne, la présence du `noindex` dans la balise et dans l'en-tête, ce que l'élève referait pour son vrai site. Ni clé, ni adresse email. En entraînement, le premier titre dit « Exercice, marque fictive ».

Sans mise en ligne, le rendu reste valable : écris « non mis en ligne » et garde les preuves locales.

Suite : le module 7 ajoute le blog dans `site/magazine/`, commande `/ottho-blog:start`.
