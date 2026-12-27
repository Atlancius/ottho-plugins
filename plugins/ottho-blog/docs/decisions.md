# Décisions du plugin Blog

27 décembre 2026. Pour qui modifie le plugin. Tests : `node plugins/ottho-blog/tests/blog.test.mjs`.

## Le contrôle

- **Un nombre sans fait est refusé, sans exception.** Quantités de recette comprises : une exemption par unité ou par liste aurait laissé passer « 355 ml ». Le nombre doit avoir la même valeur et la même unité que dans le fait. Sans unité, il faut aussi un mot en commun parmi les trois qui suivent.
- **Les petits comptes en lettres (« trois recettes ») ne sont pas refusés**, ils partent dans `a_relire`. Avec une unité ou une monnaie, ils comptent comme des chiffres.
- **Trois statuts** : `fictif`, `réel avec source`, `interne`. Le troisième manquait au premier corrigé : un vrai projet a des faits qui ne sont sur aucune page publique.
- **Un lien externe doit être la source d'un fait.** C'est plus strict que « le lien répond » : une page inventée peut exister.
- **404, 410 et domaine introuvable : lien mort. Autre code : avis.** Des sites officiels refusent les robots.
- **Un prix est refusé partout en entraînement**, `faits.json` compris.
- **Une statistique en lettres (« un client sur deux ») est refusée** si aucun fait ne la donne. « La moitié » et « la plupart » partent dans `a_relire`.
- **Le script ne juge pas le sens.** Une phrase fausse sans nombre passe. Les skills le disent et demandent une relecture.

## La page

- **Le Markdown est la source, la page HTML est refaite à chaque passage.** Une correction dans la page serait perdue.
- **La page reprend l'habillage de `site/index.html`** : en-tête, pied, styles, scripts. `article.css` est chargé avant la feuille du site, qui garde le dernier mot.
- **Aucun domaine inventé dans une page d'exercice** : ni `canonical`, ni `og:url`, sauf une adresse `.vercel.app`. Le contrôle du plugin Site bloque un domaine fictif avant la mise en ligne.
- **Sans site, page simple.** Le module 7 reste faisable sans le module 6.
- **L'accueil du magazine écrit à la main est complété, jamais écrasé.** Un lien vers l'article y est déjà : rien ne change.
- **Le titre `#` de l'article n'est pas repris** : la page en a un seul, tiré de l'en-tête.

## Ghost

- **Script à part.** `tester` et `brouillon` sont absents d'`allowed-tools` : chaque appel à un blog en ligne demande une autorisation. `apercu` est permis d'avance, il ne contacte pas Ghost.
- **Script maison plutôt qu'un serveur MCP** : `ghst`, l'outil de TryGhost, demande un jeton de compte et sait publier. Ici, une clé d'intégration suffit et le statut `draft` est écrit dans le code, pas dans un prompt.
- **Un article en ligne, programmé ou envoyé n'est jamais modifié.**
- **Pas de page d'administration sur le site** : l'éditeur de Ghost existe déjà, protégé.
- **Conversion `source=html`** : elle peut simplifier un tableau. Les images du texte sont refusées plutôt que perdues.

## La routine

- **Elle s'arrête au brouillon, et s'arrête si un brouillon attend.** Rejouée deux fois de suite, elle n'écrit qu'un article.
- **En entraînement, le prompt est écrit et essayé à la main**, aucune tâche n'est créée.

## Non repris du plugin d'origine

Appels à l'API payante, thème Ghost fabriqué par IA, page d'administration, nettoyage silencieux des liens, coupe automatique des titres, coûts gravés dans les textes.
