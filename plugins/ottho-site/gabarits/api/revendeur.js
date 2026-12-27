// Reçoit le formulaire de l'espace revendeur et envoie un seul email : à toi.
//
// Trois variables d'environnement, à régler dans Vercel, jamais dans un fichier publié :
//   BREVO_API_KEY : la clé de ton compte Brevo
//   DESTINATAIRE  : ton adresse, la seule qui reçoit un message
//   EXPEDITEUR    : l'adresse validée chez Brevo
//
// La vraie limite de débit se règle dans le pare-feu de Vercel (projet, Firewall, règle « Rate Limit »).
// Le compteur ci-dessous n'est qu'un filet : chaque copie du serveur a le sien, et il repart à zéro quand elle s'arrête.

const TYPES = ["café", "épicerie", "restaurant", "concept-store", "autre"];

// Chaque champ a une longueur maximale. Tout autre champ reçu est ignoré.
const CHAMPS = {
  nom: { max: 80, requis: true },
  etablissement: { max: 120, requis: true },
  type: { max: 20, requis: true },
  ville: { max: 80, requis: true },
  email: { max: 254, requis: true },
  message: { max: 1500, requis: false, lignes: true },
};

const TAILLE_MAX = 10_000;
const FENETRE_MS = 60_000;
const DEMANDES_PAR_FENETRE = 5;
const EMAIL = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[a-z]{2,}$/i;

const RECU = "C'est bien reçu. On te répond vite.";
const PANNE = "L'envoi ne marche pas pour le moment. Réessaie un peu plus tard.";

const passages = new Map();

function repondre(status, contenu, entetes = {}) {
  return Response.json(contenu, { status, headers: { "Cache-Control": "no-store", ...entetes } });
}

function echapper(texte) {
  return texte
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function tropDeDemandes(ip) {
  const maintenant = Date.now();
  if (passages.size > 1000) {
    for (const [cle, p] of passages) if (maintenant - p.debut > FENETRE_MS) passages.delete(cle);
  }
  const passage = passages.get(ip);
  if (!passage || maintenant - passage.debut > FENETRE_MS) {
    passages.set(ip, { debut: maintenant, total: 1 });
    return false;
  }
  passage.total += 1;
  return passage.total > DEMANDES_PAR_FENETRE;
}

function memeSite(request) {
  const origine = request.headers.get("origin");
  if (!origine) return true;
  const hote = request.headers.get("host") ?? new URL(request.url).host;
  return URL.canParse(origine) && new URL(origine).host === hote;
}

function verifier(recu) {
  const demande = {};
  const erreurs = [];
  for (const [nom, regle] of Object.entries(CHAMPS)) {
    const brut = recu[nom] ?? "";
    if (typeof brut !== "string") {
      erreurs.push(nom);
      continue;
    }
    // Les retours à la ligne ne servent que dans le message. Ailleurs, ils deviennent des espaces.
    const propre = (regle.lignes ? brut.replace(/[^\P{Cc}\n]/gu, "") : brut.replace(/\p{Cc}+/gu, " ")).trim();
    if ((regle.requis && !propre) || propre.length > regle.max) erreurs.push(nom);
    // Brevo exécute {{ }}, {% %} et {# #} dans un email. Une espace entre les deux signes, et ce n'est plus que du texte.
    demande[nom] = propre.replace(/\{(?=[{%#])|[}%#](?=\})/g, "$& ");
  }
  if (demande.type && !TYPES.includes(demande.type) && !erreurs.includes("type")) erreurs.push("type");
  if (demande.email && !EMAIL.test(demande.email) && !erreurs.includes("email")) erreurs.push("email");
  return { demande, erreurs };
}

function rediger(d) {
  const lignes = [
    ["Nom", d.nom],
    ["Établissement", d.etablissement],
    ["Type", d.type],
    ["Ville", d.ville],
    ["Email", d.email],
    ["Message", d.message || "(vide)"],
  ];
  return {
    subject: `[Exercice] Demande de revendeur : ${d.etablissement}`,
    htmlContent:
      "<p><strong>Marque fictive, exercice de formation.</strong></p>" +
      lignes.map(([nom, v]) => `<p><strong>${nom}</strong><br>${echapper(v).replaceAll("\n", "<br>")}</p>`).join(""),
    textContent: "Marque fictive, exercice de formation.\n\n" + lignes.map(([nom, v]) => `${nom} : ${v}`).join("\n"),
  };
}

async function envoyer(demande, { cle, destinataire, expediteur }) {
  const reponse = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": cle, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: "Natura Fizz (exercice)", email: expediteur },
      to: [{ email: destinataire }],
      replyTo: { email: demande.email, name: demande.nom },
      ...rediger(demande),
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (reponse.status === 201) return true;
  // Le journal garde le code de Brevo, jamais la clé ni ce que la personne a écrit.
  const detail = await reponse.json().catch(() => ({}));
  console.error("Brevo a refusé l'envoi", reponse.status, detail.code ?? "sans code");
  return false;
}

export default {
  async fetch(request) {
    if (request.method !== "POST") return repondre(405, { erreur: "Méthode refusée." }, { Allow: "POST" });
    if (!memeSite(request)) return repondre(403, { erreur: "Demande refusée." });

    const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "inconnue";
    if (tropDeDemandes(ip)) {
      return repondre(429, { erreur: "Trop de demandes. Attends une minute, puis réessaie." }, { "Retry-After": "60" });
    }

    if (!(request.headers.get("content-type") ?? "").includes("application/json")) {
      return repondre(415, { erreur: "Format refusé." });
    }
    const corps = await request.text();
    if (corps.length > TAILLE_MAX) return repondre(413, { erreur: "Message trop long." });

    let recu;
    try {
      recu = JSON.parse(corps);
    } catch {
      return repondre(400, { erreur: "Demande illisible." });
    }
    if (!recu || typeof recu !== "object" || Array.isArray(recu)) return repondre(400, { erreur: "Demande illisible." });

    // Champ piège : invisible pour une personne, rempli par les robots. On répond comme si tout allait bien.
    if (recu.site_web) return repondre(200, { message: RECU });

    const { demande, erreurs } = verifier(recu);
    if (erreurs.length) return repondre(400, { erreur: "Vérifie les champs signalés.", champs: erreurs });

    const cle = process.env.BREVO_API_KEY;
    const destinataire = process.env.DESTINATAIRE?.trim();
    const expediteur = process.env.EXPEDITEUR?.trim();
    if (!cle || !EMAIL.test(destinataire ?? "") || !EMAIL.test(expediteur ?? "")) {
      console.error("Réglage manquant ou invalide : BREVO_API_KEY, DESTINATAIRE ou EXPEDITEUR");
      return repondre(500, { erreur: PANNE });
    }

    try {
      if (await envoyer(demande, { cle, destinataire, expediteur })) return repondre(200, { message: RECU });
    } catch (erreur) {
      console.error("Brevo injoignable", erreur.name);
    }
    return repondre(502, { erreur: PANNE });
  },
};
