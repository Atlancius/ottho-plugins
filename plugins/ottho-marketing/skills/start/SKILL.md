---
name: start
description: "Lance ou reprend la machine marketing, une question à la fois : entraînement sur Natura Fizz ou vrai projet, choix de Buffer, de Treg, des deux ou d'aucun, puis positionnement, panel, voix, calendrier, diffusion, emails, routine et bilan. Retient où l'élève s'est arrêté. Déclencheurs : lance ma machine marketing, on continue mon marketing, par où je commence, change mon outil de publication, /ottho-marketing:start, $ottho-marketing:start."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)
---

# Ma machine marketing : démarrer ou reprendre

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Objectif : une semaine de posts prête, un email prêt, une routine écrite, sans que rien ne parte tout seul.

## 1. Le mode, la reprise, le diagnostic

Suis les sections 2, 3 et 4 de `assistant.md`, dans cet ordre. Une question, puis tu attends. Pour la question « Outils » du diagnostic, propose : Buffer, Treg, Brevo, Aucun.

## 2. Le choix de départ

Pose cette question si `outils.publication` est vide et que l'étape `publication` n'est pas à `saute`, dans les deux modes : apprendre à choisir fait partie de l'exercice.

**Question, `Tes posts`** : « Où prépares-tu et mesures-tu tes posts ? »
- Les deux (recommandé) : Buffer prépare les brouillons, Treg mesure Instagram et Facebook
- Buffer seul : brouillons, calendrier et statistiques, gratuit jusqu'à 3 réseaux et 10 posts programmés par réseau
- Treg seul : publication directe, sans brouillon sur LinkedIn, donc un oui de ta part à chaque post
- Aucun des deux : aucun compte, tu copies le texte depuis `posts.md`, tu publies à la main et tu lis tes chiffres dans chaque réseau

Enregistre : `OTTHO profil outils.publication=les_deux` (ou `buffer`, `treg`). Si Treg est retenu, donne le lien du compte avec sa mention, comme dans la page `references/connexions.md`.

« Aucun des deux » : `OTTHO noter publication saute voie="aucun"`, et `outils.publication` reste vide. Dis la suite en une phrase : « Je prépare tes posts dans `posts.md`, avec la date et l'image. Tu copies, tu publies, et au bilan tu me donnes les chiffres affichés par chaque réseau. » L'étape 6 du parcours est passée.

**En entraînement**, c'est tout : images, statistiques et emails viennent du pack. Dis-le en une ligne et passe au parcours.

**En vrai projet**, continue, une question à la fois :

1. Question ouverte : « Tu vends quoi, à qui, en une phrase ? » Note `activite.phrase`.
2. Les images : la question de la page `references/images.md`. Note `outils.images`.
3. Les emails :

**Question, `Tes emails`** : « Comment veux-tu préparer tes emails ? »
- Brouillon dans Brevo (recommandé) : compte gratuit, tu relis et tu envoies toi-même
- Texte prêt à coller : tu gardes ton outil actuel

Note `outils.email` (`brevo` ou `texte`). Déduis `outils.statistiques` du choix de publication : `les_deux`, `buffer` ou `treg` ; « Aucun des deux » : laisse vide. Ne pose pas la question. Déjà rempli par le plugin Analytics (`google` ou `export`) : laisse.

## 3. Le parcours

| # | Étape | Commande | Ce que tu obtiens | Durée |
|---|---|---|---|---|
| 1 | Positionnement | `positionnement` | la phrase « Je suis X pour Y qui veulent Z, sans W » | 20 min |
| 2 | Panel | `panel` | trois clients types qui notent tes contenus | 15 min |
| 3 | Voix | `voix` | un skill qui fait écrire l'IA dans le bon ton | 15 min |
| 4 | Calendrier | `calendrier` | quatre semaines de contenu | 20 min |
| 5 | Blog | `blog` | l'IA sait où lire tes articles | 10 min |
| 6 | Buffer et Treg | `buffer`, `treg` | les réseaux vérifiés, en lecture seule | 10 min |
| 7 | Diffusion | `diffuser` | un article décliné en posts, prêts à relire | 15 min |
| 8 | Email | `email` | une newsletter ou une séquence prête | 15 min |
| 9 | Articles programmés | `programmer` | facultatif : un article par semaine en brouillon | 15 min |
| 10 | Routine | `routine` | le prompt qui prépare la diffusion chaque semaine | 15 min |
| 11 | Bilan | `bilan` | ce qui marche, trois décisions | 10 min |

Affiche l'avancement, propose la première étape à faire. Selon le temps annoncé, dis où s'arrêter aujourd'hui.

Pour lancer une étape : lis la page `skills/<commande>/SKILL.md` et suis-le. `programmer` et `routine` se lancent seulement à la main : donne la commande à l'élève. À la fin d'une étape, propose la suivante :

> « On enchaîne avec <suivante> (<durée>), ou on s'arrête là ? Tu reprendras avec /ottho-marketing:start. »

Une étape déjà faite autrement : `OTTHO noter <etape> saute`.

## 4. Raccourcis

- « Où j'en suis ? » : le tableau avec l'état de chaque étape.
- « Change mon outil de publication, d'image ou d'email » : repose la question, puis `OTTHO profil ... --accord`. Vers « Aucun des deux » : `OTTHO profil outils.publication=null outils.statistiques=null --accord`, sauf `google` ou `export` à garder, puis la commande de la section 2. Depuis « Aucun des deux » : note le nouvel outil, puis `OTTHO noter publication a_faire`.
- Une commande lancée directement marche sans `start` : elle pose elle-même la question du mode et celles dont elle a besoin.

## 5. Le rendu du module

Quand les étapes 1 à 4, 6, 7 et 10 sont faites ou passées, propose d'écrire `rendu-module-9.md` : la phrase et le verdict du panel, les trois clients types, le calendrier, le prompt de la routine, les posts et leur angle, les appels prévus. En entraînement, le premier titre dit « Exercice, marque fictive ».
