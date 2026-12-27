# Le squelette du wireframe

Copie ce fichier dans `design/wireframe.html`, puis remplace les blocs. Garde les gris : une couleur ici ferait parler de la couleur. En vrai projet, retire le bandeau.

```html
<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Wireframe : nom de la page</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#fff;color:#222;font:1rem/1.5 system-ui,sans-serif}
.bandeau{max-width:none;margin:0;padding:.5rem 1rem;background:#222;color:#fff;text-align:center;font-size:.9rem}
.bloc{position:relative;padding:3rem 1rem 2.5rem;border-top:2px dashed #999}
.bloc::before{content:attr(data-role);position:absolute;top:.5rem;left:1rem;font-size:.8rem;color:#595959}
.dedans{max-width:72rem;margin:auto}
.deux{display:grid;gap:1.5rem}
h1{font-size:clamp(2.2rem,9vw,5rem);line-height:1.05;margin:0 0 1rem}
h2{font-size:1.6rem;line-height:1.2;margin:0 0 .8rem}
p{max-width:38rem;margin:0 0 1rem}
.image{display:grid;place-items:center;min-height:16rem;padding:1rem;border:2px solid #767676;text-align:center;color:#444;
  background:linear-gradient(to top right,transparent calc(50% - 1px),#ccc,transparent calc(50% + 1px)),linear-gradient(to bottom right,transparent calc(50% - 1px),#ccc,transparent calc(50% + 1px)),#f2f2f2}
.image span{background:#fff;padding:.3rem .6rem}
.action{display:inline-flex;align-items:center;min-height:44px;padding:0 1.2rem;background:#222;color:#fff;text-decoration:none}
@media (min-width:52rem){.deux{grid-template-columns:1fr 1fr;align-items:center}}
</style>
</head>
<body>
<p class="bandeau">Marque fictive, exercice de formation</p>
<main>
<section class="bloc" data-role="1. De quoi s'agit-il ?"><div class="dedans deux">
  <div><h1>Le vrai titre</h1><p>La vraie phrase d'accroche.</p><a class="action" href="#fin">L'action</a></div>
  <div class="image"><span>Photo : ce qu'elle montrera</span></div>
</div></section>
<section class="bloc" data-role="2. La question suivante du visiteur"><div class="dedans">
  <h2>Le vrai titre du bloc</h2><p>Deux phrases, pas de faux latin.</p>
</div></section>
<section class="bloc" id="fin" data-role="Dernier bloc : passer à l'action"><div class="dedans">
  <h2>Une seule action</h2><a class="action" href="#">Le texte du bouton</a>
</div></section>
</main>
</body>
</html>
```

## Trois tests avant de montrer

1. En ne lisant que les titres, comprend-on toute la page ?
2. L'action principale apparaît-elle dans le premier écran, puis à la fin ?
3. En 390 px, l'image passe-t-elle au bon endroit, ou pousse-t-elle le titre hors de l'écran ?
