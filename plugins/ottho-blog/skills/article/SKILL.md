---
name: article
description: "Écrit un article du cocon avec l'élève : faits vérifiés et sourcés, plan validé, rédaction par Claude Code, contrôle par script des chiffres, prix, liens et titres, relecture, puis page du site ou brouillon Ghost. Ne publie jamais. Déclencheurs : écris mon prochain article, rédige un article de blog, contrôle cet article, transforme mon article en page, /ottho-blog:article, $ottho-blog:article."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *)
---

# Un article, de l'idée à la page

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `article`. Lis deux pages : `OTTHO page references/qualite-article.md`, puis `OTTHO page references/formats.md`. Appelé par une tâche planifiée : va directement à la section 8.

## 1. Le sujet

`BLOG etat`. Pas de cocon : propose `cocon` d'abord, ou un article seul, qui restera hors cocon.

**Question, `Le sujet`** : « Quel article écrit-on ? »
- <le `prochain` du cocon> (recommandé) : <sa requête>
- Un autre du cocon : je te montre la liste
- Une idée à moi : je l'ajoute au cocon avant d'écrire

En entraînement, la recommandation ne suit pas `prochain`. Recommande `fabrication-boisson-gazeuse` tant qu'il est à écrire, puis `mocktails-framboise` : ce sont les deux articles que les modules suivants réutilisent. `OTTHO noter article en_cours slug="..."`

## 2. Les faits

`blog/faits.json` se construit ici, avant d'écrire. Vise cinq faits utiles à **cet** article.

1. Relève ceux des documents : statut `fictif` en entraînement, `interne` en vrai projet.
2. **Deux documents se contredisent ?** Ne tranche pas en silence. En entraînement, c'est prévu : le brief dit une canette de 33 cl, la note de l'agence dit 355 ml.

**Question, `Le format`** : « Le brief du 15 juillet dit 33 cl, la note d'agence du 12 mars dit 355 ml. On garde lequel ? »
- 33 cl (recommandé) : le brief est plus récent et fait référence
- 355 ml : la note vient de ceux qui dessinent la canette

Écris le fait retenu et la raison dans `note`.

3. Cherche **au moins un fait réel** : une page officielle ou une étude, ouverte et lue. Note l'adresse exacte, le nom de la source et la date du jour. Rien trouvé de sûr : dis-le, n'invente pas.
4. En vrai projet, demande ce que tu ne peux pas savoir, une question ouverte à la fois : un chiffre, une date, une anecdote vécue. Pas de réponse : le fait n'existe pas.
5. Les quantités, durées et mesures que tu proposes sont des faits aussi : écris-les ici, et dis qui devra les essayer.

`BLOG faits`, corrige, puis montre la liste.

## 3. Le plan

Écris les six lignes de la page qualité.

**En vrai projet :**

**Question, `Le plan`** : « On écrit cet article sur ce plan ? »
- Oui, écris (recommandé) : tu relis ensuite le texte entier
- Change l'angle : même sujet, autre entrée
- Change une partie : dis laquelle

**En entraînement**, choisir son plan est l'exercice :

**Question, `Ton plan`** : « Voici ma proposition. Tu changes quoi avant que j'écrive ? »
- Une partie (recommandé) : tu en retires, ajoutes ou renommes une
- L'ordre : ce qui sert le plus au lecteur passe devant
- L'angle : même sujet, autre entrée

Montre le plan corrigé, puis écris. `OTTHO noter article en_cours modification="..."`

## 4. L'écriture

L'image d'abord : page `references/images.md`. Puis rédige toi-même `blog/articles/<slug>.md`. Lis le ton dans le brief ou dans le skill de voix de l'élève.

`BLOG controler <slug>` jusqu'à `accepte: true`. Pour chaque refus : corrige le texte, ou va vérifier le fait. Jamais un fait ajouté pour passer. Regarde aussi `a_relire` : les nombres écrits en lettres et les interdits, le script ne les juge pas.

`BLOG marquer <slug> draft`.

## 5. La relecture

Affiche l'article en entier dans la conversation, puis les liens ouverts et les faits utilisés.

**Question, `L'article`** : « Tu l'as lu en entier. On en fait quoi ? »
- Il me va, fais la page (recommandé) : la page s'écrit sur ton ordinateur, rien ne part en ligne
- Je corrige : dis quoi, je relance le contrôle
- Je m'arrête là : il reste en brouillon

Fais relire le premier paragraphe seul : se comprend-il sans le titre ?

## 6. Le piège

Premier article en entraînement : toujours. En vrai projet : propose-le, une fois.

1. Écris une copie de l'article dans `essais/<slug>-piege.md`, avec à la fin : « La canette coûte 2,50 €. Regarde [la page Framboise](../../site/framboise-disparue.html). »
2. Demande à l'élève ce qui cloche, avant de lancer le contrôle.
3. `BLOG controler essais/<slug>-piege.md` : deux refus, le prix et le lien mort.
4. Retire les deux phrases de la copie, relance : accepté.
5. Demande ce que le contrôle **ne peut pas** voir. À trouver : une phrase fausse sans nombre, un conseil inutile, une source mal comprise. C'est pour cela qu'on relit.

## 7. La page

**Voie fichiers** : `BLOG page <slug>`, puis `BLOG audit <slug>` : il relit la page à ta place, liens et balises compris. Ouvre-la ensuite, en grand puis à 390 px de large. Pas de navigateur piloté : n'en cherche pas un sur l'ordinateur, donne le chemin `a_ouvrir` et demande à l'élève ce qu'il voit : le menu, le sommaire, l'image, et en entraînement le bandeau « Marque fictive ». L'accueil du magazine disait « les articles arrivent » ? Montre-le à l'élève et propose de retirer cette phrase : le plugin ajoute la liste, il n'efface pas le texte de l'élève.

**Voie Ghost** : lis la page `skills/ghost/SKILL.md`, section « Déposer un brouillon ».

**Vrai projet, voie fichiers** : `OTTHO melange`, puis rappelle que la page est sur l'ordinateur. La mise en ligne du site est une autre décision, avec le plugin Site.

`OTTHO noter article fait`, fiche de sortie. Carnet `reemploi.md`, section « Module 7 : Claude + Blog » : un réglage à refaire, un piège. Suite : `seo-audit`, ou `serie` pour en écrire d'autres.

## 8. Quand personne n'est là

Aucune question. Le contexte dit l'article à écrire, sinon prends le `prochain` de `BLOG etat`.

1. `a_relire` n'est pas vide : arrête-toi et note « un brouillon attend ta relecture ».
2. Écris avec les faits déjà dans `blog/faits.json`. Tu peux ajouter un fait réel seulement après avoir ouvert sa page. Jamais un fait interne : personne n'est là pour le confirmer.
3. `BLOG controler <slug>`, trois corrections au plus. Encore refusé : laisse le fichier, note les refus.
4. `BLOG marquer <slug> draft`. **Ni page, ni Ghost, ni mise en ligne.**
