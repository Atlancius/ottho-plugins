# Publier et mesurer avec Treg

Catalogue relevé le 27 décembre 2026. Il change : **relis la fiche du catalogue avant le premier appel de la session** et suis-la si elle diffère d'ici.

Un seul outil, `call`, lit et publie. Ce qui compte est `endpoint_id`.

## 1. Avant et après chaque publication

1. Un oui de l'élève pour **ce** post, avec le compte, le texte final et le prix affichés.
2. Une ligne « en cours » dans `.marketing/diffusion.md`, avec la clé.
3. L'appel, avec `idempotency_key` : `<date>-<réseau>-<sujet>`. La même clé rejoue la réponse au lieu de publier deux fois.
4. L'adresse ou l'identifiant du post dans le journal.

Réponse perdue ou délai dépassé : consulte les derniers appels et le profil public. Ne relance jamais avec une nouvelle clé.

`max_cost_usd` : toujours présent, au plafond de `treg.json`.

## 2. LinkedIn, profil personnel

`linkedin.linkedin.user.post.create`, gratuit. **Publication immédiate, aucun brouillon.**

```json
{
  "endpoint_id": "linkedin.linkedin.user.post.create",
  "headers": { "LinkedIn-Version": "202601", "X-Restli-Protocol-Version": "2.0.0" },
  "body": {
    "author": "urn:li:person:<identifiant>",
    "commentary": "<texte échappé>",
    "visibility": "PUBLIC",
    "distribution": { "feedDistribution": "MAIN_FEED", "targetEntities": [], "thirdPartyDistributionChannels": [] },
    "lifecycleState": "PUBLISHED"
  },
  "max_cost_usd": 0.01,
  "idempotency_key": "2027-01-12-linkedin-bulles"
}
```

- Dans `commentary`, une barre oblique inverse avant `( ) [ ] { } < > @ | ~`. Sans elle, le texte est coupé ou refusé.
- `LinkedIn-Version` est retirée au fil des trimestres : prends celle de la fiche.
- Succès : code 201, identifiant dans l'en-tête `x-restli-id`.
- Une image demande un appel d'envoi séparé, avant.

## 3. Page Facebook

`facebook.facebook.page.post.create`, gratuit. **Seul réseau où un post peut attendre.**

| Champ | Valeur |
|---|---|
| `query.page_id` | identifiant de la Page |
| `message`, `link` | le texte et l'adresse de l'article |
| `published` | `false` : le post n'apparaît pas |
| `scheduled_publish_time` | date Unix, de 10 minutes à 6 mois, avec `published: false` |

Préfère toujours `published: false`. Réponse 403 : la connexion n'a que le droit de lecture. Une photo passe par la fiche des photos de Page.

## 4. Instagram

Deux appels gratuits : `instagram.instagram.media.container.create` (préparer), puis `instagram.instagram.post.publish` (publier). Entre les deux, `instagram.instagram.media.container.status` dit si l'image est prête. L'élève ne voit aucun brouillon dans l'application : le oui se demande **avant** le second appel. L'image doit être à une adresse publique.

## 5. Autres

- **X** : `x.x.post.create`, payant, de 0,015 $ à 0,20 $ par post.
- **Threads** et brouillons sur tous les réseaux : par Postiz, avec un compte Postiz.

## 6. Mesurer

| Réseau | Fiche | Ce qu'on obtient |
|---|---|---|
| Instagram, un post | `instagram.instagram.media.insights` | portée, enregistrements, j'aime, commentaires, partages. Gratuit, compte relié |
| Instagram, le compte | `instagram.instagram.account.insights` | portée, comptes touchés, interactions. Gratuit, compte relié |
| Page Facebook | `facebook.facebook.page.insights` | abonnés gagnés, interactions. Gratuit, compte relié |
| LinkedIn | lecture publique | réactions et commentaires, **pas les vues**. De 0,00188 à 0,008 $ par post |

Un chiffre absent s'écrit « non disponible ».
