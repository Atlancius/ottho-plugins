// Mon bilan du mois : lire les fichiers, additionner, comparer, signaler. Sans dépendance.
// Se lance depuis le dossier de l'élève. <dossier> : donnees/analytics (exercice) ou analytics/donnees (vrai projet).
//   node bilan.mjs controler <dossier>
//   node bilan.mjs mois <dossier> [mois=2026-10]
//   node bilan.mjs ecarts <dossier> [mois=2026-10]
//   node bilan.mjs creuser <dossier> ecart=demandes [niveau=1|2] [mois=2026-10]
//   node bilan.mjs recherches <dossier> [mois=2026-10]
//   node bilan.mjs convertir <source> <export.csv> champ="Nom de colonne" ... [mois=2026-10] [--remplacer]
//   node bilan.mjs verifier <bilan.md> <dossier> [mois=2026-10]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { lireMode } from "../socle/mode.mjs";
import { lancer, lireCsv, nombre, options, refuser } from "./csv.mjs";

// `requis` : sans ces colonnes, le fichier est refusé. `autres` : absentes, le chiffre est « non disponible ».
export const SOURCES = {
  ga4: { nom: "Google Analytics", requis: ["date", "canal", "source", "sessions"], autres: ["page_destination", "temps_engagement_s", "generate_lead", "inscriptions"], entiers: ["sessions", "generate_lead", "inscriptions"], quotidien: true },
  "search-console": { nom: "Search Console", requis: ["date", "clics", "impressions"], autres: ["requete", "page", "position"], entiers: ["clics", "impressions"], quotidien: true },
  // Facultatif : Search Console exporte les recherches à part, sans date. Jamais dans les totaux.
  recherches: { nom: "Recherches Google", requis: ["date", "requete", "clics", "impressions", "position"], autres: ["page"], entiers: ["clics", "impressions"], facultatif: true },
  "buffer-posts": { nom: "Posts", requis: ["date", "reseau", "impressions"], autres: ["angle", "lien_utm", "reactions", "commentaires", "clics"], entiers: ["impressions", "reactions", "commentaires", "clics"] },
  "brevo-campagnes": { nom: "Newsletter", requis: ["date", "nom", "envoyes", "clics"], autres: ["ouvertures", "desinscriptions", "lien_utm"], entiers: ["envoyes", "ouvertures", "clics", "desinscriptions"] },
  "demandes-crm": { nom: "Demandes reçues", requis: ["date"], autres: ["type_client", "source_declaree", "statut"], entiers: [] },
};
const DECIMAUX = ["temps_engagement_s", "position"];
const PETIT = 30; // sous ce nombre, un pourcentage trompe

const moisDe = (date) => date.slice(0, 7);
const moisAvant = (mois) => { const [a, m] = mois.split("-").map(Number); return m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, "0")}`; };
const joursDuMois = (mois) => { const [a, m] = mois.split("-").map(Number); return new Date(Date.UTC(a, m, 0)).getUTCDate(); };
const jourSuivant = (date, n = 1) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const arrondi = (n, d = 1) => Number(n.toFixed(d));

function entier(brut, ou) {
  if (/^\d{1,3}(,\d{3})+$/.test(brut)) refuser(`${ou}« ${brut} » est ambigu : écris le nombre sans virgule.`);
  const n = nombre(brut, ou);
  if (n != null && !Number.isInteger(n)) refuser(`${ou}« ${brut} » devrait être un nombre entier.`);
  return n;
}

function dateValide(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) && jourSuivant(date, 0) === date;
}

function chargerSource(cle, chemin) {
  const { requis, autres, entiers } = SOURCES[cle];
  const { colonnes, lignes } = lireCsv(chemin, requis);
  const fichier = basename(chemin);
  for (const l of lignes) {
    const ou = `${fichier}, ligne ${l._ligne} : `;
    if (!dateValide(l.date)) refuser(`${ou}« ${l.date} » n'est pas une date AAAA-MM-JJ.`);
    for (const c of entiers) if (c in l) l[c] = entier(l[c], ou);
    for (const c of DECIMAUX) if (c in l) l[c] = nombre(l[c], ou);
  }
  const dates = lignes.map((l) => l.date).sort();
  return { fichier, lignes, du: dates[0], au: dates.at(-1), absentes: autres.filter((c) => !colonnes.includes(c)), colonnes };
}

export function charger(dossier) {
  if (!dossier || !existsSync(dossier)) refuser(`Dossier introuvable : ${dossier ?? "donne le dossier des fichiers"}.`);
  const sources = {};
  for (const cle of Object.keys(SOURCES)) {
    const chemin = [`${cle}-FICTIF.csv`, `${cle}.csv`].map((n) => join(dossier, n)).filter(existsSync);
    if (chemin.length > 1) refuser(`${cle} existe en version réelle et en version FICTIF dans ${dossier} : garde une seule des deux.`);
    if (chemin.length) sources[cle] = chargerSource(cle, chemin[0]);
  }
  if (!Object.keys(sources).length) refuser(`Aucun fichier reconnu dans ${dossier}. Noms attendus : ${Object.keys(SOURCES).map((c) => `${c}.csv`).join(", ")}.`);
  return sources;
}

function lireMois(sources, demande) {
  if (demande) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(demande)) refuser(`mois=${demande} : écris AAAA-MM, par exemple 2026-10.`);
    if (!Object.values(sources).some((s) => s.lignes.some((l) => moisDe(l.date) === demande))) refuser(`Aucune ligne pour ${demande} dans ces fichiers.`);
    return demande;
  }
  return Object.values(sources).map((s) => moisDe(s.au)).sort().at(-1);
}

const du = (source, mois) => source?.lignes.filter((l) => moisDe(l.date) === mois) ?? [];

/** Total d'une colonne. Colonne absente ou toutes les cases vides : null, « non disponible ». Aucune ligne : zéro. */
function somme(lignes, colonne) {
  if (!lignes.length) return 0;
  const valeurs = lignes.map((l) => l[colonne]).filter((v) => v != null);
  return valeurs.length ? valeurs.reduce((a, b) => a + b, 0) : null;
}

/** Range les lignes par valeur, dans une Map. */
function grouper(lignes, cle) {
  const lire = typeof cle === "function" ? cle : (l) => l[cle], groupes = new Map();
  for (const l of lignes) groupes.set(lire(l), [...(groupes.get(lire(l)) ?? []), l]);
  return groupes;
}
const plusGrand = (lignes, colonne) => lignes.reduce((a, b) => ((b[colonne] ?? -1) > (a?.[colonne] ?? -1) ? b : a), null);

/** Un fichier qui ne couvre pas le mois d'avant ne dit pas « zéro » : il ne dit rien. */
function comparer(source, mois, calcul) {
  const avant = moisAvant(mois);
  const couvert = (m) => source.lignes.some((l) => moisDe(l.date) === m) || (source.du <= `${m}-01` && source.au >= `${m}-28`);
  const a = couvert(mois) ? calcul(du(source, mois)) : null, b = couvert(avant) ? calcul(du(source, avant)) : null;
  const resultat = { mois: a, avant: b, ecart: a == null || b == null ? null : a - b, pour_cent: null };
  if (resultat.ecart != null && b >= PETIT) resultat.pour_cent = Math.round((resultat.ecart / b) * 100);
  else if (resultat.ecart != null) resultat.lecture = "petit nombre : dis les deux nombres, pas un pourcentage";
  return resultat;
}

export function chiffresDuMois(sources, mois) {
  const chiffres = [];
  const ajouter = (cle, nom, source, calcul) => {
    if (!sources[source]) return;
    const s = sources[source], ligne = { cle, nom, fichier: s.fichier, ...comparer(s, mois, calcul) };
    if (SOURCES[source].quotidien && moisDe(s.au) === mois && Number(s.au.slice(8)) < joursDuMois(mois) && ligne.mois != null) {
      ligne.jusqu_au = s.au;
      ligne.par_jour = { mois: arrondi(ligne.mois / Number(s.au.slice(8))), avant: ligne.avant == null ? null : arrondi(ligne.avant / joursDuMois(moisAvant(mois))) };
    }
    chiffres.push(ligne);
  };
  const total = (colonne) => (lignes) => somme(lignes, colonne);
  ajouter("demandes", "Demandes reçues (ton suivi)", "demandes-crm", (l) => l.length);
  ajouter("demandes_ga4", "Demandes vues par Google Analytics", "ga4", total("generate_lead"));
  ajouter("visites", "Visites mesurées", "ga4", total("sessions"));
  ajouter("inscriptions", "Inscriptions à la newsletter", "ga4", total("inscriptions"));
  ajouter("clics_google", "Clics depuis Google", "search-console", total("clics"));
  ajouter("affichages_google", "Affichages dans Google", "search-console", total("impressions"));
  for (const reseau of [...grouper(sources["buffer-posts"]?.lignes ?? [], "reseau").keys()].sort()) {
    const seul = (calcul) => (lignes) => calcul(lignes.filter((l) => l.reseau === reseau));
    ajouter(`posts_${reseau.toLowerCase()}`, `Posts ${reseau}`, "buffer-posts", seul((l) => l.length));
    ajouter(`affichages_${reseau.toLowerCase()}`, `Affichages ${reseau}`, "buffer-posts", seul(total("impressions")));
    ajouter(`reactions_${reseau.toLowerCase()}`, `Réactions (likes) ${reseau}`, "buffer-posts", seul(total("reactions")));
    ajouter(`commentaires_${reseau.toLowerCase()}`, `Commentaires ${reseau}`, "buffer-posts", seul(total("commentaires")));
    ajouter(`clics_${reseau.toLowerCase()}`, `Clics ${reseau}`, "buffer-posts", seul(total("clics")));
  }
  ajouter("newsletters_envoyees", "Newsletters envoyées", "brevo-campagnes", total("envoyes"));
  ajouter("clics_newsletter", "Clics dans la newsletter", "brevo-campagnes", total("clics"));
  return chiffres;
}

function repartition(source, mois, colonne, calcul) {
  if (!source?.colonnes.includes(colonne)) return undefined;
  const lignes = [...du(source, mois), ...du(source, moisAvant(mois))];
  return [...grouper(lignes, colonne)].map(([nom, l]) => ({ nom, mois: calcul(l.filter((x) => moisDe(x.date) === mois)), avant: calcul(l.filter((x) => moisDe(x.date) !== mois)) }))
    .sort((a, b) => b.mois - a.mois || b.avant - a.avant);
}

function preparer(args) {
  const [dossier, ...reste] = args;
  const sources = charger(dossier);
  const o = options(reste);
  return { sources, o, mois: lireMois(sources, o.mois) };
}

export function controler([dossier]) {
  const sources = charger(dossier);
  return {
    sources: Object.entries(sources).map(([cle, s]) => ({
      source: SOURCES[cle].nom, fichier: s.fichier, lignes: s.lignes.length, du: s.du, au: s.au,
      colonnes_absentes: s.absentes,
      cases_vides: Object.fromEntries(SOURCES[cle].entiers.map((c) => [c, s.lignes.filter((l) => c in l && l[c] == null).length]).filter(([, n]) => n)),
    })),
    sources_absentes: Object.keys(SOURCES).filter((c) => !sources[c] && !SOURCES[c].facultatif).map((c) => `${c}.csv (${SOURCES[c].nom})`),
    regle: "Une case vide, une colonne ou une source absente se dit « non disponible ». Jamais zéro.",
  };
}

export function bilanDuMois(args) {
  const { sources, mois } = preparer(args);
  const chiffres = chiffresDuMois(sources, mois);
  const visites = chiffres.find((c) => c.cle === "visites")?.mois ?? null;
  return {
    mois, avant: moisAvant(mois), chiffres,
    visites_par_canal: repartition(sources.ga4, mois, "canal", (l) => somme(l, "sessions")),
    visites_par_source: repartition(sources.ga4, mois, "source", (l) => somme(l, "sessions")),
    demandes_par_source: repartition(sources["demandes-crm"], mois, "source_declaree", (l) => l.length),
    peu_de_visites: visites != null && visites < 200 ? "Moins de 200 visites : parle en nombres, pas en pourcentages." : undefined,
    demandes_sans_suivi: sources["demandes-crm"] ? undefined : "Aucun suivi des demandes : le nombre de vraies demandes est non disponible.",
  };
}

// Les écarts : un constat et une question, jamais l'explication.
const NATUREL = /recherche naturelle|organic search/i;
const liste = (map, champs) => [...map].map(([cle, l]) => champs(cle, l));

/** Jours où un canal fait au moins 10 visites et quatre fois son niveau habituel. */
function joursHors(ga4, mois) {
  const jours = [];
  for (let j = ga4.du; j <= ga4.au; j = jourSuivant(j)) jours.push(j);
  return liste(grouper(ga4.lignes, "canal"), (canal, lignes) => {
    const parJour = grouper(lignes, "date");
    const valeurs = jours.map((j) => somme(parJour.get(j) ?? [], "sessions") ?? 0);
    const habituel = [...valeurs].sort((a, b) => a - b)[Math.floor(valeurs.length / 2)];
    return jours.map((jour, i) => ({ jour, canal, visites: valeurs[i], habituel })).filter((x) => x.visites >= 10 && x.visites >= 4 * habituel && [mois, moisAvant(mois)].includes(moisDe(x.jour)));
  }).flat().sort((a, b) => a.jour.localeCompare(b.jour));
}

const DETECTEURS = {
  demandes({ sources, mois }) {
    const ga4 = sources.ga4?.colonnes.includes("generate_lead") && sources["demandes-crm"] ? somme(du(sources.ga4, mois), "generate_lead") : null;
    const suivi = du(sources["demandes-crm"], mois).length;
    if (ga4 == null || ga4 === suivi) return null;
    return {
      constat: `Google Analytics compte ${ga4} demandes. Ton suivi en compte ${suivi}.`,
      question: "D'où vient la différence, et lequel des deux gardes-tu ?",
      1: () => ({ jour_par_jour: [...new Set([...du(sources.ga4, mois).filter((l) => l.generate_lead).map((l) => l.date), ...du(sources["demandes-crm"], mois).map((l) => l.date)])].sort().map((jour) => ({ jour, google_analytics: somme(sources.ga4.lignes.filter((l) => l.date === jour), "generate_lead") ?? 0, suivi: sources["demandes-crm"].lignes.filter((l) => l.date === jour).length })) }),
      2: () => {
        const parJour = liste(grouper(du(sources.ga4, mois).filter((l) => l.generate_lead), "date"), (jour, l) => ({ jour, demandes: somme(l, "generate_lead"), suivi: sources["demandes-crm"].lignes.filter((x) => x.date === jour).length, ou: l.map((x) => ({ canal: x.canal, page: x.page_destination ?? null, demandes: x.generate_lead })) }));
        return { jour_le_plus_different: parJour.sort((a, b) => (b.demandes - b.suivi) - (a.demandes - a.suivi))[0] ?? null };
      },
    };
  },
  google({ sources, mois }) {
    const sc = sources["search-console"], ga4 = sources.ga4;
    if (!sc || !ga4) return null;
    const parJour = (s, m, colonne, garder = () => true) => {
      const fin = moisDe(s.au) === m ? Number(s.au.slice(8)) : joursDuMois(m);
      return (somme(du(s, m).filter(garder), colonne) ?? 0) / fin;
    };
    const naturel = (l) => NATUREL.test(l.canal);
    const avant = moisAvant(mois);
    const clics = parJour(sc, mois, "clics") / parJour(sc, avant, "clics") - 1, visites = parJour(ga4, mois, "sessions", naturel) / parJour(ga4, avant, "sessions", naturel) - 1;
    if (!Number.isFinite(clics) || !Number.isFinite(visites) || clics * visites >= 0 || Math.min(Math.abs(clics), Math.abs(visites)) < 0.05) return null;
    const t = (s, m, colonne, garder = () => true) => somme(du(s, m).filter(garder), colonne);
    return {
      constat: `Clics depuis Google : ${t(sc, avant, "clics")} puis ${t(sc, mois, "clics")}. Visites venues de Google, mesurées sur ton site : ${t(ga4, avant, "sessions", naturel)} puis ${t(ga4, mois, "sessions", naturel)}. Les deux ne vont pas dans le même sens.`,
      question: "Est-ce le public qui baisse, ou la mesure ? Où regarder pour le savoir ?",
      1: () => {
        const fin = [sc.au, ga4.au].sort()[0].slice(0, 7) === mois ? Number([sc.au, ga4.au].sort()[0].slice(8)) : joursDuMois(mois);
        const tranches = [];
        for (let d = 1; d <= fin; d += 7) {
          const dans = (l) => Number(l.date.slice(8)) >= d && Number(l.date.slice(8)) < d + 7 && Number(l.date.slice(8)) <= fin;
          tranches.push({ du: d, au: Math.min(d + 6, fin), clics: somme(du(sc, mois).filter(dans), "clics"), visites: somme(du(ga4, mois).filter((l) => naturel(l) && dans(l)), "sessions") });
        }
        return { semaine_par_semaine: tranches };
      },
      2: () => ({ a_lire: "Dans le journal, cherche un changement fait sur le site au moment où l'écart se creuse. Que mesure Google Analytics quand un visiteur refuse la mesure ?" }),
    };
  },
  pics({ sources, mois }) {
    const jours = sources.ga4 ? joursHors(sources.ga4, mois) : [];
    if (!jours.length) return null;
    return {
      constat: `${new Set(jours.map((x) => x.jour)).size} jour(s) sortent du lot : un canal y fait au moins quatre fois son niveau habituel.`,
      question: "Que s'est-il passé ces jours-là ?",
      1: () => ({ jours }),
      2: () => ({
        jours: jours.map((x) => ({
          ...x,
          pages: liste(grouper(sources.ga4.lignes.filter((l) => l.date === x.jour && l.canal === x.canal), (l) => l.page_destination ?? "non disponible"), (page, l) => ({ page, visites: somme(l, "sessions") })).sort((a, b) => b.visites - a.visites).slice(0, 3),
          newsletter_du_jour: sources["brevo-campagnes"]?.lignes.filter((l) => l.date === x.jour).map((l) => ({ nom: l.nom, clics: l.clics, lien: l.lien_utm ?? null })) ?? [],
          posts_du_jour: sources["buffer-posts"]?.lignes.filter((l) => l.date === x.jour).map((l) => ({ reseau: l.reseau, angle: l.angle ?? null, clics: l.clics ?? null })) ?? [],
        })),
      }),
    };
  },
  noms({ sources, mois }) {
    const doubles = [...grouper(du(sources.ga4, mois), (l) => l.source.trim().toLowerCase()).values()].map((l) => [...grouper(l, "source")]).filter((v) => v.length > 1);
    if (!doubles.length) return null;
    return {
      constat: "Dans les visites, une même source est écrite de plusieurs façons.",
      question: "Laquelle, et combien de visites a-t-elle vraiment ?",
      1: () => ({ indice: "Compare les noms de « visites_par_source », lettre par lettre." }),
      2: () => ({ ecritures: doubles.map((v) => v.map(([nom, l]) => ({ nom, visites: somme(l, "sessions") }))) }),
    };
  },
  courtes({ sources, mois }) {
    const courtes = du(sources.ga4, mois).filter((l) => l.temps_engagement_s != null && l.temps_engagement_s <= 5);
    const n = somme(courtes, "sessions") ?? 0;
    if (n < 10) return null;
    return {
      constat: `${n} visites durent 5 secondes ou moins.`,
      question: "Ces visites sont-elles de vrais visiteurs ?",
      1: () => ({ par_jour: liste(grouper(courtes, "date"), (jour, l) => ({ jour, visites: somme(l, "sessions") })) }),
      2: () => ({ detail: courtes.map((l) => ({ jour: l.date, canal: l.canal, page: l.page_destination ?? null, visites: l.sessions, secondes: l.temps_engagement_s })) }),
    };
  },
  posts({ sources, mois }) {
    for (const [reseau, lignes] of grouper(du(sources["buffer-posts"], mois).filter((l) => l.clics != null), "reseau")) {
      const vu = plusGrand(lignes, "impressions"), clique = plusGrand(lignes, "clics");
      if (lignes.length < 2 || vu === clique) continue;
      const montrer = (l) => ({ date: l.date, angle: l.angle ?? null, affichages: l.impressions, reactions: l.reactions ?? null, clics: l.clics });
      return {
        constat: `Sur ${reseau}, le post le plus affiché n'est pas le plus cliqué.`,
        question: "Lequel des deux referais-tu, et pourquoi ?",
        1: () => ({ le_plus_affiche: montrer(vu), le_plus_clique: montrer(clique) }),
        2: () => ({ demandes_dans_les_3_jours: [vu, clique].map((p) => ({ post: p.date, demandes: (sources["demandes-crm"]?.lignes ?? []).filter((l) => l.date >= p.date && l.date <= jourSuivant(p.date, 3)).map((l) => ({ date: l.date, source: l.source_declaree ?? null })) })) }),
      };
    }
    return null;
  },
  fin({ sources, mois }) {
    const courts = Object.entries(sources).filter(([cle, s]) => SOURCES[cle].quotidien && moisDe(s.au) === mois && Number(s.au.slice(8)) < joursDuMois(mois));
    if (!courts.length) return null;
    return {
      constat: "Une source s'arrête avant la fin du mois.",
      question: "Laquelle, et comment comparer deux mois qui n'ont pas le même nombre de jours ?",
      1: () => ({ dernier_jour: Object.entries(sources).filter(([cle]) => SOURCES[cle].quotidien).map(([cle, s]) => ({ source: SOURCES[cle].nom, au: s.au })) }),
      2: () => ({ par_jour: chiffresDuMois(sources, mois).filter((c) => c.par_jour).map((c) => ({ nom: c.nom, ...c.par_jour })) }),
    };
  },
  petits({ sources, mois }) {
    const parts = repartition(sources["demandes-crm"], mois, "source_declaree", (l) => l.length)?.filter((x) => x.mois + x.avant > 0 && Math.max(x.mois, x.avant) < 5);
    if (!parts?.length) return null;
    return {
      constat: `${parts.length} source(s) de demandes en comptent moins de 5 par mois.`,
      question: "Peux-tu dire que l'une marche mieux que l'autre ?",
      1: () => ({ demandes: parts }),
      2: () => ({ essai: "Ajoute ou retire une seule demande à une ligne. Ta conclusion tient-elle encore ?" }),
    };
  },
};

const trouver = (contexte) => Object.entries(DETECTEURS).map(([cle, f]) => [cle, f(contexte)]).filter(([, e]) => e);

export function ecarts(args) {
  const contexte = preparer(args);
  return {
    mois: contexte.mois,
    ecarts: trouver(contexte).map(([ecart, { constat, question }]) => ({ ecart, constat, question })),
    regle: "Pose la question. Ne donne pas la réponse : creuser niveau=1, puis niveau=2, puis seulement l'explication.",
  };
}

export function creuser(args) {
  const contexte = preparer(args);
  const { ecart, niveau = "1" } = contexte.o;
  const connus = trouver(contexte);
  const trouve = connus.find(([cle]) => cle === ecart)?.[1] ?? refuser(`ecart=${ecart ?? ""} : choisis ${connus.map(([c]) => c).join(", ") || "rien, aucun écart ce mois-ci"}.`);
  if (!["1", "2"].includes(niveau)) refuser("niveau=1 ou niveau=2.");
  return { ecart, niveau: Number(niveau), constat: trouve.constat, question: trouve.question, ...trouve[niveau]() };
}

export function recherches(args) {
  const { sources, mois } = preparer(args);
  const sc = sources.recherches ?? sources["search-console"];
  if (!sc || ["requete", "position"].some((c) => !sc.colonnes.includes(c))) refuser("Il faut les colonnes requete et position, dans search-console.csv ou dans recherches.csv.");
  const lignes = liste(grouper(du(sc, mois), "requete"), (requete, l) => {
    const affichages = somme(l, "impressions"), clics = somme(l, "clics");
    // Position moyenne pondérée : un jour à cent affichages compte plus qu'un jour à deux.
    // La première place vaut 1. Un zéro dans l'export veut dire « non disponible » : la ligne ne compte pas.
    const classees = l.filter((x) => x.position >= 1 && x.impressions > 0), poids = somme(classees, "impressions");
    return { requete, page: l[0].page ?? null, affichages, clics, pour_cent_clics: affichages ? arrondi((clics / affichages) * 100) : null, position: poids ? arrondi(classees.reduce((t, x) => t + x.position * x.impressions, 0) / poids) : null };
  }).sort((a, b) => b.affichages - a.affichages);
  return {
    mois, fichier: sc.fichier,
    au_bord_de_la_premiere_page: lignes.filter((l) => l.position > 10 && l.position <= 20).slice(0, 5),
    bien_placees_peu_cliquees: lignes.filter((l) => l.position != null && l.position <= 5 && l.affichages >= 100 && l.pour_cent_clics < 2).slice(0, 5),
    les_plus_affichees: lignes.slice(0, 10),
    limite: "Google cache certaines recherches pour protéger les visiteurs : la somme des lignes peut être plus petite que le total affiché dans Search Console.",
  };
}

// Vrai projet : ranger un export dans le format lu par ce script.
function dateIso(brut, mois, ou) {
  if (brut === undefined) return `${mois}-01`;
  const t = brut.trim();
  const iso = /^(\d{4})-?(\d{2})-?(\d{2})(?:[T ].*)?$/.exec(t), fr = /^(\d{1,2})[/.](\d{1,2})[/.](\d{4})/.exec(t);
  const date = iso ? iso.slice(1, 4).join("-") : fr ? `${fr[3]}-${fr[2].padStart(2, "0")}-${fr[1].padStart(2, "0")}` : t;
  return dateValide(date) ? date : refuser(`${ou}« ${brut} » n'est pas une date reconnue (AAAA-MM-JJ, AAAAMMJJ ou JJ/MM/AAAA).`);
}

export function convertir(args) {
  if (lireMode(process.cwd()).mode === "entrainement") refuser("En entraînement, les fichiers sont déjà prêts dans donnees/analytics. Cette commande sert au vrai projet.");
  const [cle, fichier, ...reste] = args;
  const source = SOURCES[cle] ?? refuser(`Source inconnue « ${cle ?? ""} ». Sources : ${Object.keys(SOURCES).join(", ")}.`);
  const { mois, ...champs } = options(reste);
  const connus = [...source.requis, ...source.autres];
  const inconnus = Object.keys(champs).filter((c) => !connus.includes(c));
  if (inconnus.length) refuser(`Champ inconnu ${inconnus.join(", ")}. Champs de ${cle} : ${connus.join(", ")}.`);
  if (!champs.date && !/^\d{4}-(0[1-9]|1[0-2])$/.test(mois ?? "")) refuser('Donne date="Nom de la colonne", ou mois=AAAA-MM si l\'export n\'a pas de date.');
  const manque = source.requis.filter((c) => c !== "date" && !champs[c]);
  if (manque.length) refuser(`Dis quelle colonne donne : ${manque.join(", ")}. Une valeur fixe s'écrit ${manque[0]}="=valeur".`);
  // « =LinkedIn » : la même valeur pour toutes les lignes.
  const { lignes } = lireCsv(fichier ?? refuser("Donne le fichier exporté."), Object.values(champs).filter((v) => !v.startsWith("=")));
  const colonnes = ["date", ...connus.filter((c) => c !== "date" && champs[c])];
  let sortie = lignes.map((l) => {
    const ou = `${basename(fichier)}, ligne ${l._ligne} : `;
    const valeur = (c) => (champs[c].startsWith("=") ? champs[c].slice(1) : l[champs[c]]);
    return Object.fromEntries(colonnes.map((c) => [c, c === "date" ? dateIso(champs.date && valeur("date"), mois, ou) : source.entiers.includes(c) ? entier(valeur(c), ou) ?? "" : DECIMAUX.includes(c) ? nombre(valeur(c), ou) ?? "" : valeur(c)]));
  });
  const chemin = join("analytics", "donnees", `${cle}.csv`);
  if (existsSync(chemin)) {
    const ancien = chargerSource(cle, chemin), nouveaux = new Set(sortie.map((l) => moisDe(l.date)));
    const communs = [...new Set(ancien.lignes.map((l) => moisDe(l.date)))].filter((m) => nouveaux.has(m));
    if (communs.length && !args.includes("--remplacer")) refuser(`${chemin} contient déjà ${communs.join(", ")}. Ajoute --remplacer pour prendre le nouvel export à la place de ces mois.`);
    if (ancien.colonnes.join() !== colonnes.join()) refuser(`${chemin} a d'autres colonnes (${ancien.colonnes.join(", ")}). Donne les mêmes champs.`);
    sortie = [...ancien.lignes.filter((l) => !nouveaux.has(moisDe(l.date))), ...sortie];
  }
  sortie.sort((a, b) => a.date.localeCompare(b.date));
  const ecrire = (v) => (/[",\n]/.test(String(v ?? "")) ? `"${String(v).replaceAll('"', '""')}"` : String(v ?? ""));
  mkdirSync(dirname(chemin), { recursive: true });
  writeFileSync(chemin, `${[colonnes, ...sortie.map((l) => colonnes.map((c) => l[c]))].map((l) => l.map(ecrire).join(",")).join("\n")}\n`, "utf8");
  return { ecrit: chemin.replaceAll("\\", "/"), lignes: sortie.length, mois: [...new Set(sortie.map((l) => moisDe(l.date)))] };
}

export function verifier([fichier, ...reste]) {
  if (!fichier || !existsSync(fichier)) refuser(`Bilan introuvable : ${fichier ?? "donne son chemin"}.`);
  const texte = readFileSync(fichier, "utf8");
  const { sources, mois } = preparer(reste);
  const manque = [];
  const partie = (titre) => new RegExp(`^## ${titre}[^\\n]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "mi").exec(texte)?.[1].trim() ?? "";
  const lignes = partie("Trois chiffres prouvés").split("\n").filter((l) => /^\|/.test(l.trim())).slice(2).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
  if (lignes.length !== 3) manque.push(`la partie « Trois chiffres prouvés » compte ${lignes.length} ligne(s) de tableau, 3 attendues`);
  for (const titre of ["Ma décision", "Ce que je refuse de conclure"]) if (!partie(titre)) manque.push(`partie « ${titre} » vide ou absente`);
  const fichiers = Object.values(sources).map((s) => s.fichier);
  const chiffres = chiffresDuMois(sources, mois);
  const connus = new Set([
    ...chiffres.map((c) => c.mois),
    ...["canal", "source"].flatMap((c) => repartition(sources.ga4, mois, c, (l) => somme(l, "sessions")) ?? []).map((x) => x.mois),
    ...liste(grouper(du(sources.ga4, mois), (l) => l.source.toLowerCase()), (_, l) => somme(l, "sessions")),
    ...(repartition(sources["demandes-crm"], mois, "source_declaree", (l) => l.length) ?? []).map((x) => x.mois),
  ]);
  const demandes = chiffres.find((c) => c.cle === "demandes")?.mois;
  const lireNombre = (cellule) => { const n = /\d[\d\s\u00A0\u202F]*/.exec(cellule ?? "")?.[0]; return n ? Number(n.replace(/\D/g, "")) : null; };
  const aRevoir = [];
  for (const [nom, valeur, ...suite] of lignes) {
    const n = lireNombre(valeur);
    if (!suite.some((c) => fichiers.some((f) => c.includes(f)))) manque.push(`« ${nom} » ne cite aucun fichier lu (${fichiers.join(", ")})`);
    if (/^(vraies )?demandes/i.test(nom.replace(/\*/g, "")) && !/analytics|ga4/i.test(nom) && demandes != null && n !== demandes) manque.push(`« ${nom} » : ${valeur}. Ton suivi des demandes en compte ${demandes}`);
    else if (!connus.has(n) && !/non disponible/i.test(valeur ?? "")) aRevoir.push(`« ${nom} » : ${valeur} ne se retrouve pas tel quel dans les totaux de ${mois}`);
  }
  if (/[\u2013\u2014]/.test(texte)) manque.push("tiret long : remplace-le par une virgule, deux-points ou un point");
  if (/<(?!https?:)[^>\n]{3,}>/.test(texte)) manque.push("une consigne entre chevrons est restée dans le bilan");
  if (lireMode(process.cwd()).mode === "entrainement" && !/^# .*fictif/im.test(texte)) manque.push("le mot « fictif » dans le titre");
  return { fichier: basename(fichier), mois, complet: manque.length === 0, manque, a_revoir: aRevoir };
}

if (basename(process.argv[1] ?? "") === "bilan.mjs") lancer({ controler, mois: bilanDuMois, ecarts, creuser, recherches, convertir, verifier });
