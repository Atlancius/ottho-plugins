# Brancher les services

Chaque service se branche une fois. Relance l'agent après un ajout. **Une clé ne se colle jamais dans le chat, ni dans une commande affichée à l'écran, ni dans un fichier du projet.** Préfère la connexion par navigateur : elle ne te donne aucune clé à garder.

L'application Claude (bureau et web) : Personnaliser, Connecteurs, puis le service. C'est le chemin le plus simple quand le service y figure.

## Buffer

Compte sur buffer.com.

- **Claude Code** : `claude mcp add --transport http --scope user buffer https://mcp.buffer.com/mcp`, puis `/mcp`, `buffer`, se connecter.
- **Codex** : `codex mcp add buffer --url https://mcp.buffer.com/mcp`, puis `codex mcp login buffer`.

## Treg

Compte : https://treg.to/?ref=jeanfrancois-tcznw (lien partenaire). Paiement à l'appel, sans abonnement.

- **Claude Code** : `claude mcp add --transport http --scope user treg https://treg.to/mcp/`, puis `/mcp`, `treg`, se connecter.
- **Codex** : `codex mcp add treg --url https://treg.to/mcp/`, puis `codex mcp login treg`.
- Relie ensuite tes réseaux dans ton compte Treg, en lecture d'abord.

## Brevo

Compte gratuit sur brevo.com.

1. **Par navigateur, à essayer d'abord** : connecteur Brevo dans l'application Claude, ou `claude mcp add --transport http --scope user brevo https://mcp.brevo.com/v1/brevo/mcp`, puis `/mcp`, `brevo`, se connecter.
2. **Par clé, si la connexion échoue** : dans Brevo, SMTP et API, Clés API, génère une clé et coche « Create MCP server API key ». Range-la toi-même dans la variable d'environnement `BREVO_MCP_KEY`. Puis, en gardant les guillemets simples pour que la clé ne s'affiche pas :
   - Claude Code : `claude mcp add --transport http --scope user brevo https://mcp.brevo.com/v1/brevo/mcp --header 'Authorization: Bearer ${BREVO_MCP_KEY}'`
   - Codex : `codex mcp add brevo --url https://mcp.brevo.com/v1/brevo/mcp --bearer-token-env-var BREVO_MCP_KEY`

## Vérifier

`claude mcp list` ou `codex mcp list`, puis l'outil de compte du service, en lecture seule. Annonce le nom du compte.
