# 0004. Buffer, Treg, les deux ou aucun, au choix de l'élève

Date : 2026-12-27. Statut : acceptée. Remplace la décision 0003 du dépôt `ottho-marketing`, qui réservait la publication à Buffer.

## Décision

Une question dans `start` : « Où prépares-tu et mesures-tu tes posts ? »

| Choix | Publication | Mesure | Routine |
|---|---|---|---|
| **Les deux** (recommandé) | brouillons Buffer | Treg pour Instagram et Facebook, Buffer pour LinkedIn | brouillons Buffer |
| Buffer seul | brouillons Buffer | Buffer | brouillons Buffer |
| Treg seul | directe, un oui par post | Treg | fichiers, jamais publiés |
| Aucun des deux (3.1.0) | à la main, texte copié depuis `posts.md` | chiffres lus par l'élève dans chaque réseau | fichiers, jamais publiés |

La règle « rien ne part sans l'élève » devient : **un brouillon, ou un oui explicite pour ce post précis**.

## Faits relevés le 27 décembre 2026

- LinkedIn par Treg : publication immédiate, sans brouillon, gratuite.
- Page Facebook par Treg : `published: false` et `scheduled_publish_time` existent. La décision précédente disait que la programmation demandait Postiz : inexact ici.
- Instagram par Treg : deux temps, sans brouillon visible.
- LinkedIn par Treg : seulement réactions et commentaires publics, pas les vues. La décision précédente promettait des statistiques par post pour tous les réseaux reliés.
- Buffer gratuit : 3 réseaux, 10 posts programmés par réseau.

## « Aucun des deux » : où le choix est noté

`outils.publication` reste vide et l'étape `publication` passe à `saute`. Une valeur `aucun` dans le profil a été écartée : le profil est commun aux six plugins, et un plugin pas encore mis à jour refuserait toute écriture dans un profil qui la contient.

## Conséquences

- Nouveau skill `treg`, nouvelle page `treg-posts.md`. Étape `buffer` renommée `publication`, ancien nom relu.
- Le lien de compte Treg est signalé « lien partenaire » partout.
- Les routines deviennent des tâches **locales** de Claude Desktop : une tâche cloud ne voit ni les fichiers, ni les skills, ni les serveurs MCP de l'élève.
