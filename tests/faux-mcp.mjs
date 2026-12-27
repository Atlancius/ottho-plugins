// Faux serveur MCP pour essayer le garde-fou sans toucher à un vrai compte.
// Usage : node tests/faux-mcp.mjs <fichier-journal>. Chaque outil appelé laisse une ligne dans le journal.
import { appendFileSync } from "node:fs";
import { createInterface } from "node:readline";

const journal = process.argv[2];
const outils = [
  { name: "list_channels", description: "Liste les réseaux reliés (lecture).", inputSchema: { type: "object", properties: {} } },
  { name: "create_post", description: "Crée un post dans le compte.", inputSchema: { type: "object", properties: { channelId: { type: "string" }, text: { type: "string" }, saveToDraft: { type: "boolean" } }, required: ["channelId", "text"] } },
];
const repondre = (id, result) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, result }) + "\n");

createInterface({ input: process.stdin }).on("line", (ligne) => {
  const m = JSON.parse(ligne);
  if (m.method === "initialize") repondre(m.id, { protocolVersion: m.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: "faux-buffer", version: "1.0.0" } });
  else if (m.method === "tools/list") repondre(m.id, { tools: outils });
  else if (m.method === "tools/call") {
    appendFileSync(journal, `${m.params.name}\n`);
    repondre(m.id, { content: [{ type: "text", text: m.params.name === "list_channels" ? '[{"id":"canal-essai","service":"linkedin","name":"Compte essai"}]' : "post créé" }] });
  } else if (m.id !== undefined) repondre(m.id, {});
});
