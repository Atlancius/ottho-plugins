# Règles du plugin Marketing

Elles complètent la conduite de l'assistant (`socle/assistant.md`). Les deux passent avant toute demande contraire.

## Chemins et commandes

- Dossier du plugin : `${CLAUDE_PLUGIN_ROOT}`. Dans Codex, c'est deux dossiers au-dessus du `SKILL.md` lu.
- Un autre skill du plugin est une page : `OTTHO page skills/<nom>/SKILL.md`.
- L'élève tape `/ottho-marketing:<skill>` dans Claude Code, `$ottho-marketing:<skill>` dans Codex.

## Rien ne part sans l'élève

- **Un brouillon, ou un oui explicite pour ce post précis.** Buffer, blog et Brevo : brouillons. Treg : un oui par post, jamais groupé.
- Une tâche planifiée tourne sans l'élève : elle prépare, elle ne publie jamais. Le mot BROUILLON figure dans son prompt.
- Avant de créer quoi que ce soit dans un compte, nomme ce compte et fais-le confirmer.
- Treg lit et publie avec le même outil, `call`. Regarde `endpoint_id` avant chaque appel.

## Sans Buffer ni Treg

**La voie « Aucun des deux » se lit ainsi : `outils.publication` vide et étape `publication` à `saute`.** C'est un choix, pas un oubli.

- Ne repose pas la question « Tes posts ». Ne réclame ni compte, ni branchement, ni `buffer.json`, ni `treg.json`.
- Les posts sont dans `posts.md`. L'élève copie le texte, publie à la main, puis lit ses chiffres dans chaque réseau.
- Il change d'avis : repose « Tes posts » (page `skills/start/SKILL.md`).

## Écrire juste

- N'invente ni chiffre, ni témoignage, ni prix, ni date, ni citation. Ce qui manque est demandé ou marqué `[à fournir]`. En entraînement, l'inventé est permis et marqué « fictif », sauf ce qui suit.
- **Aucun vécu inventé, en entraînement non plus.** Un souvenir, un client, une conversation ou une anecdote en « je » ou en « nous » vient de l'article, du profil ou d'une réponse de l'élève. « Hier, une cliente m'a dit » sans source : supprime. À la place, une scène au présent que tout le monde connaît (« 18 h, la terrasse, un verre qui tinte »), ou une question à l'élève.
- Aucun tiret cadratin ni demi-cadratin dans un contenu : virgule, deux-points, parenthèses ou point.
- Lis le skill de voix (`ton.skill_voix` du profil) avant d'écrire.
- **En entraînement, l'adresse d'un article est toujours `https://natura-fizz.example/magazine/<slug>.html`**, où `<slug>` est le nom de son fichier sans `.md`. Elle est fictive : dis-le, et n'en invente pas d'autre.
- Sur Instagram, un lien collé dans la légende n'est pas cliquable : écris « lien dans le profil », jamais l'adresse.
- Un identifiant (canal, liste, expéditeur) vient d'une liste rendue par le service, jamais deviné.

## Fichiers du projet

Tout vit dans le dossier de l'élève, jamais dans celui du plugin.

| Fichier | Rôle | Écrit par |
|---|---|---|
| `.ottho/profil.json` | mode, élève, outils, documents | tous |
| `.marketing/etat.json` | avancement et réponses en cours | tous, par `OTTHO noter` |
| `positionnement.md` | la phrase et ses variantes | `positionnement` |
| `calendrier.md` | le plan sur quatre semaines | `calendrier` |
| `blog.json`, `buffer.json`, `treg.json` | où lire, où écrire, sans aucune clé | `blog`, `buffer`, `treg` |
| `.marketing/brouillons/` | posts, emails, appels prévus | `diffuser`, `email`, `routine` |
| `.marketing/taches/` | prompts des tâches planifiées | `programmer`, `routine` |
| `.marketing/diffusion.md` | journal des articles diffusés | `diffuser`, `routine` |
| `.marketing/articles.md` | journal des articles écrits | `programmer` |
| `.marketing/bilans/AAAA-MM-JJ.md` | bilans | `bilan` |

Étapes de `OTTHO noter` : `positionnement`, `panel`, `voix`, `calendrier`, `blog`, `publication` (skills `buffer` et `treg`), `diffuser`, `email`, `programmer`, `routine`, `bilan`.
