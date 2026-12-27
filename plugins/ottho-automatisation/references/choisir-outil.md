# Choisir l'outil

Vérifié dans les pages officielles le 27 décembre 2026. Les prix et les limites changent : redonne la date quand tu les cites.

| | Garder à la main | Tâche planifiée locale | Automatisation Airtable | Automatisation Brevo |
|---|---|---|---|---|
| **Quand** | il faut juger, ou c'est trop rare | c'est l'heure, et il faut lire, résumer ou rédiger | une fiche change d'état | un contact inscrit doit recevoir un email |
| **Exemple** | répondre à un client mécontent | la liste des rappels du lundi | un devis sans réponse depuis 7 jours | un email de bienvenue |
| **Ordinateur éteint** | sans objet | ne tourne pas | tourne | tourne |
| **Qui rédige** | toi | Claude, à chaque fois | un texte fixe avec des champs | un texte fixe avec des champs |
| **Bouton d'arrêt** | sans objet | Status, Paused | l'interrupteur à côté du nom | pause du scénario |

## Tâche planifiée locale

- Elle lit et écrit les fichiers de ton dossier. Claude Desktop doit être ouvert et l'ordinateur éveillé.
- Une exécution manquée est rattrapée une seule fois au réveil, dans les sept jours.
- Une tâche cloud tourne ordinateur éteint, mais elle ne voit pas les fichiers de ton ordinateur.

Source : `https://code.claude.com/docs/en/desktop-scheduled-tasks`

## Airtable, offre gratuite

- 1 000 fiches par base, 100 exécutions d'automatisation par mois pour tout l'espace. Un échec compte aussi.
- L'action « Send email » n'écrit qu'aux collaborateurs vérifiés de la base, pendant l'essai de l'offre Team comme en gratuit. Ton adresse de compte Airtable convient.
- Une fiche déjà dans la vue ne déclenche rien. Il faut qu'elle y entre après l'allumage.
- Claude prépare l'automatisation. Seul toi peux l'allumer, dans Airtable.

Sources : `https://support.airtable.com/docs/airtable-plans`, `https://support.airtable.com/articles/1091012569-airtable-automation-action-send-email`, `https://support.airtable.com/articles/7497751106-airtable-automation-trigger-when-record-enters-view`, `https://support.airtable.com/docs/using-the-airtable-mcp-server`

## Brevo, offre gratuite

- 300 emails par jour, et 2 000 contacts différents au plus dans les automatisations actives.
- Seulement des personnes qui ont accepté tes emails.
- Mettre en pause empêche les nouveaux contacts d'entrer. Ceux qui sont déjà dedans continuent : ton bouton d'arrêt doit en tenir compte.
- Pour déclencher la suite, préfère le clic à l'ouverture : certaines messageries ouvrent les emails toutes seules.

Source : centre d'aide de Brevo, « What are the limits of the Free plan? » et « Why have my contacts not been added to an automation? »
