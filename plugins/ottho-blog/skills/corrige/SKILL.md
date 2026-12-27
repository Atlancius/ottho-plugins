---
name: corrige
description: "Dépanne le blog : article refusé par le contrôle, page mal affichée ou sans style, cocon ou faits illisibles, brouillon Ghost qui ne part pas, routine muette. Trouve la cause avec une preuve, propose une seule correction à la fois. Déclencheurs : mon blog ne marche pas, ma page est cassée, le contrôle refuse mon article, Ghost ne répond pas, /ottho-blog:corrige, $ottho-blog:corrige."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/scripts/blog.mjs" *)
---

# Réparer le blog

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Ce skill n'est pas une étape : ne note rien avec `OTTHO noter`.

## 1. Regarder avant de demander

`BLOG etat`, puis `BLOG cocon` et `BLOG faits`. Un refus saute aux yeux : dis-le et va à la bonne ligne du tableau. Sinon :

**Question de fait, `Le souci`** : « Qu'est-ce qui ne va pas ? »
- Le contrôle refuse mon article : on lit chaque refus ensemble
- Ma page s'affiche mal : texte sans style, image absente, menu cassé
- Ghost ne répond pas : clé, adresse ou brouillon
- La routine n'a rien écrit : tâche, journal ou permission

Demande ensuite le message exact, ou ce qu'il voit. Un message d'erreur qui contient une clé : ne le fais pas recopier.

## 2. Les causes connues

| Symptôme | Cause probable | Preuve | Correction |
|---|---|---|---|
| « Absent de blog/faits.json » | nombre sans fait, ou autre unité | relire la phrase et le fait | corriger le nombre, ou ajouter le fait **après avoir lu sa source** |
| Bon nombre refusé | sans unité, il lui faut un mot commun avec le fait | comparer les deux phrases | reformuler le fait avec le même nom |
| « Lien mort » sur une page qui existe | chemin compté depuis la racine | l'adresse part de `blog/articles/` | `../../site/page.html` |
| Lien vers un autre article refusé | sa page n'est pas encore faite | `BLOG etat` | `BLOG page` sur l'autre d'abord |
| Source refusée alors qu'elle s'ouvre | le site a changé d'adresse | l'ouvrir dans un navigateur | mettre l'adresse finale dans `blog/faits.json` et dans l'article |
| Aucun réseau | contrôle des adresses impossible | le refus parle de réseau | `--hors-ligne` pour avancer, puis un contrôle complet avant de publier |
| Page sans style | pas de `site/index.html`, ou autre dossier | champ `site` de `BLOG etat` | corriger `site` dans `blog.json`, relancer `BLOG page` |
| Une correction a disparu | page HTML corrigée à la main | elle est refaite à chaque passage | corriger le Markdown |
| Article absent de la liste | accueil du magazine sans zone de liste | champ `accueil` de `BLOG page` | relancer, ou ajouter le lien à la main |
| JSON illisible | virgule ou guillemet | le message donne la position | réparer cette ligne, ne pas réécrire le fichier |
| `GHOST_ADMIN_KEY` vide | application pas redémarrée | l'erreur le dit | tout fermer, rouvrir |
| Ghost refuse la clé | clé Content, copie coupée, offre Starter | page `references/ghost.md` | recopier la clé Admin |
| Ghost ne répond pas | adresse, ou blog éteint | l'ouvrir dans un navigateur | rallumer, corriger `url_publique` |
| Routine muette | un brouillon attend, ou ordinateur en veille | `blog/routine/journal.md`, page de la tâche | relire le brouillon, « Run now » |
| « Mode entraînement » | dossier d'exercice | `OTTHO lire` | normal : un vrai projet va dans un autre dossier |

## 3. Réparer

Une correction à la fois. Dis la cause, la preuve et le changement, puis demande l'accord avant de modifier un fichier de l'élève. Garde une copie dans `essais/` avant de toucher à `blog/cocon.json` ou `blog/faits.json`. Relance la commande qui échouait : c'est elle qui prouve la réparation.

**Ne contourne jamais** le contrôle, le mode ou le brouillon pour « faire marcher ».

## 4. Si ça résiste

Après trois essais, arrête. Écris `essais/panne-AAAA-MM-JJ.md` : ce que l'élève voulait, la commande, le message exact, ce qui a été essayé, le système et la version de Claude Code. Aucune clé, aucune donnée de client. Il l'apporte au prochain live.
