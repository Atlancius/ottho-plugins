# Écrire les pages

## Les pages

**Natura Fizz**, selon le brief : `index.html`, `parfums.html`, `parfums/<slug>.html`, `ou-nous-trouver.html`, `espace-revendeur.html`, `magazine/index.html`, `mentions.html`, `404.html`. La version courte garde une seule page de parfum.

**Vrai projet** : trois à cinq pages suffisent pour commencer. Une page existe parce qu'un visiteur la cherche, pas parce que les autres sites l'ont.

| Activité | Pages de départ |
|---|---|
| Service, conseil | accueil, une page par offre principale, à propos, contact |
| Commerce, lieu | accueil, ce qu'on y trouve, infos pratiques, contact |
| Produit | accueil, le produit, questions fréquentes, contact |
| Portfolio | accueil avec les travaux, une page par projet fort, contact |

Toujours : `mentions.html` et `404.html`. Les mentions légales d'un vrai site ont des informations obligatoires : prépare les rubriques, demande les réponses, marque `[à fournir]` ce qui manque et conseille une relecture par une personne du métier. N'invente ni SIRET, ni adresse, ni directeur de publication.

## Un texte qui parle du lecteur

- **La première phrase dit ce que le visiteur gagne**, pas depuis quand tu existes. « Tu », pas « nous ».
- Un ordre simple : ce que c'est, pourquoi ça compte pour lui, la preuve, ce qu'il fait ensuite. Pour un problème douloureux : le problème, ce qu'il coûte, ta réponse.
- **Une action principale par page.** Répétée deux fois si la page est longue, jamais cinq.
- Un bouton dit ce qui arrive après le clic : « Trouver une adresse », pas « Cliquez ici » ni « En savoir plus ».
- Une preuve se montre : une photo, un nom d'accord pour être cité, un chiffre vérifiable. Pas de preuve : pas de phrase.
- Relis à voix haute. Une phrase qui irait à n'importe quel concurrent se coupe.

## Le squelette commun

- `<!doctype html>`, `<html lang="fr">`, encodage, largeur d'écran, titre (60 signes), description (70 à 160 signes), icône, feuille de styles.
- Lien « Aller au contenu », bandeau en entraînement, `<header>`, `<nav aria-label>`, `<main id="contenu">`, `<footer>`.
- Un seul `h1`, puis les titres dans l'ordre. Le menu signale la page ouverte avec `aria-current="page"`.
- Chemins relatifs : `styles.css` à la racine, `../styles.css` dans un sous-dossier. **`404.html` fait exception** : tous ses chemins commencent par `/`, car elle s'affiche à n'importe quelle adresse.
- Images : `width`, `height`, `alt`, `loading="lazy"` sauf la première. Un produit, une étiquette ou un logo n'est jamais coupé. Une photo à fond clair sur un aplat : `mix-blend-mode: multiply`, sinon elle fait un cadre. Aucun filtre sur le produit lui-même : ses couleurs sont les vraies.
- Boutons et liens du menu : 44 px de haut. Contour visible au clavier. Mouvement coupé avec `prefers-reduced-motion`.

## L'aspect

`DESIGN.md` donne les couleurs, les polices et les formes. Mets-les en variables en haut de `styles.css`, puis n'écris que `var(--...)` ailleurs. Une page de `design/` existe (module 5) : reprends sa structure et ses styles, c'est ton point de départ.

Évite ce qui donne l'air fabriqué à la chaîne : trois cartes identiques avec une icône, un dégradé violet, des ombres partout, une petite ligne en capitales au-dessus de chaque titre, un emoji en guise d'image.
