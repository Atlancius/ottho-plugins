# Ottho Plugins

Les plugins à questions de la formation Claude Mastery d'Ottho Academy. Tu lances une commande, l'assistant te pose une question à la fois, et le travail avance dans ton dossier.

## Installer (Claude Code)

```text
/plugin marketplace add Atlancius/ottho-plugins
/plugin install ottho-marketing@ottho-plugins
```

Relance Claude Code, puis tape `/ottho-marketing:start`. Les cinq autres plugins s'installent pareil : remplace `ottho-marketing` par le nom du plugin.

- **Il faut Node.js 20 ou plus.** Vérifie avec `node --version`. Sans lui, le garde-fou ne marche pas.
- La première demande d'autorisation concerne l'outil qui note ton avancement (`ottho.mjs`) : choisis « Oui, ne plus demander ».
- **Tu avais déjà `ottho-marketing` depuis son ancienne adresse ?** Retire-le d'abord : `/plugin uninstall ottho-marketing@ottho-marketing`, puis `/plugin marketplace remove ottho-marketing`. Avec deux plugins du même nom, le garde-fou de l'un des deux n'est pas chargé.
- Mettre à jour : `/plugin marketplace update ottho-plugins`, puis `claude plugin update ottho-marketing@ottho-plugins` dans le terminal.

## Installer (Codex)

```bash
codex plugin marketplace add Atlancius/ottho-plugins
codex plugin add ottho-marketing@ottho-plugins
```

Tape `$ottho-marketing:start`. Puis ouvre `/hooks` et approuve le garde-fou d'Ottho : **tant que tu ne l'as pas fait, il ne tourne pas**.

Tu avais l'ancien plugin dans Codex ? Retire-le d'abord : `codex plugin remove ottho-marketing@ottho-marketing`, puis `codex plugin marketplace remove ottho-marketing`.

## Les plugins

| Plugin | Module | Commandes |
|---|---|---|
| `ottho-design` | 5 | `start`, `charte`, `wireframe`, `maquette`, `page`, `critique` |
| `ottho-site` | 6 | `start`, `brief`, `build`, `image`, `formulaire`, `seo-audit`, `deploy`, `corrige` |
| `ottho-blog` | 7 | `start`, `cocon`, `article`, `serie`, `seo-audit`, `ghost`, `routine`, `corrige` |
| `ottho-automatisation` | 8 | `start` |
| `ottho-marketing` | 9 | `start`, `positionnement`, `panel`, `panel-audit`, `voix`, `calendrier`, `diffuser`, `buffer`, `treg`, `email`, `blog`, `programmer`, `routine`, `bilan` |
| `ottho-analytics` | 10 | `start` |

Chaque commande s'écrit `/<plugin>:<commande>` dans Claude Code et `$<plugin>:<commande>` dans Codex. Commence toujours par `start`.

## Le mode entraînement

Première question de chaque plugin : tu t'entraînes sur **Natura Fizz**, une marque de sodas inventée, ou tu travailles sur ton vrai projet ? Sans réponse, c'est l'entraînement.

En entraînement :

- tout s'écrit dans des fichiers de ton dossier ;
- l'assistant te montre l'appel exact qu'il aurait envoyé à Buffer, Treg ou Brevo ;
- un garde-fou refuse la publication, l'envoi à quelqu'un, la planification et la dépense.

Le mode appartient au dossier et n'y change plus. Pour ton vrai projet : un nouveau dossier vide, une nouvelle session, et un seul fichier emporté, ton carnet `reemploi.md`.

### Ce que le garde-fou ne voit pas

C'est un filet, pas un coffre-fort. Il lit les appels d'outils et les commandes de l'agent. Il ne voit pas :

- ce que tu cliques toi-même dans ton navigateur, ou ce qu'un agent clique à ta place dans une page ;
- ce que fait un script lancé par son nom (`node publier.mjs`) ;
- les commandes que tu tapes toi-même avec `!` ;
- la mise en ligne d'un site sur Vercel, permise parce que le module Site en a besoin ;
- quoi que ce soit si Node.js est absent, ou si Codex n'a pas ton accord dans `/hooks`.

## Contribuer

[CONTRIBUER.md](CONTRIBUER.md) explique comment ajouter un plugin sur le socle commun. Les décisions sont dans [docs/adr](docs/adr/README.md).

Licence [MIT](LICENSE). Le lien Treg donné par le plugin Marketing est un lien partenaire, signalé comme tel.
