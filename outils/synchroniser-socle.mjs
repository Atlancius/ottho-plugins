// Copie socle/ dans chaque plugin. Usage : node outils/synchroniser-socle.mjs [--verifier]
// --verifier ne change rien et sort en erreur si une copie diverge.
import { cpSync, existsSync, readdirSync, readFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = fileURLToPath(new URL("..", import.meta.url));
const SOURCE = join(RACINE, "socle");

/** Plugins qui portent une copie du socle, modèle compris. */
export function plugins() {
  return readdirSync(join(RACINE, "plugins"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
}

/** Écarts entre socle/ et la copie d'un plugin : fichiers manquants, différents ou en trop. */
export function ecarts(plugin) {
  const copie = join(RACINE, "plugins", plugin, "socle");
  const attendus = readdirSync(SOURCE);
  const presents = existsSync(copie) ? readdirSync(copie) : [];
  return [
    ...attendus.filter((f) => !presents.includes(f)).map((f) => `${f} manque`),
    ...attendus.filter((f) => presents.includes(f) && !readFileSync(join(SOURCE, f)).equals(readFileSync(join(copie, f)))).map((f) => `${f} diffère`),
    ...presents.filter((f) => !attendus.includes(f)).map((f) => `${f} en trop`),
  ];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const verifier = process.argv.includes("--verifier");
  for (const plugin of plugins()) {
    const liste = ecarts(plugin);
    if (!liste.length) { console.log(`${plugin} : à jour`); continue; }
    if (verifier) { console.log(`${plugin} : ${liste.join(", ")}`); process.exitCode = 1; continue; }
    const copie = join(RACINE, "plugins", plugin, "socle");
    cpSync(SOURCE, copie, { recursive: true });
    for (const f of readdirSync(copie)) if (!existsSync(join(SOURCE, f))) unlinkSync(join(copie, f));
    console.log(`${plugin} : ${liste.length} fichier(s) mis à jour`);
  }
}
