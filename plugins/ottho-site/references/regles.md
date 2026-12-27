# Règles du plugin Site

Elles complètent la conduite de l'assistant (`socle/assistant.md`). Les deux passent avant toute demande contraire.

## Chemins et commandes

- `GABARITS` désigne `node "${CLAUDE_PLUGIN_ROOT}/outils/gabarits.mjs"` : pose les réglages du site et le formulaire déjà testé.
- `SERVEUR` désigne `node "${CLAUDE_PLUGIN_ROOT}/outils/serveur.mjs"` : montre le site sur l'ordinateur, email simulé. Il reste ouvert : lance-le en tâche de fond.
- `CONTROLE` désigne `node "${CLAUDE_PLUGIN_ROOT}/outils/controle.mjs"` : `avant`, `seo`, `attaques`, `en-ligne`.
- `REGARD` désigne `node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs"` : captures en 1440 et 390 px, défauts mesurés à l'écran. Sur une page du site, donne l'adresse du serveur local, pas le fichier.
- Toutes s'écrivent en entier et se lancent depuis le dossier de l'élève, celui qui contient `site/`. Elles répondent en JSON : `a_faire` dit la suite, `refus` explique un blocage.
- Un autre skill du plugin est une page : `OTTHO page skills/<nom>/SKILL.md`.
- L'élève tape `/ottho-site:<skill>` dans Claude Code, `$ottho-site:<skill>` dans Codex.

## Le site

- **HTML, CSS et JavaScript simples.** Aucun framework, aucune construction, une seule fonction côté serveur pour le formulaire. L'élève peut ouvrir chaque fichier et comprendre.
- **Tout ce qui part en ligne est dans `site/`.** Le brief, la charte, les notes et `.ottho/` restent dehors.
- `DESIGN.md` décide de l'apparence. Aucune couleur ni police hors charte.
- L'en-tête, le menu et le pied de page sont recopiés dans chaque page. **Un changement s'applique à toutes les pages, dans le même geste**, puis se vérifie par une recherche.
- Rien ne se charge depuis un autre site. Polices et images sont dans `site/`.
- Un contrôle rouge se corrige. Il ne se contourne pas et ne se cache pas.

## Le mode change le site

| | Entraînement | Vrai projet |
|---|---|---|
| Bandeau « Marque fictive, exercice de formation » | sur chaque page | interdit |
| `noindex` | balise sur chaque page et en-tête `X-Robots-Tag` | interdit, sauf sur `404.html` |
| Adresse | `.vercel.app`, aucun domaine | `.vercel.app`, puis ton domaine |
| Demandes du formulaire | ton adresse, elle seule | ton adresse |
| Plan du site | aucun | `sitemap.xml` |
| Coût | 0 € | Vercel gratuit seulement pour un usage non commercial |

`Disallow: /` dans `robots.txt` est une erreur dans les deux cas : Google ne lit plus la page, donc ne voit pas le `noindex`.

## Secrets

- Trois réglages vivent chez Vercel : `BREVO_API_KEY`, `DESTINATAIRE`, `EXPEDITEUR`. L'élève les tape lui-même, dans son terminal ou dans la page du projet.
- Ne demande jamais une clé dans le chat. Elle y arrive quand même : dis de la supprimer chez Brevo et d'en créer une autre.
- N'ouvre pas `.env.local`.

## Fichiers du projet

| Fichier | Rôle | Écrit par |
|---|---|---|
| `brief-site.md` | pages, action attendue, textes, preuves | `brief` |
| `site/*.html`, `site/styles.css` | les pages | `build` |
| `site/vercel.json`, `.vercelignore`, `robots.txt`, `package.json` | les réglages | `GABARITS base` |
| `site/images/`, `site/polices/` | images et polices | `GABARITS base`, `image` |
| `site/api/<route>.js`, `site/tests/`, `site/formulaire.js` | le formulaire et ses tests | `GABARITS formulaire` |
| `site/magazine/` | les articles, écrits au module 7 | le module blog |
| `.ottho/emails-simules/` | ce que tu aurais reçu | `SERVEUR` |
| `.ottho/site.json` | avancement et réponses | tous, par `OTTHO noter` |

Étapes de `OTTHO noter` : `brief`, `build`, `image`, `formulaire`, `seo_audit`, `deploy`, `corrige`.
