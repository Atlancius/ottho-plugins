# Les fichiers du blog

Trois formats. `BLOG` les contrôle et dit quoi corriger.

## `blog/cocon.json` : les sujets et leur état

```json
{
  "site": "https://mon-site.fr",
  "mere": {
    "slug": "entretenir-son-velo",
    "title": "Entretenir son vélo : le guide simple",
    "keyword_principal": "entretien vélo",
    "keywords_secondaires": ["réparer son vélo"]
  },
  "filles": [
    {
      "slug": "freins",
      "pilier_slug": "freins",
      "title": "Les freins",
      "description": "Régler, changer et nettoyer ses freins.",
      "keyword": "freins vélo",
      "persona": "Cycliste du quotidien",
      "cta_principal": "Prendre rendez-vous",
      "status": "planned",
      "petites_filles": [
        {
          "slug": "changer-patins-de-frein",
          "title": "Comment changer des patins de frein ?",
          "keyword": "changer patins frein vélo",
          "intent": "informational",
          "status": "planned"
        }
      ]
    }
  ]
}
```

- **mere** : le grand sujet. **filles** : trois à sept rubriques. **petites_filles** : trois à cinq articles par rubrique.
- `slug` : le nom du fichier et la fin de l'adresse. Minuscules, sans accent, mots séparés par un trait d'union.
- `keyword` : ce que la personne tape dans Google. Une requête ne sert qu'une fois dans tout le fichier.
- `intent` : `informational` (elle veut comprendre), `transactional` (elle veut acheter), `navigational` (elle cherche un site précis).
- `status` : `planned` (à écrire), `draft` (écrit, à relire ou en brouillon), `published` (page du site écrite, ou article en ligne dans Ghost).
- `adresse`, facultatif : l'adresse publique d'un article publié dans Ghost.

## `blog/faits.json` : ce que l'article a le droit d'affirmer

```json
{
  "site": "Mon site",
  "verifie_le": "2027-01-04",
  "faits": [
    {
      "id": "atelier-ouverture",
      "fait": "L'atelier a ouvert en 2019 avec deux personnes.",
      "statut": "interne",
      "source": "la gérante, le 4 janvier 2027"
    },
    {
      "id": "sans-alcool",
      "fait": "En France, une boisson sans alcool titre moins de 1,2 degré.",
      "statut": "réel avec source",
      "source": "https://entreprendre.service-public.gouv.fr/vosdroits/F22379",
      "source_nom": "Service Public Entreprendre, « Licences de débits de boissons »",
      "date": "2026-12-27"
    }
  ],
  "a_ne_pas_ecrire": ["Un délai garanti."]
}
```

- Un fait, une phrase complète. Les nombres se lisent dans `fait`, avec leur unité : « 33 cl » n'autorise pas « 33 % ».
- `statut` :
  - `réel avec source` : lu sur une page publique. `source` est l'adresse complète de la page. L'article doit mettre ce lien.
  - `interne` : vient de l'élève ou d'un document de la maison. `source` dit qui, ou quel fichier.
  - `fictif` : inventé pour l'exercice. Refusé dans un vrai projet.
- `date`, facultatif : le jour où tu as ouvert la source. Absente, c'est `verifie_le` qui compte. Au-delà d'un an, le contrôle demande de la rouvrir.
- `note`, facultatif : pourquoi ce choix quand deux documents se contredisent. Les nombres d'une note **ne sont pas** autorisés dans l'article.
- `a_ne_pas_ecrire` : rappels pour la relecture. Le contrôle les affiche, il ne sait pas les juger.

**Une quantité de recette, une durée, une mesure sont des faits.** Quelqu'un les a choisies ou mesurées : dis qui. Exemple : « La recette demande 8 framboises et 10 ml de citron, en 5 minutes. », statut `interne`, source « recette goûtée le 4 janvier ».

## `blog/articles/<slug>.md` : l'article

```markdown
---
titre: Comment changer des patins de frein ?
titre_seo: Changer ses patins de frein
slug: changer-patins-de-frein
description: Une phrase ou deux, 160 caractères au plus.
requete: changer patins frein vélo
rubrique: Freins
date: 2027-01-04
image: images/patins.webp
image_alt: Une main qui desserre un patin de frein
image_legende: Une clé suffit.
---

# Comment changer des patins de frein ?

Premier paragraphe : la réponse, en 50 à 60 mots.

## Première question

Texte, avec [un lien vers une page du site](../../site/contact.html), [un autre article](regler-ses-freins.md) et [une source](https://...).
```

- Obligatoires : `titre`, `slug`, `description`, `requete`, `rubrique`, `date`. Avec une image, `image_alt` aussi.
- Facultatifs : `titre_seo`, `image`, `image_legende`, `auteur`, `mis_a_jour`.
- Une page du site se lie par son chemin depuis `blog/articles/`. Un autre article se lie par son fichier `.md`, une fois sa page écrite.
- Titres `##` et `###`, listes, gras, italique, citations, tableaux, images. Pas de HTML.
