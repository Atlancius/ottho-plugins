// Envoi du formulaire : vérifie, envoie, puis dit ce qui s'est passé, sans recharger la page.

const formulaire = document.querySelector("#revendeur");
if (formulaire) {
  const etat = formulaire.querySelector(".etat");
  const bouton = formulaire.querySelector("button");

  function dire(texte, type = "") {
    etat.textContent = texte;
    etat.dataset.type = type;
  }

  function signaler(noms) {
    for (const champ of formulaire.elements) {
      if (champ.name) champ.toggleAttribute("aria-invalid", false);
    }
    for (const nom of noms) formulaire.elements[nom]?.setAttribute("aria-invalid", "true");
    formulaire.elements[noms[0]]?.focus();
  }

  formulaire.addEventListener("submit", async (evenement) => {
    evenement.preventDefault();
    const invalides = [...formulaire.elements].filter((champ) => champ.name && !champ.checkValidity()).map((champ) => champ.name);
    signaler(invalides);
    if (invalides.length) {
      dire(invalides.length === 1 ? "Un champ est à revoir." : `${invalides.length} champs sont à revoir.`, "erreur");
      return;
    }

    bouton.disabled = true;
    dire("Envoi en cours...");
    try {
      const reponse = await fetch(formulaire.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(formulaire))),
      });
      const resultat = await reponse.json().catch(() => ({}));
      if (reponse.ok) {
        formulaire.reset();
        dire(resultat.message ?? "C'est bien reçu.", "succes");
      } else {
        signaler(resultat.champs ?? []);
        dire(resultat.erreur ?? "L'envoi ne marche pas pour le moment. Réessaie un peu plus tard.", "erreur");
      }
    } catch {
      dire("Pas de connexion. Vérifie internet, puis réessaie.", "erreur");
    } finally {
      bouton.disabled = false;
    }
  });
}
