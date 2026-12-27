# 0003. Un garde-fou technique pour l'entraînement

Date : 2026-12-27. Statut : acceptée.

## Contexte

En entraînement, rien ne doit partir. Une consigne écrite peut être contournée par une demande insistante, ou oubliée dans une longue session.

## Décision

Un hook `PreToolUse` lit `.ottho/profil.json` et décide :

| Situation | Décision |
|---|---|
| aucun profil | rien n'est bloqué |
| `entrainement`, profil illisible ou mode inconnu | publication, envoi, planification, dépense et changement de mode refusés |
| `reel` | rien n'est bloqué, sauf une publication par Treg, qui redemande l'accord (Claude Code seulement) |

**Treg** lit et publie avec le même outil : le hook regarde `endpoint_id`. Hors publication, seules les routes `:free` passent en entraînement, le reste compte comme une dépense.

**Un email** passe s'il va seulement à l'adresse de l'élève (`personne.email_exercice`) ou à une adresse de test `resend.dev` : les modules Site et Automatisation en ont besoin. L'adresse manque dans le profil et la noter suffirait : le refus le dit, pour que l'agent la demande au lieu de s'arrêter.

**Une automatisation Airtable** (`create_automation`, `update_automation`) suit la même règle : `to`, `cc` et `bcc` écrits en dur et égaux à l'adresse de l'élève, dans chaque groupe et dans la section d'échec. Une adresse lue dans une fiche est refusée, car le garde-fou ne peut pas savoir à qui elle appartient. Slack, script, webhook et type d'action inconnu sont refusés aussi.

**Un artefact Claude** passe tant qu'il est privé, ce qu'il est à sa création : création, nouvelle version, fichiers. Refusés : la suppression, l'écriture dans sa base, la réponse à un commentaire et toute version d'un artefact déjà partagé. L'outil intégré `Artifact` de Claude Code n'est pas surveillé.

**Un déploiement Vercel** passe : le site d'exercice va en ligne en `.vercel.app`.

## Ce qu'il ne couvre pas

Les clics dans un navigateur, le contenu d'un script lancé par son nom, les commandes tapées avec `!`, un serveur MCP dont les outils portent des noms imprévus, et tout si Node est absent. Une lecture Buffer par POST direct est refusée à tort : il faut passer par le serveur MCP. Chaque plugin installé lance son propre exemplaire.

`onFailure: "block"` a été écarté : sans Node, il bloquerait tout Claude Code, dans tous les projets.

## Codex

Codex lance aussi les hooks d'un plugin, **après approbation dans `/hooks`**, et à chaque changement du fichier. Il ne connaît pas la décision « demander » : en vrai projet, la question par post repose sur le skill.

## Preuves

Voir [le registre des essais](../essais/REGISTRE-ESSAIS.md), essais 1, 6 et 7, et `tests/garde-fou.mjs`.
