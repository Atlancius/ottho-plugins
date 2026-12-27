# Ajouter un plugin

Un plugin par module. Tous partagent le même socle : l'assistant à questions, le profil du dossier, le garde-fou. Tu n'écris que ce qui est propre à ton module.

Un seul contrôle à retenir : `node tests/check.mjs`. Il lance aussi les tests de chaque plugin, tout fichier `plugins/<nom>/tests/*.mjs`.

## Pas à pas

1. **Copie le modèle** : `cp -r plugins/_modele plugins/ottho-<nom>`.
2. **Remplace `ottho-modele`** par `ottho-<nom>` dans les deux `plugin.json`, `parcours.json` et `skills/start/SKILL.md`. Remplis chaque `[À REMPLACER]`.
3. **Décris le parcours** dans `parcours.json` : le numéro du module, le fichier d'avancement (`.ottho/<nom>.json`), les étapes (`cle`, `titre`, `duree`, `facultatif` si on peut la sauter).
4. **Écris les skills**, un dossier par commande. Garde l'en-tête du modèle : `allowed-tools` et la première commande `ouvrir`.
5. **Règles propres au plugin** : dans `references/regles.md`. La commande `ouvrir` les affiche toute seule. Les autres pages vont dans `references/` et se lisent avec `OTTHO page references/<page>.md`.
6. **Déclare le plugin** dans `.claude-plugin/marketplace.json` **et** `.agents/plugins/marketplace.json`, puis dans le tableau du `README.md`. Seulement quand il marche.
7. **Lance** `node outils/synchroniser-socle.mjs`, puis `node tests/check.mjs`, `claude plugin validate .` et `claude plugin validate plugins/ottho-<nom>`.
8. **Joue-le** dans un dossier d'essai (voir plus bas), puis consigne l'essai dans `docs/essais/REGISTRE-ESSAIS.md` et une ligne dans `JOURNAL.md`.

Les commandes attendues de chaque plugin sont inscrites dans `tests/check.mjs` (`COMMANDES`) : ni plus, ni moins.

## Écrire un skill

**Le menu.** Une seule forme, vérifiée par les tests :

```markdown
**Question, `En-tête`** : « Ta question ? »
- Première option (recommandé) : sa conséquence
- Seconde option : sa conséquence
```

- 2 à 4 options, en-tête de 12 caractères au plus, l'option recommandée en premier.
- Plus de quatre choix : deux questions qui se suivent.
- Une question de fait (« où vit ton blog ? ») s'écrit `**Question de fait, ...` et n'a pas d'option recommandée.
- Une question ouverte s'écrit en phrase, avec un exemple.

**Les deux modes.** Chaque étape dit ce qu'elle fait en entraînement (des fichiers, l'« Appel prévu, non envoyé ») et en vrai projet (résumé, accord, action). En entraînement, la marque est connue : ne pose que des questions de méthode.

**L'état.** `OTTHO noter <etape> en_cours cle="réponse"` après **chaque** réponse, `OTTHO noter <etape> fait` à la fin. Un fait utile aux autres plugins va dans le profil : `OTTHO profil section.champ=valeur`. Un champ nouveau se déclare dans `socle/profil.schema.json`.

**Pièges.**

- Jamais `AskUserQuestion` dans `allowed-tools`, jamais `context: fork` : la question ne s'afficherait pas.
- `disable-model-invocation: true` sur ce qui déploie, planifie ou envoie.
- Ne demande pas à l'agent d'ouvrir un fichier du plugin par son chemin : l'élève reçoit une demande d'autorisation à chaque fois. Utilise `OTTHO page`.
- Aucun tiret cadratin, aucun emoji, tutoiement partout.

## Modifier le socle

Change `socle/` à la racine, jamais une copie dans un plugin. Lance ensuite `node outils/synchroniser-socle.mjs` et augmente la version de **chaque** plugin : un élève ne reçoit rien tant que la version ne change pas.

Un service nouveau à surveiller : ajoute sa règle dans `socle/garde-fou.mjs` et **deux** cas dans `tests/garde-fou.mjs`, un refusé et un accepté. Un script de plugin qui publie ou envoie vérifie aussi le mode lui-même, le garde-fou ne lit pas les scripts :

```js
import { lireMode } from "../socle/mode.mjs";
if (lireMode(process.cwd()).mode === "entrainement") throw new Error("Mode entraînement : rien ne part.");
```

## Jouer un plugin sans rien installer

Dans une copie du pack Natura Fizz, **un seul `claude -p` à la fois** :

```bash
claude -p "/ottho-<nom>:start" --plugin-dir <dépôt>/plugins/ottho-<nom> --setting-sources project --settings eleve.json --strict-mcp-config --mcp-config faux.json --allowedTools "Bash(node *ottho.mjs*)"
```

- `eleve.json` écarte tes consignes personnelles, sinon le résultat ne vaut pas pour un élève : `{ "claudeMdExcludes": ["<ton dossier personnel>/.claude/**"], "autoMemoryEnabled": false }`.
- `faux.json` branche `tests/faux-mcp.mjs` sous le nom `buffer` : les appels qui passent s'écrivent dans un journal. **Jamais un vrai compte dans un essai.**
- La réponse s'arrête à la première question. Continue avec `--resume <session>` et ta réponse.
