---
name: cocon
description: "Construit le cocon du blog avec l'élève : trois sujets mères proposés, puis les rubriques, puis les articles, chaque requête vérifiée par une recherche web et contrôlée contre les doublons. Écrit blog/cocon.json. Déclencheurs : trouve mes sujets d'articles, fais mon cocon, ajoute une rubrique, de quoi parler sur mon blog, /ottho-blog:cocon, $ottho-blog:cocon."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *)
---

# Le cocon : de quoi parler, et dans quel ordre

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `cocon`. Lis la page : `OTTHO page references/methode-cocon.md`. Le format du fichier est dans `references/formats.md`.

## 1. La matière

`BLOG etat` : un cocon existe déjà ?

**Question, `Ton cocon`** : « Tu as déjà un cocon de <n> articles. On fait quoi ? »
- Le compléter (recommandé) : les articles écrits restent, on ajoute des sujets
- Le refaire : nouveaux sujets, les articles déjà écrits gardent leur place

**Entraînement** : lis `brief/brief-marque.md`, ses idées d'articles, et `brief/calendrier-editorial.csv`. Aucune question sur la marque.

**Vrai projet** : lis les documents du profil et les pages du site s'il existe. Il manque une réponse ? Une question ouverte à la fois : « Quelles questions tes clients te posent-ils le plus souvent ? Donne-m'en trois. », puis « Vers quelle page veux-tu mener tes lecteurs ? »

## 2. La mère

Propose trois candidates, vraiment différentes. Pour chacune, dans la conversation : ce que tape le lecteur, ce qu'elle ouvre, ce qu'elle ferme.

**Question, `Le sujet`** : « Quel grand sujet porte ton blog ? »
- <candidate 1> (recommandé) : <pourquoi elle colle à l'offre>
- <candidate 2> : <ce qu'elle change>
- <candidate 3> : <ce qu'elle change>

`OTTHO noter cocon en_cours mere="..."`

## 3. Les rubriques

Propose trois à cinq filles dans un tableau : titre, requête, lecteur, page vers laquelle elle mène.

**Question, `Rubriques`** : « Ces rubriques te vont ? »
- Oui, on continue (recommandé) : je cherche les articles de chacune
- J'en change une : dis laquelle et pourquoi
- Il en manque une : donne-moi le sujet

Répète tant que ce n'est pas oui. `OTTHO noter cocon en_cours filles="..."`

## 4. Les articles

Trois à cinq petites-filles par fille. Une recherche web par requête, comme dans la méthode. Pas d'accès au web : dis-le, demande à l'élève de taper trois requêtes dans Google et de te dire ce qu'il voit.

Montre une rubrique à la fois : titre, requête, verdict (garder, préciser, retirer) et ce que tu as vu. En entraînement, vérifie une seule rubrique en détail, celle des recettes, et dis que les autres ne le sont pas. Deux articles du calendrier se gardent tels quels, titre et slug compris, parce que les modules suivants les réutilisent :

| Titre | `slug` |
|---|---|
| Comment fabrique-t-on une boisson gazeuse ? | `fabrication-boisson-gazeuse` |
| Trois mocktails sans alcool à base de framboise | `mocktails-framboise` |

Une rubrique manque pour l'un des deux : dis-le et propose-la.

**Question, `Articles`** : « On garde ces articles pour <rubrique> ? »
- Oui, rubrique suivante (recommandé) : les verdicts « retirer » sont retirés
- J'en change : dis lesquels

## 5. Écrire et contrôler

1. Écris la proposition complète dans `essais/cocon-propose.json`. Un article déjà écrit garde son `slug` et son `status`.
2. `BLOG cocon essais/cocon-propose.json`. Montre chaque refus : requête en double, slug fautif, article perdu. Corrige et relance.
3. Résume : la mère, les filles, le nombre d'articles, le premier à écrire. Demande l'accord.
4. `BLOG cocon essais/cocon-propose.json --installer`, puis `BLOG etat`.

## 6. Clôture

Explique en deux phrases à quoi servent les liens entre pages. `OTTHO noter cocon fait`, fiche de sortie. Pour le carnet `reemploi.md`, section « Module 7 : Claude + Blog » : une méthode pour trouver des sujets, un piège. Suite : `article`, 40 min ; en entraînement, celui sur la fabrication d'une boisson gazeuse, puis les mocktails à la framboise.
