// Lire un article en Markdown et l'écrire en HTML. Sans dépendance.
// Syntaxe admise : titres ## et ###, paragraphes, listes, gras, italique, code, liens, images, citations, tableaux.

export const echapper = (t) => String(t).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
export const ancre = (t) => t.replace(/^\d+[.)]\s+/, "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "partie";

/** Typographie française : apostrophe courbe, espaces insécables devant : ; ! ? et dans les guillemets. */
const typo = (t) => t.replace(/(\p{L})'(?=\p{L}|«)/gu, "$1\u2019").replace(/ ([:;!?»])/g, "\u00A0$1").replace(/« /g, "«\u00A0");

/** Sépare l'en-tête (entre deux lignes ---) et le corps. Une valeur par ligne, avec ou sans guillemets. */
export function lireArticle(source) {
  const texte = source.replace(/^\uFEFF/, "").replaceAll("\r\n", "\n");
  const m = texte.match(/^---\n([\s\S]*?)\n---\n/);
  const entete = {};
  for (const ligne of (m?.[1] ?? "").split("\n")) {
    const paire = ligne.match(/^([a-z_]+)\s*:\s*(.*)$/);
    if (paire) entete[paire[1]] = paire[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return { entete, corps: texte.slice(m?.[0].length ?? 0), decalage: (m?.[0].split("\n").length ?? 1) - 1 };
}

const LIEN = /(!?)\[([^\]]*)\]\(\s*<?([^\s)>]*)>?(?:\s+"[^"]*")?\s*\)/g;

/** Liens et images du corps, avec leur ligne dans le fichier. Le code n'est pas lu. */
export function liensDe({ corps, decalage }) {
  const liens = [];
  let code = false;
  corps.split("\n").forEach((ligne, i) => {
    if (/^```/.test(ligne)) code = !code;
    if (code) return;
    for (const m of ligne.replace(/`[^`]*`/g, "").matchAll(LIEN)) liens.push({ image: m[1] === "!", libelle: m[2], cible: m[3], ligne: decalage + i + 1 });
    for (const m of ligne.replace(LIEN, "").matchAll(/https?:\/\/[^\s)>\]]+/g)) liens.push({ image: false, nu: true, libelle: "", cible: m[0].replace(/[.,;:]+$/, ""), ligne: decalage + i + 1 });
  });
  return liens;
}

/** Texte tel que le lecteur le voit, ligne par ligne : sans balisage, sans adresse, sans numéro de liste ni de titre. */
export function lignesVisibles({ corps, decalage }) {
  return corps.split("\n").map((ligne, i) => ({
    ligne: decalage + i + 1,
    texte: ligne.replace(/^\s*(?:#{1,6}\s+(?:\d+[.)]\s+)?|>\s?|[-*+]\s+|\d+[.)]\s+)/, "").replace(LIEN, "$2").replace(/https?:\/\/\S+/g, "").replace(/[*_`|]/g, " ").trim(),
  })).filter((l) => l.texte && !/^[-: ]+$/.test(l.texte));
}

export const texteSimple = (t) => t.replace(LIEN, "$2").replace(/[*_`]/g, "").trim();

/** Convertit le corps en HTML. `lien(cible)` traduit une adresse, `image(cible, alt)` rend la balise. */
export function enHtml(corps, { lien = (c) => c, image = (c, alt) => `<img src="${echapper(c)}" alt="${echapper(alt)}" loading="lazy">` } = {}) {
  const enLigne = (brut) => {
    const gardes = [];
    const garder = (html) => `\u0000${gardes.push(html) - 1}\u0000`;
    let t = brut.replace(/`([^`]+)`/g, (_, c) => garder(`<code>${echapper(c)}</code>`));
    t = t.replace(LIEN, (_, img, libelle, cible) => (img ? garder(image(cible, libelle)) : `${garder(`<a href="${echapper(lien(cible))}">`)}${libelle}${garder("</a>")}`));
    t = echapper(typo(t)).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^\p{L}\p{N}])[*_]([^*_\s](?:[^*_]*[^*_\s])?)[*_](?![\p{L}\p{N}])/gu, "$1<em>$2</em>");
    return t.replace(/\u0000(\d+)\u0000/g, (_, n) => gardes[n]);
  };
  const lignes = corps.replaceAll("\r\n", "\n").split("\n");
  const html = [], titres = [], vus = new Map();
  let i = 0;
  const debutDeBloc = /^(?:#{1,6}\s|```|>|\s*[-*+]\s|\s*\d+[.)]\s|\||---+\s*$)/;
  while (i < lignes.length) {
    const ligne = lignes[i];
    if (!ligne.trim()) { i++; continue; }
    const titre = ligne.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (titre) {
      i++;
      if (titre[1].length === 1) continue; // le titre de la page vient de l'en-tête
      const niveau = Math.min(titre[1].length, 4), texte = texteSimple(titre[2]);
      const base = ancre(texte), n = (vus.get(base) ?? 0) + 1;
      vus.set(base, n);
      const id = n > 1 ? `${base}-${n}` : base;
      titres.push({ niveau, texte: typo(texte), id });
      html.push(`<h${niveau} id="${id}">${enLigne(titre[2])}</h${niveau}>`);
    } else if (/^```/.test(ligne)) {
      const bloc = [];
      for (i++; i < lignes.length && !/^```/.test(lignes[i]); i++) bloc.push(lignes[i]);
      i++;
      html.push(`<pre><code>${echapper(bloc.join("\n")).replaceAll("\n", "&#10;")}</code></pre>`); // un retour à la ligne codé résiste à l'indentation
    } else if (/^---+\s*$/.test(ligne)) { html.push("<hr>"); i++; }
    else if (/^>/.test(ligne)) {
      const bloc = [];
      for (; i < lignes.length && /^>/.test(lignes[i]); i++) bloc.push(lignes[i].replace(/^>\s?/, ""));
      html.push(`<blockquote>${bloc.join("\n").split(/\n\s*\n/).map((p) => `<p>${enLigne(p.replaceAll("\n", " "))}</p>`).join("")}</blockquote>`);
    } else if (/^\|/.test(ligne) && /^\|?[\s:|-]+\|?\s*$/.test(lignes[i + 1] ?? "")) {
      const cellules = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const tete = cellules(ligne), corpsTable = [];
      for (i += 2; i < lignes.length && /^\|/.test(lignes[i]); i++) corpsTable.push(cellules(lignes[i]));
      html.push(`<div class="tableau" tabindex="0" role="region" aria-label="Tableau"><table><thead><tr>${tete.map((c) => `<th scope="col">${enLigne(c)}</th>`).join("")}</tr></thead><tbody>${corpsTable.map((l) => `<tr>${l.map((c, k) => (k ? `<td>${enLigne(c)}</td>` : `<th scope="row">${enLigne(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`);
    } else if (/^\s*(?:[-*+]|\d+[.)])\s+/.test(ligne)) {
      const ordonnee = /^\s*\d/.test(ligne);
      const puce = ordonnee ? /^\s*\d+[.)]\s+/ : /^\s*[-*+]\s+/;
      const items = [];
      for (; i < lignes.length && lignes[i].trim(); i++) {
        if (puce.test(lignes[i])) items.push(lignes[i].replace(puce, ""));
        else if (/^\s+\S/.test(lignes[i]) && !debutDeBloc.test(lignes[i])) items[items.length - 1] += ` ${lignes[i].trim()}`;
        else break;
      }
      const balise = ordonnee ? "ol" : "ul";
      html.push(`<${balise}>\n${items.map((t) => `  <li>${enLigne(t)}</li>`).join("\n")}\n</${balise}>`);
    } else {
      const bloc = [ligne.trim()];
      for (i++; i < lignes.length && lignes[i].trim() && !debutDeBloc.test(lignes[i]); i++) bloc.push(lignes[i].trim());
      html.push(`<p>${enLigne(bloc.join(" "))}</p>`);
    }
  }
  return { html, titres };
}

/** Premier paragraphe : c'est lui qu'un moteur ou une IA peut citer seul. */
export function premierParagraphe(corps) {
  return texteSimple(corps.replaceAll("\r\n", "\n").split(/\n\s*\n/).map((b) => b.trim()).find((b) => b && !/^(?:#|>|[-*+]\s|\d+[.)]\s|\||```|!\[|---)/.test(b))?.replaceAll("\n", " ") ?? "");
}
