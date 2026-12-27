---
name: seo-audit
description: "Relit toutes les pages du magazine comme un moteur de recherche : titres, descriptions, liens morts, pages isolées, données structurées, noindex, passage à citer, sources. Classe les défauts, corrige ceux que l'élève choisit et écrit un rapport daté. Déclencheurs : audite mon blog, vérifie le SEO de mes articles, trouve mes liens morts, /ottho-blog:seo-audit, $ottho-blog:seo-audit."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *)
---

# L'audit des pages

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `audit`. L'audit lit les pages de `site/magazine/`. Il ne modifie rien.

## 1. Lancer

`BLOG audit`, ou `BLOG audit <article>` pour une seule page. Aucune page : commence par `article`.

**Voie Ghost** : les pages ne sont pas dans le dossier. Contrôle les fichiers avec `BLOG controler <article>`, puis ouvre l'article public et vérifie titre, description, image, liens. Dis que cet audit est plus court.

## 2. Lire le résultat

Un tableau par page : point, constat, correction. Trois niveaux :

- **Bloquant** : la page est fausse, cassée ou invisible. Se corrige aujourd'hui.
- **À corriger** : elle marche, mais perd des lecteurs.
- **Conseil** : à toi de juger. Une recette n'a pas toujours besoin d'une source.

`published` dans le cocon veut dire « sa page est écrite ». Ce n'est pas une mise en ligne : ne propose jamais de repasser un article en `draft` parce que le site n'est pas en ligne.

N'invente aucune note sur 100 et ne promets aucune place dans Google.

Puis ajoute ce que le script ne voit pas, en lisant toi-même chaque page :

1. Le premier paragraphe répond-il à la requête ?
2. Une affirmation sans nombre est-elle fausse ou exagérée ?
3. Que trouve-t-on ici qu'on ne trouve pas ailleurs ?

## 3. Corriger

**Question, `On corrige`** : « Par quoi on commence ? »
- Les bloquants (recommandé) : tous, un par un, avec ce que je change
- Tout ce qui est à corriger : bloquants compris
- Rien aujourd'hui : je garde le rapport

La correction se fait dans `blog/articles/<slug>.md`, jamais dans la page HTML : elle serait écrasée. Puis `BLOG page <slug>` et `BLOG audit <slug>`.

## 4. Le rapport

`blog/audits/AAAA-MM-JJ.md` : pages lues, total avant et après, corrections faites, ce qui reste et pourquoi. En entraînement, la première ligne dit « Exercice, marque fictive » et précise que `noindex` est voulu.

**En vrai projet, site en ligne**, ajoute deux vérifications à faire soi-même : Search Console, « Inspection de l'URL » sur l'article, et PageSpeed Insights sur téléphone. Lis les chiffres avec l'élève, n'en devine aucun.

## 5. Clôture

`OTTHO noter audit fait`, fiche de sortie. Carnet `reemploi.md` : la vérification à refaire sur chaque page de son vrai site. Suite : `routine`, à lancer à la main.
