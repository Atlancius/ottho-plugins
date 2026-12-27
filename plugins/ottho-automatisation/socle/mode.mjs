// Socle Ottho : lire le mode du dossier (entraînement ou vrai projet).
// Sans dépendance. Importé par garde-fou.mjs et ottho.mjs, et par tout script
// de plugin qui publie, envoie, planifie ou dépense.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/** Remonte depuis `depart` jusqu'au premier dossier qui contient .ottho/profil.json. */
export function trouverProfil(depart) {
  let dossier = resolve(depart);
  for (;;) {
    const chemin = join(dossier, ".ottho", "profil.json");
    if (existsSync(chemin)) return chemin;
    const parent = dirname(dossier);
    if (parent === dossier) return null;
    dossier = parent;
  }
}

/** Lit un JSON, avec ou sans marque d'ordre des octets (PowerShell en ajoute une). */
export function lireJson(chemin) {
  return JSON.parse(readFileSync(chemin, "utf8").replace(/^\uFEFF/, ""));
}

/**
 * Mode du dossier.
 * - aucun profil : mode null, rien n'est bloqué ;
 * - profil illisible, mode absent ou inconnu : entraînement, par prudence.
 */
export function lireMode(depart) {
  const chemin = trouverProfil(depart);
  if (!chemin) return { mode: null, chemin: null, profil: null, lisible: false };
  try {
    const profil = lireJson(chemin);
    return { mode: profil?.mode === "reel" ? "reel" : "entrainement", chemin, profil, lisible: true };
  } catch {
    return { mode: "entrainement", chemin, profil: null, lisible: false };
  }
}
