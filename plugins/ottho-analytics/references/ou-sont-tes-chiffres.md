# Où sont tes chiffres

**Vrai projet seulement.** Vérifié dans les pages officielles le 27 décembre 2026. Les prix et les limites changent : redonne la date quand tu les cites.

| Voie | Ce qu'elle voit | Ce qu'elle ne voit pas | Coût | Effort |
|---|---|---|---|---|
| **Export de fichiers** | tout ce que l'outil laisse télécharger | rien d'automatique : à refaire chaque mois | 0 € | le plus simple |
| **Google par MCP** | visites, sources, pages, événements, recherches Google | les visiteurs qui refusent la mesure, les réseaux, la newsletter | 0 € | le plus long, une seule fois |
| **Treg** | Google Analytics et Search Console de tes comptes reliés, et tes réseaux | les affichages LinkedIn : seulement les réactions et commentaires publics | rapports Google affichés gratuits au catalogue ; le reste a un prix par appel | un compte, puis relier |
| **Buffer** | tes posts : affichages, réactions, clics selon le réseau | ton site, ta newsletter, les fiches Google Business | gratuit : 30 jours d'historique, 3 canaux | rapide |

Aucune voie ne voit tes vraies demandes. Elles sont dans ta boîte mail, ton tableau ou ton CRM.

## Export de fichiers

Dans chaque outil, cherche « Exporter » ou « Télécharger », au format CSV. Prends **deux mois** : celui du bilan et celui d'avant. Pour Search Console, l'export contient plusieurs fichiers : celui **par date** sert aux totaux, celui **des recherches** sert à trouver des idées. Google cache certaines recherches : leur somme est plus petite que le vrai total.

**Dans un export de Search Console, un zéro peut vouloir dire « non disponible »** : ce que l'écran affiche « ~ » ou « - » devient 0 dans le fichier. Un zéro surprenant se vérifie à l'écran avant d'entrer dans le bilan. Une position à 0 n'existe pas : le script l'ignore.

Lis l'en-tête du fichier, puis range-le avec `BILAN convertir`. À gauche le champ, à droite le nom exact de la colonne. `"=LinkedIn"` met la même valeur partout. Sans colonne de date, ajoute `mois=2026-10`.

| Source | Champs obligatoires | Champs utiles |
|---|---|---|
| `ga4` | `date`, `canal`, `source`, `sessions` | `page_destination`, `generate_lead`, `inscriptions`, `temps_engagement_s` |
| `search-console` | `date`, `clics`, `impressions` | `requete`, `page`, `position` |
| `recherches` | `date` ou `mois=`, `requete`, `clics`, `impressions`, `position` | `page` |
| `buffer-posts` | `date`, `reseau`, `impressions` | `angle`, `reactions`, `commentaires`, `clics` |
| `brevo-campagnes` | `date`, `nom`, `envoyes`, `clics` | `ouvertures`, `desinscriptions`, `lien_utm` |
| `demandes-crm` | `date` | `source_declaree`, `type_client`, `statut` |

Les trois autres voies rendent des chiffres dans la conversation. Écris-les dans les mêmes fichiers, avec les mêmes colonnes, sans rien arrondir ni compléter. Le script lit ensuite tout de la même façon.

## Google par MCP

Deux serveurs, en **lecture seule**. Celui de Google Analytics est publié par Google (version 1.1.1). Celui de Search Console, `mcp-search-console` (version 0.6.0), est fait par un développeur indépendant : dis-le.

1. Installe `uv`. Windows : `winget install --id=astral-sh.uv -e`. Mac : `brew install uv`. Ferme et rouvre le terminal.
2. Installe l'outil `gcloud` depuis `https://docs.cloud.google.com/sdk/docs/install-sdk`.
3. Dans la console Google Cloud, crée un projet et note son **identifiant**. Active trois API : Google Analytics Admin, Google Analytics Data, Google Search Console.
4. Configure l'écran de connexion Google : public « External », puis ton adresse dans les utilisateurs tests. Sans elle, la connexion est refusée. Crée ensuite un client OAuth de type « Desktop app » et télécharge son fichier JSON. Range-le **hors du dossier du projet**. Il ne se colle jamais dans la conversation.
5. Connecte-toi, sur une seule ligne : `gcloud auth application-default login --scopes="https://www.googleapis.com/auth/analytics.readonly,https://www.googleapis.com/auth/cloud-platform" --client-id-file="CHEMIN_DU_CLIENT.json"`. La commande affiche où elle a rangé les identifiants.
6. Google Analytics : `claude mcp add analytics-mcp uvx analytics-mcp --scope user --env "GOOGLE_APPLICATION_CREDENTIALS=CHEMIN_AFFICHE.json" --env "GOOGLE_CLOUD_PROJECT=IDENTIFIANT_DU_PROJET" --env "GOOGLE_CLOUD_QUOTA_PROJECT=IDENTIFIANT_DU_PROJET"`
7. Search Console : `claude mcp add search-console uvx mcp-search-console --scope user --env "GSC_OAUTH_CLIENT_SECRETS_FILE=CHEMIN_DU_CLIENT.json"`
8. Relance Claude, tape `/mcp`, puis demande la liste de tes propriétés. Nomme-la et fais-la confirmer.

Dans Codex, les mêmes serveurs : `codex mcp add analytics-mcp --env "GOOGLE_APPLICATION_CREDENTIALS=CHEMIN_AFFICHE.json" --env "GOOGLE_CLOUD_PROJECT=IDENTIFIANT_DU_PROJET" --env "GOOGLE_CLOUD_QUOTA_PROJECT=IDENTIFIANT_DU_PROJET" '--' uvx analytics-mcp`

**Pièges.**

- Chaque commande tient sur **une seule ligne**. Les barres obliques inverses de la documentation ne marchent pas dans PowerShell.
- La documentation de Google sépare le serveur par `--`. Dans PowerShell, avec un Claude installé par npm, ces deux tirets disparaissent et la commande échoue. Écris-les entre guillemets simples, `'--'`. Les commandes `claude` ci-dessus s'en passent : le programme vient avant les options.
- Deux variables portent le même identifiant de projet : `GOOGLE_CLOUD_PROJECT` et `GOOGLE_CLOUD_QUOTA_PROJECT`. La seconde dit à Google quel projet porte les appels. Avec la connexion de l'étape 5, son absence peut donner une erreur de quota ou un refus 403.
- Application Google laissée en statut « Testing » : la connexion expire au bout de **7 jours**. Il faut se reconnecter, étape 5.
- Le compte de démonstration de Google Analytics refuse ces lectures. Il ne sert pas à s'entraîner ici.
- N'active jamais `--allow-write`, `GSC_ALLOW_WRITE` ni `GSC_ALLOW_DESTRUCTIVE` pour un bilan.

Sources : `https://developers.google.com/analytics/devguides/MCP`, `https://github.com/googleanalytics/google-analytics-mcp`, `https://github.com/AminForou/mcp-gsc`, `https://support.google.com/cloud/answer/15549945`, `https://support.google.com/analytics/answer/6367342`, `https://support.google.com/webmasters/answer/7576553`

## Treg

Un service qui relie tes comptes, puis répond à Claude. Crée ton compte sur https://treg.to/?ref=jeanfrancois-tcznw (lien partenaire).

1. `claude mcp add --transport http --scope user treg https://treg.to/mcp/`, puis `/mcp`, `treg`, se connecter.
2. Relie Google Analytics et Search Console dans ton compte Treg. Lis les droits demandés par Google : la lecture suffit pour un bilan. Tes chiffres passent alors par Treg : c'est à toi de décider. **Le catalogue ne se limite pas à la lecture** : il contient aussi des outils qui ajoutent ou retirent un site ou un sitemap, et un qui met un compte Google Analytics à la corbeille. Pour un bilan, n'appelle que des outils qui lisent : `google-analytics.report`, `google-search-console.performance`, et ceux qui listent tes sites ou tes propriétés.
3. Cherche la fiche au catalogue avant chaque appel. Les rapports Google Analytics et Search Console y sont affichés gratuits avec un compte relié. Un appel payant : annonce le prix et le total, puis attends l'accord.
4. Pour un total Search Console, ne demande aucune dimension : la somme des recherches est incomplète.

## Buffer

`claude mcp add --transport http --scope user buffer https://mcp.buffer.com/mcp`, puis `/mcp`, `buffer`, se connecter. En gratuit, l'historique s'arrête à **30 jours** : un mois non relevé est perdu. Écris le fichier `analytics/donnees/buffer-posts.csv` à chaque bilan, même sans rien analyser.

Source : `https://buffer.com/pricing`

## Lire les différences entre Google Analytics et Search Console

- Search Console compte les clics dans Google. Google Analytics compte les visites mesurées, donc seulement celles des visiteurs qui acceptent. Les deux nombres ne sont jamais égaux.
- Les données de Search Console arrivent en 2 à 3 jours. Attends le 5 du mois.
- Search Console compte les jours à l'heure de Californie.

Source : `https://support.google.com/webmasters/answer/96568`
