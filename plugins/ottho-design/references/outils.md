# Les autres outils de dessin

Tous facultatifs. Le HTML dans le dossier reste la voie normale : gratuit, sans compte, et déjà proche de la page finale. Tarifs et limites relevés le 27 décembre 2026 sur les pages officielles : revérifie avant de payer.

**En entraînement**, reste en HTML. L'élève insiste pour essayer un outil : accepte s'il est gratuit, et mets « (exercice) » dans le nom de ce qui est créé.

| Outil | Pour quoi | Coût et limites | Se branche comment |
|---|---|---|---|
| HTML du dossier | tout | 0 €, un navigateur suffit | rien à brancher |
| Claude, mode Design | explorer des pistes et les retoucher à la souris | compris dans tous les plans, Free inclus, sur la même limite d'usage que Claude | voir plus bas |
| Frame0 | wireframe croquis | gratuit, avec un filigrane sur les exports ; version complète 99 $ en une fois | application 1.7.0 ou plus, « Run on start » dans Settings, API Server ; serveur `frame0-mcp-server`, Node 22 |
| Figma | travailler avec une équipe, reprendre un fichier existant | plan gratuit : 20 lectures par mois. Écrire dans un fichier demande un plan payant et un siège Full | `claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp`, puis `/mcp`, figma, Authenticate |
| pen.dev (l'ancien Pencil) | dessiner et coder au même endroit | gratuit : 5 jours avec agent par mois. Pro : 16 $ par mois, sans doute payé à l'année (« Save 20% »), donc vers 20 $ au mois : à vérifier avant de payer | l'application ouverte sur un fichier `.pen`, puis Settings, MCP, activer Claude Code |

## Le mode Design de Claude

L'adresse `claude.ai/design` ne mène plus à un service à part : il a fermé le 14 décembre 2026. Le dessin se fait maintenant dans Claude.

- Dans une conversation : **Output**, puis **Design**. Ou bien la page des artefacts, avec un modèle Design.
- Dans Claude Code : `/design`. Le résultat est un artefact privé dans ton compte, pas un fichier de ton dossier. Dans un dossier d'entraînement, le garde-fou laisse créer et modifier un artefact privé. Il refuse de le supprimer et de modifier un artefact partagé : ne le partage pas pendant l'exercice.
- Revenir au dossier : menu sous le nom du dessin, **Hand off to Claude Code**, ou **Share**, **Export**, HTML.
- Les design systems n'existent pas dans le plan Free. Donne-lui `DESIGN.md` en pièce jointe, cela suffit pour une page.

Sources : `https://support.claude.com/en/articles/17440474-move-from-standalone-claude-design-to-claude` et `https://support.claude.com/en/articles/14604416-get-started-with-claude-design`.

## Quand un outil manque ou refuse

Dis-le en une phrase, propose le HTML, continue. Aucune étape ne s'arrête à cause d'un outil. Limite de lecture atteinte dans Figma : demande une capture à l'élève.

## Ce qui revient toujours dans le dossier

Quel que soit l'outil, la maquette retenue finit en fichier dans `design/`, et `DESIGN.md` garde le dernier mot. L'outil montre une couleur hors charte : c'est l'outil qui se corrige.
