---
name: treg
description: "Branche Treg à Claude Code ou à Codex, vérifie le solde et les comptes reliés, explique ce que Treg publie et mesure pour chaque réseau, en lecture seule, et écrit treg.json. En entraînement, montre le principe sans exiger de compte. Déclencheurs : brancher Treg, statistiques Instagram, publier avec Treg, erreur Treg, /ottho-marketing:treg, $ottho-marketing:treg."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *)
---

# Brancher Treg

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `publication`. Treg donne à ton agent un seul outil, `call`, qui sert à **lire et à publier**. **Aucune publication ici, aucun appel payant sans accord.**

Lis la page `references/treg-posts.md`.

## 1. Entraînement

**Question, `Treg`** : « On fait comment pour l'exercice ? »
- Sans compte (recommandé) : je te montre deux fiches et l'appel exact, on écrit un fichier d'exemple
- Avec mon compte : on le branche et on lit le catalogue et le solde, rien d'autre

**Sans compte** : montre la différence entre un appel qui lit (`instagram.instagram.media.insights`) et un appel qui publie (`linkedin.linkedin.user.post.create`). C'est le même outil, seul `endpoint_id` change : voilà pourquoi « toujours autoriser » est dangereux ici. Pose ensuite la question `Autoriser` de la section 4, puis écris `treg.json` avec `"exercice": true`.

**Avec le compte** : sections 2 et 3, puis la même question, sans rien écrire de réel dans le dossier d'exercice.

## 2. Le compte et le branchement

- Compte : https://treg.to/?ref=jeanfrancois-tcznw (lien partenaire). Paiement à l'appel, premier dollar offert (relevé le 27 décembre 2026).
- Branche le serveur en suivant la page `references/connexions.md`, section Treg.
- Relie ensuite tes réseaux dans ton compte Treg. Pour **mesurer**, le droit de lecture suffit. Pour **publier**, il faut le droit de publication. Ne donne le second que si `outils.publication` vaut `treg`.

## 3. Vérifier, en lecture seule

1. Le solde.
2. Les outils et comptes reliés. Annonce les noms.
3. Dans le catalogue, la fiche de chaque réseau utile : prix, droits, champs.

Dis clairement ce qui marche pour les réseaux de l'élève :

| Réseau | Publier | Mesurer |
|---|---|---|
| LinkedIn | direct, sans brouillon, gratuit | réactions et commentaires publics seulement, **pas les vues** ; quelques dixièmes de centime par post |
| Page Facebook | direct, non publié ou daté, gratuit | abonnés gagnés et interactions, compte relié |
| Instagram | en deux temps, sans brouillon visible, gratuit | portée, enregistrements, interactions, compte relié |
| X | direct, payant | selon la fiche |

Les prix changent : la fiche du catalogue fait foi.

## 4. Écrire `treg.json` (vrai projet)

```json
{
  "usage": "mesurer",
  "comptes": [{ "service": "instagram", "nom": "<compte>", "id": "<identifiant rendu par Treg>", "droit": "lecture" }],
  "plafond_par_appel_usd": 0.02,
  "dernier_test": "AAAA-MM-JJ"
}
```

`usage` vaut `mesurer` (choix `les_deux`) ou `publier_et_mesurer` (choix `treg`).

**Question, `Autoriser`** : « Quand ton agent demandera l'accès à l'outil call, tu répondras quoi ? »
- Oui, cette fois (recommandé) : tu gardes la main sur chaque appel
- Toujours : pratique pour lire, mais le même outil publie et dépense

« Toujours » : rappelle que le garde-fou redemande l'accord avant une publication dans Claude Code, pas dans Codex.

## 5. Clôture

`outils.publication` vaut `les_deux` et `buffer.json` manque : note `en_cours` et propose `buffer`. Sinon `OTTHO noter publication fait`. Fiche de sortie. Suite : `diffuser`.
