# Les pannes, à partir de ce qu'on voit

Une cause à la fois, de la plus fréquente à la plus rare. Une correction n'est faite que si le symptôme a disparu au même endroit.

## La page est blanche, ou sans style

| Vérifie | Si c'est ça |
|---|---|
| Le texte est là, sans mise en forme : la feuille de styles répond-elle ? `CONTROLE avant`, ligne « chaque lien » | chemin faux : `styles.css` dans un sous-dossier devient `../styles.css` |
| Ça marche sur l'ordinateur, pas en ligne | majuscules : `Styles.css` et `styles.css` sont deux fichiers différents chez Vercel. Tout en minuscules |
| Rien du tout, page vraiment vide | un `<style>` ou un commentaire jamais fermé, ou un fichier vide. Ouvre le code source |
| L'ancienne version s'affiche encore | recharge sans mémoire : Ctrl + Maj + R, ou Cmd + Maj + R |
| La page demande de se connecter à Vercel | c'est l'adresse longue d'un aperçu. Prends la courte |

## « 404 », page introuvable

| Vérifie | Si c'est ça |
|---|---|
| Tout le site est en 404 | c'est le mauvais dossier qui est parti : relance avec `--cwd site` et cherche `index.html` dans `vercel deploy --dry --cwd site` |
| Une seule page | nom ou dossier différent du lien, accent ou majuscule dans le nom du fichier |
| Seulement les images | fichier absent de `site/images/`, ou chemin relatif faux |
| `/api/...` en 404 | la fonction doit être dans `site/api/`, avec le même nom que dans `action="..."` |

## Le formulaire, ou l'email

Demande d'abord **le message exact affiché sous le bouton**.

| Ce qui s'affiche | Cause probable | Geste |
|---|---|---|
| Rien ne bouge, la page se recharge | `formulaire.js` n'est pas chargé | ajoute la ligne `<script src="formulaire.js" defer>` avant `</body>` |
| « Vérifie les champs signalés » | un nom de champ ne correspond pas à la fonction | les `name="..."` et la liste `CHAMPS` doivent être identiques |
| « Trop de demandes » | la limite fonctionne | attends une minute |
| « L'envoi ne marche pas pour le moment » | une variable manque (code 500), ou Brevo refuse (code 502) | lis le journal, juste dessous |
| « C'est bien reçu », mais aucun email | indésirables ; mauvais `DESTINATAIRE` ; champ piège rempli par un gestionnaire de mots de passe | regarde les indésirables, puis Brevo, Transactional, Logs |

**Lire le journal** : page du projet Vercel, **Logs**, ou `vercel logs --cwd site`. Le plan gratuit garde une heure : refais la demande, puis regarde tout de suite.

| Dans le journal | Cause | Geste |
|---|---|---|
| « Réglage manquant ou invalide » | variable absente, mal nommée, ou ajoutée après la mise en ligne | `vercel env ls --cwd site`, corrige, puis **remets en ligne** |
| « Brevo a refusé l'envoi 401 » | clé fausse ou supprimée, ou adresse IP à autoriser dans Brevo | nouvelle clé dans Brevo, remplace la variable, remets en ligne |
| « Brevo a refusé l'envoi 400 » | expéditeur non validé | valide l'adresse dans Brevo, Senders |
| « Brevo injoignable » | panne passagère | réessaie, puis regarde la page d'état de Brevo |

`vercel env ls` montre les noms, jamais les valeurs. C'est suffisant : ne demande pas la valeur à l'élève.

## Autre chose

- « Google ne montre pas mon site » : en entraînement, c'est voulu. En vrai projet : `CONTROLE seo`, puis quelques jours de patience et la Search Console.
- « Google montre mon exercice » : `CONTROLE en-ligne`, les deux `noindex` doivent être là, et aucun `Disallow: /`.
- « C'est moche sur mon téléphone » : `REGARD` sur la page, puis corrige le premier élément qui dépasse.
- « La mise en ligne échoue » : lis la première erreur, pas la dernière.
