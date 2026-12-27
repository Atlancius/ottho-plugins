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
| « C'est bien reçu », mais aucun email | indésirables, sous un nom en `brevosend.com` si l'expéditeur est une adresse gratuite ; mauvais `DESTINATAIRE` ; champ piège rempli par un gestionnaire de mots de passe | regarde les indésirables, puis Brevo, Transactional, Logs |

**Lire le journal** : page du projet Vercel, **Logs**, ou `vercel logs --cwd site`. Le plan gratuit garde une heure : refais la demande, puis regarde tout de suite.

| Dans le journal | Cause | Geste |
|---|---|---|
| « Réglage manquant ou invalide » | variable absente, mal nommée, ou ajoutée après la mise en ligne | `vercel env ls --cwd site`, corrige, puis **remets en ligne** |
| « Brevo a refusé l'envoi », compte tout neuf, clé et expéditeur bons | l'envoi transactionnel n'est pas encore activé (« SMTP account is not yet activated », souvent avec le code `permission_denied`). La panne la plus probable la première fois | demande l'activation au support Brevo, `references/mise-en-ligne.md`, partie « Avant ». Rien à changer dans le site |
| « Brevo a refusé l'envoi 401 », dès le premier envoi | clé fausse, mal collée ou supprimée | nouvelle clé dans Brevo, remplace la variable, remets en ligne |
| « Brevo a refusé l'envoi 401 », et ça marchait avant | clé désactivée après 90 jours sans envoi réussi, ou adresse IP inconnue bloquée (voir dessous) | regarde l'état de la clé dans Brevo, puis les adresses IP |
| « Brevo a refusé l'envoi 400 » | expéditeur non validé | valide l'adresse dans Brevo, Senders |
| « Brevo injoignable » | panne passagère | réessaie, puis regarde la page d'état de Brevo |

**Brevo bloque une adresse IP inconnue.** Après 30 jours sans nouvelle adresse, Brevo refuse toutes celles qu'il ne connaît pas. Celles de Vercel changent : en autoriser une à la main ne tient pas. Le réglage est dans Brevo : Paramètres, Sécurité, IP autorisées, désactiver le blocage pour les clés API. L'élève le fait lui-même, et sait ce que ça change : une clé volée marcherait alors depuis n'importe où. D'où la clé restreinte aux emails transactionnels, à supprimer quand l'exercice est fini.

`vercel env ls` montre les noms, jamais les valeurs. C'est suffisant : ne demande pas la valeur à l'élève.

## Autre chose

- « L'exécution de scripts est désactivée sur ce système », après `vercel` sous Windows : écris `vercel.cmd` à la place, avec la même suite. `EACCES` pendant l'installation sur Mac : écris `npx vercel@latest` à la place. Même geste pour toutes les commandes `vercel` de cette page.
- « L'email montre une espace entre deux accolades, `{ {` » : c'est voulu. Brevo exécute ce qui est écrit entre `{{ }}` ou `{% %}`, et une balise mal écrite par un visiteur peut empêcher tout l'email de partir. La fonction les coupe. Un formulaire posé avant la version 3.0.2 ne le fait pas : `GABARITS formulaire --remplacer`, après accord.
- « Google ne montre pas mon site » : en entraînement, c'est voulu. En vrai projet : `CONTROLE seo`, puis quelques jours de patience et la Search Console.
- « Google montre mon exercice » : `CONTROLE en-ligne` sur l'adresse courte, les deux `noindex` doivent être là, et aucun `Disallow: /`.
- « C'est moche sur mon téléphone » : `REGARD` sur la page, puis corrige le premier élément qui dépasse.
- « La mise en ligne échoue » : lis la première erreur, pas la dernière.
