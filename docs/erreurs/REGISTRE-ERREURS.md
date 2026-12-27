# Registre des erreurs

## 0001. L'agent ne lit pas les pages du plugin

- **Symptôme** : `start` annonce qu'il n'a pas pu lire `assistant.md` ni `regles.md`, et invente la formulation de la question.
- **Cause** : le dossier du plugin est hors du projet. L'outil de lecture demande une autorisation par fichier.
- **Correctif** : `ottho.mjs ouvrir` et `ottho.mjs page` affichent les pages par la seule commande autorisée.
- **Preuve** : essai 3, aucun refus, question conforme.
- **Prévention** : test « commence par la commande ouvrir » sur chaque skill.

## 0002. L'autorisation de l'outil tombe au message suivant

- **Symptôme** : le mode choisi n'est pas enregistré, l'agent attend une approbation.
- **Cause** : `allowed-tools` vaut pour le tour en cours. Une réponse tapée dans le chat ouvre un nouveau tour.
- **Correctif** : aucun contournement. L'assistant et le README disent de choisir « Oui, ne plus demander » la première fois.
- **Prévention** : dans un essai sans écran, ajouter `--allowedTools "Bash(node *ottho.mjs*)"`.

## 0003. L'ancienne étape restait après la reprise

- **Symptôme** : `buffer` et `publication` présents ensemble dans l'avancement repris de la version 2.
- **Cause** : seul l'ancien nom de l'étape en cours était retiré.
- **Correctif** : tous les anciens noms sont retirés à la première écriture.
- **Preuve** : test « passage en version 3 sans perte ».

## 0004. Des essais faussés par les consignes personnelles

- **Symptôme** : aucun visible. Les réponses étaient bonnes, peut-être pour une mauvaise raison.
- **Cause** : `--setting-sources project` n'écarte pas le `CLAUDE.md` personnel de la machine.
- **Correctif** : `claudeMdExcludes` et `autoMemoryEnabled: false` dans un fichier passé par `--settings`. Essais rejoués.
- **Preuve** : le journal de session ne contient plus ces consignes (essais 5 et 6).
- **Prévention** : méthode écrite dans `CONTRIBUER.md`.

## 0005. Deux skills, deux règles pour le même lien

- **Symptôme** : la routine colle l'adresse de l'article dans la légende Instagram. `diffuser`, lancé avant `blog`, invente une adresse.
- **Cause** : la règle du lien était dans `diffuser` seulement, et l'adresse du cas fictif n'était écrite nulle part.
- **Correctif** : les deux règles sont dans `plugins/ottho-marketing/references/regles.md`, lue par tous les skills du plugin, et répétées dans le prompt de la routine, qui tourne sans cette page.
- **Preuve** : essais 24 et 25.
- **Prévention** : une règle valable pour deux skills va dans `references/regles.md`.

## 0006. Le garde-fou ne lisait pas l'intérieur d'une automatisation

- **Symptôme** : en entraînement, `create_automation` d'Airtable passait avec n'importe quel destinataire.
- **Cause** : le nom de l'outil ne parle pas d'envoi, et le contenu n'était pas lu.
- **Correctif** : `jugerAutomatisation` dans `socle/garde-fou.mjs`. Tout ce qui n'est pas une action interne à la base ou un email à l'élève est refusé.
- **Preuve** : 18 cas dans `tests/garde-fou.mjs`. Sans la protection, 14 échouent.
- **Prévention** : un outil qui prépare un envoi futur se juge sur son contenu, pas sur son nom.

## 0007. Des souvenirs et des clients inventés dans les posts

- **Symptôme** : un post ou un email raconte un client ou un souvenir en « je » que personne n'a donné.
- **Cause** : l'angle « l'histoire » demandait « un cas », le ton LinkedIn demandait la première personne, et la règle d'entraînement permettait l'inventé marqué « fictif ».
- **Correctif** : règle « aucun vécu inventé » dans `plugins/ottho-marketing/references/regles.md`, reprise dans `diffuser`, `email`, `programmer` et le prompt de la routine. Chaque angle cite la phrase de l'article qui le porte.
- **Preuve** : essais 30 à 32.
- **Prévention** : un angle qui demande une histoire dit d'où elle vient.

## 0008. Une demande d'accord jamais annoncée

- **Symptôme** : `panel` écrit dans `.claude` sans prévenir l'élève, malgré la consigne.
- **Cause** : l'annonce était demandée au moment d'écrire. L'agent enchaîne alors ses outils sans texte.
- **Correctif** : l'annonce accompagne la dernière question posée avant l'écriture, dans `panel` et `voix`.
- **Preuve** : essai 29.
- **Prévention** : un message destiné à l'élève se place dans un tour qui se termine par une question.

## 0009. Un refus sans issue pour l'email à soi-même

- **Symptôme** : en entraînement, sans adresse dans le profil, l'envoi à l'élève est refusé et l'agent s'arrête.
- **Cause** : le refus disait « Ne cherche pas un autre chemin » sans dire que l'adresse manquait.
- **Correctif** : quand noter l'adresse suffirait, le refus demande de la noter dans `personne.email_exercice`. Sinon, il reste tel quel.
- **Preuve** : six contrôles dans `tests/garde-fou.mjs`. Sans la correction, deux échouent.
- **Prévention** : un refus dit ce qui le lèverait, quand quelque chose peut le lever.

## 0010. Deux chiffres de contraste qui se contredisent

- **Symptôme** : `critique` affichait zéro texte trop pâle « dans le code » et un « à l'écran » pour la même page. Sans navigateur, il restait le zéro.
- **Cause** : `charte.mjs comparer` lit le code. Il ne voit un texte pâle que si sa couleur et son fond sont dans la même règle, et répondait `conforme: true` avec une liste vide.
- **Correctif** : `regard.mjs` rend un seul chiffre, `textes_trop_pales`, ou « non mesuré ». `comparer` dit juste après `conforme` que l'écran reste à mesurer. `critique` et `start` citent le chiffre de `REGARD`.
- **Preuve** : `plugins/ottho-design/tests/mesures.mjs`, les cas échouaient avant. Essai 35.
- **Prévention** : un script qui ne mesure pas tout le dit à côté de son verdict. Une mesure absente ne vaut jamais zéro.

## 0011. L'avant et l'après mesurés avec deux outils différents

- **Symptôme** : `page` donnait un texte trop pâle pour la page témoin, alors que l'écran en montre quatre. Les captures de l'avant pouvaient manquer.
- **Cause** : la page finale passait par `CHARTE` et `REGARD`, la page témoin par `CHARTE` seulement.
- **Correctif** : les deux commandes sur les deux pages dans `plugins/ottho-design/skills/page/SKILL.md`, partie 3, avec les captures des deux.
- **Preuve** : le même fichier de tests, un cas échouait avant. Essai 36.
- **Prévention** : une comparaison liste les mêmes commandes des deux côtés.

## 0012. Un `noindex` de Vercel pris pour celui du site

- **Symptôme** : `controle.mjs en-ligne`, lancé sur l'adresse longue, annonce l'en-tête `noindex` présent alors que `vercel.json` ne le règle pas. L'adresse courte, elle, ne l'a pas. En vrai projet, l'inverse : un rouge dont le site n'est pas la cause.
- **Cause** : Vercel ajoute lui-même `x-robots-tag: noindex` sur les aperçus, les adresses de déploiement et l'adresse générée ([documentation](https://vercel.com/docs/headers/response-headers)).
- **Correctif** : le contrôle compare l'en-tête reçu à `site/vercel.json` et nomme la cause. `deploy` et `mise-en-ligne.md` demandent l'adresse de Settings, Domains.
- **Preuve** : `plugins/ottho-site/tests/en-ligne.mjs`, trois cas échouaient avant.
- **Prévention** : une preuve en ligne se fait à l'adresse que les visiteurs utilisent.

## 0013. Des pannes Brevo absentes ou mal conseillées

- **Symptôme** : compte neuf refusé, clé éteinte, adresse IP bloquée ou expéditeur remplacé, sans explication dans `pannes.md`. Le conseil « adresse IP à autoriser » ne tenait pas : les adresses de Vercel changent.
- **Cause** : seuls le code 401 et l'expéditeur non validé avaient été prévus.
- **Correctif** : `mise-en-ligne.md`, partie « Avant » (activation, expéditeur, clé restreinte), et `pannes.md`.
- **Preuve** : aide de Brevo, articles 115000188150, 209467485, 5740111683858 et 14925263522578, lus par la session du module 6 et retrouvés par recherche. Aucun envoi réel joué.
- **Prévention** : un service extérieur se vérifie avec un compte neuf en tête, pas avec le sien.

## 0014. Un second destinataire accepté par le contrôle de la fiche

- **Symptôme** : une fiche d'exercice qui écrit à l'élève « avec copie à un.ami@example.net » est jugée complète.
- **Cause** : `verifier` cherchait seulement les adresses en `example.com`, celles des prospects.
- **Correctif** : `destinataires` dans `plugins/ottho-automatisation/scripts/equilibre.mjs` compare chaque adresse de « Action » à `personne.email_exercice`. Profil sans adresse : refus, avec la façon de la noter. Le vrai projet n'est pas concerné.
- **Preuve** : deux tests dans `plugins/ottho-automatisation/tests/equilibre.mjs`, le premier échoue sans la correction. Essai 42.
- **Prévention** : un contrôle de destinataire compare à la seule adresse permise, il ne cherche pas les adresses interdites.

## 0015. Les adresses des prospects copiées dans un outil qui envoie

- **Symptôme** : la table « Prospects » se créait dans Airtable avec toutes les colonnes du fichier, `email` compris.
- **Cause** : la consigne disait « les colonnes du fichier », sans exception.
- **Correctif** : `email` est exclue dans `plugins/ottho-automatisation/references/construire.md`. Une table plus ancienne qui l'a encore se corrige avant de continuer.
- **Preuve** : essai 41, appel prévu seulement. Création réelle dans Airtable non essayée.
- **Prévention** : une donnée dont l'outil n'a pas besoin n'y entre pas.

## 0016. Des visites comparées alors que la mesure a changé

- **Symptôme** : le bilan compare 384 visites à 362 sans réserve, et écrit « c'est la mesure qui baisse, pas le public » comme un fait.
- **Cause** : le changement de bandeau n'était traité que si l'élève parlait des visites. Rien ne disait quoi écrire dans le bilan.
- **Correctif** : règle « Les visites, si le bandeau a changé » dans `plugins/ottho-analytics/skills/start/SKILL.md`, reprise dans `references/modele-bilan.md`. L'explication reste pour la fin, après une question et des indices.
- **Preuve** : essai 44.
- **Prévention** : avant de comparer deux mois, vérifier que la mesure est restée la même.

## 0017. Une balise de Brevo écrite par un visiteur

- **Symptôme** : `{{ contact.EMAIL }}` ou `{% if %}`, tapé dans le formulaire, part tel quel dans l'objet, le corps et le nom de réponse de l'email.
- **Cause** : la fonction neutralisait le HTML, pas le langage de gabarit de Brevo. Brevo exécute `{{ }}`, `{% %}` et `{# #}` à l'envoi, aussi dans un contenu écrit directement dans la demande ([exemple officiel](https://developers.brevo.com/docs/send-a-transactional-email)). Une variable inconnue s'affiche vide, une balise mal écrite « casse tout l'email » ([langage de gabarit, dépôt de Brevo](https://github.com/getbrevo/brevo-skills/blob/main/skills/email-template-write/references/template-language.md)). Le visiteur lirait « C'est bien reçu » et la demande serait perdue. Le destinataire, lui, reste fixe.
- **Correctif** : `verifier`, dans `gabarits/api/revendeur.js`, met une espace entre les deux signes, pour tous les champs et dans les deux modes. Une adresse email qui contient une balise est refusée.
- **Preuve** : `plugins/ottho-site/tests/accolades.mjs`, en échec avant la correction. Les 16 tests du cours et les neuf essais d'attaque passent toujours. Aucun envoi réel : l'effet exact chez Brevo sans `params` n'est pas documenté.
- **Prévention** : un texte de visiteur se neutralise pour chaque langage qu'il traverse, pas seulement pour le HTML.

## 0018. Une clé écrite dans `.env.example` jugée absente

- **Symptôme** : `controle.mjs avant` annonce « Aucune clé ni mot de passe dans les fichiers » alors que `site/.env.example` en contient une. Ce fichier n'est pas ignoré par Git.
- **Cause** : tous les fichiers `.env*` étaient exclus de la recherche.
- **Correctif** : `clesOubliees` contrôle les modèles (`.env.example` et noms voisins) : une clé reconnue à sa forme, ou toute valeur derrière un nom de clé, bloque. Le message donne le fichier et la variable, jamais la valeur. `.env.local` reste permis.
- **Preuve** : `plugins/ottho-site/tests/avant.mjs`, trois cas échouaient avant.
- **Prévention** : une exclusion se règle sur ce que Git ignore, pas sur le début du nom.

## 0019. `vercel` refusé par PowerShell, et aucun geste pour créer le compte

- **Symptôme** : « l'exécution de scripts est désactivée sur ce système » à la première commande sous Windows, `EACCES` sur certains Mac, `vercel login` proposé à un élève sans compte.
- **Cause** : npm installe un script PowerShell, `vercel.ps1`, que Windows bloque sans réglage. La page supposait le compte déjà créé.
- **Correctif** : `mise-en-ligne.md`, `pannes.md` et `deploy`, avec les mots du cours : `vercel.cmd`, `npx vercel@latest`, `vercel signup`.
- **Preuve** : refus et réponse de `vercel.cmd` obtenus par la relecture du module 6. Essai 45. Mac et création d'un compte non essayés.
- **Prévention** : écrire une commande pour les deux systèmes, et partir de l'élève qui n'a rien.
