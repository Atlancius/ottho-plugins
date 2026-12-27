# Mettre en ligne sur Vercel

Commandes et limites relevées le 27 décembre 2026 dans la documentation de Vercel et de Brevo. Une commande répond autre chose : crois ce que tu vois à l'écran.

## Avant

- Un compte Vercel gratuit. Pas encore de compte : `vercel signup` le crée, au tableau plus bas. **Le plan gratuit (Hobby) est réservé à un usage personnel, non commercial.** L'exercice y entre. Un site qui sert à vendre ou à trouver des clients demande le plan Pro, 20 $ par mois.
- Un compte Brevo gratuit : 300 emails par jour. Trois réglages, faits par l'élève :
  - **L'activation.** Sur un compte neuf, l'envoi transactionnel s'active à part, par un message au support depuis le compte (aide, « Support et tickets ») : l'adresse du site, « des emails transactionnels, pas de campagnes », quelques envois par mois. Compte un ou deux jours ouvrés. Sans réponse, le site peut partir : seul l'email attendra.
  - **L'expéditeur.** Paramètres, Expéditeurs, domaines et IP : ajoute l'adresse, puis tape le code à 6 chiffres reçu. Une adresse gratuite (gmail.com, orange.fr) marche pour l'exercice, mais Brevo la remplace par une des siennes, en `brevosend.com` : c'est normal, cherche ce nom dans les indésirables. Vrai projet : une adresse à ton nom de domaine, authentifié dans Brevo.
  - **La clé.** Paramètres, SMTP & API, Clés API et MCP. Un accès « Restricted » est proposé : prends-le, avec « All » pour « Transactional email » seulement. Volée, elle ne donne ni tes contacts ni tes campagnes. Une clé sans appel réussi pendant 90 jours est désactivée, même sans date de fin.
- L'outil de Vercel : `npm install -g vercel`, puis `vercel --version`.
  - **Windows** : écris `vercel.cmd` à la place de `vercel`, comme `npm.cmd` au premier module. Sinon PowerShell peut répondre « l'exécution de scripts est désactivée sur ce système ». Ne change pas ce réglage de Windows : `vercel.cmd` suffit.
  - **Mac** : l'installation s'arrête sur `EACCES` ? Écris `npx vercel@latest` à la place de `vercel`. Pas de `sudo`.
  - Vercel était déjà installé ? Relance `npm install -g vercel@latest` d'abord.

## Les gestes, dans cet ordre

Depuis le dossier de l'élève, celui qui contient `site/`. « Toi » : l'élève tape la commande dans son propre terminal. Donne-lui la forme qui marche chez lui, `vercel`, `vercel.cmd` ou `npx vercel@latest`, et garde-la pour toutes les lignes, les tiennes comprises.

| # | Qui | Commande | Pourquoi |
|---|---|---|---|
| 1 | Toi | `vercel signup` ; déjà un compte : `vercel login` | `signup` demande l'email, puis ouvre le navigateur : crée le compte avec l'offre **Hobby**, usage personnel. Le terminal est connecté ensuite, dans les deux cas |
| 2 | Assistant | `vercel deploy --dry --cwd site` | voir la liste des fichiers qui partiraient, sans rien envoyer |
| 3 | Toi | `vercel link --cwd site` | créer le projet, accepter les réglages proposés |
| 4 | Toi | `vercel env add BREVO_API_KEY --environment production --cwd site` | coller la clé, elle ne passe pas par le chat |
| 5 | Toi | la même chose avec `DESTINATAIRE`, puis `EXPEDITEUR` | ton adresse, puis l'adresse validée chez Brevo |
| 6 | Assistant, après un oui | `vercel deploy --prod --cwd site` | mettre en ligne |
| 7 | Toi | la règle du pare-feu, plus bas | la vraie limite de débit |
| 8 | Assistant | `CONTROLE en-ligne <adresse> --rafale` | vérifier le site publié |
| 9 | Toi | envoyer une demande depuis la page | voir l'email arriver |

Ce qu'il faut savoir :

- **Le premier envoi d'un nouveau projet est public**, même sans `--prod`. Il n'y a pas d'essai discret la première fois : le contrôle passe avant.
- Une variable ajoutée ou changée ne compte qu'au **prochain** déploiement.
- L'adresse à partager et à contrôler est la courte, en `.vercel.app` : page du projet, **Settings**, **Domains**. Les adresses longues, avec le nom de ton équipe ou une suite de lettres, peuvent demander une connexion. Vercel y ajoute lui-même un `noindex` : un contrôle fait là ne prouve rien pour l'adresse courte.
- N'accepte jamais l'achat d'un domaine pendant l'exercice.

## La règle du pare-feu

Dans le projet Vercel : **Firewall**, **Configure**, **+ New Rule**. Condition : **Request Path**, **Equals**, `/api/revendeur` (ou `/api/contact`). Action : **Rate Limit**, **Fixed Window**, 60 secondes, 5 demandes, par adresse IP, réponse **429**. **Save Rule**, **Review Changes**, **Publish**. Le plan gratuit permet une règle de ce type par projet.

Sans **Publish**, la règle reste un brouillon et ne protège rien. Le compteur écrit dans la fonction n'est qu'un filet : chaque copie du serveur a le sien.

## Revenir en arrière

Page du projet, **Instant Rollback** : la version précédente revient en quelques secondes. Ensuite, les nouvelles mises en ligne ne remplacent plus le site tant que tu n'as pas promu une version : `vercel promote <adresse> --cwd site`.

## Un domaine, en vrai projet seulement

Projet, **Settings**, **Domains** : ajoute le tien et suis les lignes DNS affichées. L'achat se fait chez qui tu veux, par toi. Ensuite, mets à jour les adresses canoniques et `sitemap.xml`.
