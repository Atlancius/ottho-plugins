---
name: charte
description: "Écrit DESIGN.md, la charte qui décide des couleurs, polices, formes et espaces, par questions, puis calcule chaque contraste (4,5 au minimum) et fabrique une planche à regarder. Part d'un logo, d'un site en ligne ou de rien. Déclencheurs : ma charte graphique, choisir mes couleurs, mes polices, design system, DESIGN.md, /ottho-design:charte, $ottho-design:charte."
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" *), Bash(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *), PowerShell(node "${CLAUDE_PLUGIN_ROOT}/outils/regard.mjs" *)
---

# Charte : décider une fois, appliquer partout

**Première commande**, depuis le dossier de l'élève. Elle affiche la conduite de l'assistant, les règles du plugin et l'état du dossier. Lis tout, puis suis ce skill :

```bash
node "${CLAUDE_PLUGIN_ROOT}/socle/ottho.mjs" ouvrir
```

Dans Codex, le dossier du plugin est deux niveaux au-dessus de ce `SKILL.md`.

Étape : `charte`. Une charte sert à dire non. Sans elle, l'IA choisit à ta place, et elle choisit comme pour tout le monde.

`DESIGN.md` existe déjà : montre-le en trois lignes et demande s'il faut le compléter. Ne l'écrase jamais sans accord.

## 1. La matière

Enregistre chaque réponse : `OTTHO noter charte en_cours ambiance="..."`.

**En entraînement**, les couleurs, les polices et le ton sont dans `brief/brief-marque.md`, les couleurs des parfums dans `brief/parfums.json`. Lis-les, ne les demande pas. Trois questions de méthode :

**Question, `L'ambiance`** : « Quelle place pour la couleur des parfums ? »
- Une à la fois (recommandé) : fond papier très calme, seul le parfum de la page apporte sa couleur
- Pleine page : le fond entier prend la couleur du parfum, fort mais fatigant sur dix pages
- La nuit : fond vert forêt et or, chic, mais les photos claires se détachent mal

**Question, `Les titres`** : « Quelle police porte les grands titres ? »
- Anton, très grande (recommandé) : elle crie comme une affiche, une seule fois par page
- Instrument Serif : plus douce, plus éditoriale, moins repérable de loin

**Question, `Les angles`** : « Quelle forme pour les boutons et les photos ? »
- Droits (recommandé) : nets, comme une étiquette imprimée
- Un peu arrondis : 8 px partout, plus familier
- Très ronds : espiègles, mais c'est la forme que tout le monde prend

**En vrai projet**, commence par le point de départ :

**Question de fait, `Le départ`** : « Tu pars de quoi ? »
- Un logo ou une charte : donne le fichier, on garde tes couleurs et on complète
- Un site en ligne : donne l'adresse, on relève ce qu'il utilise vraiment
- Rien : on construit trois directions et tu choisis en les voyant

Puis, une question ouverte par message, en sautant ce que le profil contient déjà :

1. « Tu fais quoi, pour qui ? » (`activite.phrase`, `activite.cible`)
2. « Trois adjectifs pour ta marque, et un qu'elle ne doit jamais inspirer ? » (`ton.adjectifs`, `ton.a_eviter`)
3. « Une à trois pages que tu aimes, et ce que tu aimes dedans ? » Suis la partie « Partir de références sans copier » de `references/charte.md`.

Site en ligne : `CHARTE relever <adresse>`. Montre les couleurs trouvées et demande lesquelles sont vraiment les siennes. Logo : lis les couleurs dans le fichier SVG, ou regarde l'image et fais confirmer les codes.

Rien : écris `design/directions.html` avec trois directions **vraiment différentes** (une palette claire, une sombre, une vive ne suffisent pas : change aussi la police, le vide, la forme). Chacune montre un titre, un paragraphe et un bouton de l'élève. Fais ouvrir le fichier, puis demande laquelle garder, ta préférée en premier avec la raison.

## 2. Écrire la charte

Lis la page `references/charte.md` : elle donne le format exact, que les outils savent lire. Écris `DESIGN.md` à la racine du dossier. Chaque couleur a un nom et **un seul rôle**. Les polices sont dans `polices/`.

## 3. Calculer les contrastes

Jamais de tête. Donne les paires texte et fond qui serviront, séparées par une barre :

```bash
node "${CLAUDE_PLUGIN_ROOT}/outils/charte.mjs" contrastes DESIGN.md --paires encre/papier foret/papier papier/foret or/papier --ecrire
```

Remplace ces noms par ceux de la charte. L'outil écrit le tableau dans `DESIGN.md`. Sous 4,5 : assombris le texte, change de fond, ou laisse la paire marquée « jamais ». Montre à l'élève au moins une paire interdite : c'est ce qu'il retiendra.

## 4. Regarder, puis valider

`CHARTE planche` fabrique `design/charte.html`. Donne le chemin à ouvrir, attends que l'élève l'ait vue, puis :

**Question, `La planche`** : « Tu as regardé la planche. On valide ? »
- Je valide (recommandé) : la charte fait foi pour tout le reste
- J'ajuste : dis ce qui te gêne, on change et on recalcule
- Je recommence : on repart de l'ambiance

La recommandation ne vaut qu'après avoir regardé. Un ajustement repasse par les contrastes.

## 5. Enregistrer

`OTTHO profil documents.charte=DESIGN.md`, `OTTHO noter charte fait`, puis la fiche de sortie. Propose la ligne pour `CLAUDE.md` donnée dans les règles. Suite : `wireframe`.
