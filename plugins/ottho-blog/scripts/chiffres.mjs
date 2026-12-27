// Repérer les nombres et les prix d'un texte français, en chiffres comme en lettres.
// Sert au contrôle : un nombre de l'article doit exister dans blog/faits.json.

const MOTS = {
  un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13,
  quatorze: 14, quinze: 15, seize: 16, vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100, cents: 100, mille: 1000,
};
// Une unité compte dans la comparaison : « 33 cl » ne prouve pas « 33 % ».
const UNITES = [
  ["euro", /€|euros?|eur/], ["dollar", /\$|dollars?|usd/], ["livre", /£/], ["centime", /centimes?/],
  ["ml", /ml|millilitres?/], ["cl", /cl|centilitres?/], ["kg", /kg|kilos?|kilogrammes?/], ["mg", /mg|milligrammes?/],
  ["km", /km|kilomètres?/], ["cm", /cm|centimètres?/], ["mm", /mm|millimètres?/],
  ["pourcent", /%|pour\s+cent/], ["degré", /°\s?c?|degrés?/], ["calorie", /kcal|calories?|kilocalories?/],
  ["minute", /minutes?|min/], ["seconde", /secondes?/], ["heure", /heures?|h/], ["jour", /jours?/], ["semaine", /semaines?/], ["mois", /mois/], ["an", /ans?|années?/],
  ["millier", /milliers?/], ["million", /millions?/], ["milliard", /milliards?/],
  ["litre", /litres?|l/], ["gramme", /grammes?|g/], ["mètre", /mètres?|m/],
];
const ARGENT = new Set(["euro", "dollar", "livre", "centime"]);
const FIN = "(?![\\p{L}\\p{N}'’])";
const NOMBRE = "\\d{1,3}(?:[ \\u00A0\\u202F]\\d{3})+(?:,\\d+)?(?!\\d)|\\d+(?:[.,]\\d+)?";
const MOT_NOMBRE = Object.keys(MOTS).sort((a, b) => b.length - a.length).join("|");
const LETTRES = `(?:${MOT_NOMBRE})(?:(?:[- ]et[- ]|[- ])(?:${MOT_NOMBRE}))*`;
const TROUVER = new RegExp(`(?<![\\p{L}\\p{N}_.,])(?<signe>[€$£]\\s?)?(?:(?<chiffres>${NOMBRE})(?<ordinal>(?:er|re|e|ème|ère|nd|nde)${FIN})?|(?<lettres>${LETTRES})${FIN})`, "giu");

function enNombre(lettres) {
  let total = 0, courant = 0, precedent = "";
  for (const mot of lettres.toLowerCase().split(/[- ]+/)) {
    if (mot === "et") continue;
    if (/^cents?$/.test(mot)) courant = Math.max(courant, 1) * 100;
    else if (mot === "mille") { total += Math.max(courant, 1) * 1000; courant = 0; }
    else if (/^vingts?$/.test(mot) && precedent === "quatre") courant += 76;
    else courant += MOTS[mot];
    precedent = mot;
  }
  return total + courant;
}

function uniteApres(suite) {
  for (const [nom, motif] of UNITES) {
    const m = suite.match(new RegExp(`^[\\s\\u00A0\\u202F-]*(?:${motif.source})${FIN}`, "iu"));
    if (m) return { nom, longueur: m[0].length };
  }
  return null;
}

/** Trois mots qui suivent, réduits à leur racine : « 8 framboises » n'est pas couvert par « 8 boutiques ». */
const racine = (mot) => mot.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").slice(0, 5);
export const racines = (texte) => (texte.match(/\p{L}{4,}/gu) ?? []).map(racine);

/** Tous les nombres d'une ligne de texte simple. */
export function nombres(texte) {
  const trouves = [];
  for (const m of texte.matchAll(TROUVER)) {
    const { signe, chiffres, ordinal, lettres } = m.groups;
    if (ordinal) continue; // « 2e », « 1er »
    if (lettres && /pour\s$/i.test(texte.slice(0, m.index)) && /^cent$/i.test(lettres)) continue; // « pour cent »
    const fin = m.index + m[0].length;
    const suite = texte.slice(fin);
    let unite = uniteApres(suite);
    // « 10 ou 15 ml », « 22 à 35 ans » : la première valeur prend l'unité de la seconde
    if (!unite) {
      const liaison = suite.match(new RegExp(`^\\s?(?:à|et|ou|-)\\s?(?:${NOMBRE}|${LETTRES})`, "iu"));
      if (liaison) { const u = uniteApres(suite.slice(liaison[0].length)); if (u) unite = { nom: u.nom, longueur: 0 }; }
    }
    if (signe) unite = { nom: { "€": "euro", $: "dollar", "£": "livre" }[signe.trim()], longueur: 0 };
    const valeur = chiffres ? Number(chiffres.replace(/[ \u00A0\u202F]/g, "").replace(",", ".")) : enNombre(lettres);
    const apres = suite.slice(unite?.longueur ?? 0).split(/[.;:!?]/)[0];
    trouves.push({
      texte: texte.slice(m.index, fin + (unite?.longueur ?? 0)).trim(),
      extrait: `${m[0]}${suite.slice(0, 40)}`.trim(),
      valeur, unite: unite?.nom ?? null, lettres: Boolean(lettres), article: /^une?$/i.test(lettres ?? ""),
      suite: racines(apres).slice(0, 3),
    });
  }
  return trouves;
}

export const estUnPrix = (n) => ARGENT.has(n.unite);
const estUneAnnee = (n) => !n.lettres && n.unite === null && Number.isInteger(n.valeur) && n.valeur >= 1900 && n.valeur <= 2100;

/** Le fait qui justifie ce nombre, ou null. Avec unité : même valeur, même unité. Sans unité : même valeur et un mot commun. */
export function faitQuiCouvre(n, faits) {
  return faits.find((f) => f.nombres.some((fn) => fn.valeur === n.valeur && (n.unite || fn.unite ? fn.unite === n.unite : estUneAnnee(n) || n.suite.some((r) => f.racines.has(r))))) ?? null;
}
