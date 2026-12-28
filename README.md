# AuditCom : page de départ

Une landing page déjà mise en page, reliée à de vraies données. À vous de lui donner un message, un style et un contenu. Vous écrivez du HTML et du CSS, jamais de JavaScript.

## Démarrer

1. Faites un fork de ce dépôt, puis clonez-le.
2. Ouvrez le dossier dans VS Code et lancez `index.html` avec l'extension **Live Server**. Un double-clic sur le fichier ne suffit pas.
3. Une étiquette en bas à gauche indique d'où viennent les données. Si le serveur ne répond pas, la page utilise 24 agences fictives : vous pouvez continuer à travailler.

## Les fichiers

| Fichier | À faire |
|---|---|
| `index.html` | Votre contenu et vos sections. **Modifiez-le.** |
| `css/style.css` | Votre style. **Écrivez ici.** |
| `css/themes/` | Quatre points de départ. Choisissez-en un, lisez-le. |
| `css/base.css` | La mise en page commune. À lire, pas à modifier. |
| `data/exemple.json` | Les données d'exemple. Ouvrez ce fichier pour voir à quoi elles ressemblent. |
| `js/auditcom.js` | Relie la page aux données. À laisser tel quel. |

## Choisir un thème

Dans `index.html`, changez le nom du fichier dans cette ligne :

```html
<link rel="stylesheet" href="css/themes/affiche.css">
```

| `affiche` | `journal` |
|---|---|
| ![Thème affiche](docs/themes/affiche.jpg) | ![Thème journal](docs/themes/journal.jpg) |
| **`nocturne`** | **`ludique`** |
| ![Thème nocturne](docs/themes/nocturne.jpg) | ![Thème ludique](docs/themes/ludique.jpg) |

Un thème est un point de départ, pas un résultat. Votre site doit devenir le vôtre.

## Personnaliser sans casser

Les couleurs, les polices, les tailles et les espaces sont des **variables CSS**. Redéfinissez-les dans `css/style.css` et toute la page suit :

```css
:root {
  --accent: #7a1fa2;
  --font-title: "Votre police", sans-serif;
}
```

La liste complète est au début de `css/base.css`. Quelques règles qui évitent la plupart des problèmes :

- **Espaces** : utilisez `var(--space-1)` à `var(--space-5)`, jamais une valeur au hasard.
- **Tailles de texte** : utilisez les variables `--size-…`. Si tout est grand, rien ne ressort.
- **Couleurs** : un fond, un texte, une couleur d'accent. Vérifiez le contraste avec [WebAIM](https://webaim.org/resources/contrastchecker/).
- **Texte sur une image** : seulement si le texte reste lisible partout, sur mobile aussi.
- **Mobile** : vérifiez la page à 375 px de large à chaque étape, pas à la fin.

## Les données dynamiques

Vos pages affichent des données qui changent : quand une agence est ajoutée sur le serveur, elle apparaît sur votre site sans que vous touchiez au code.

### Afficher une valeur

Écrivez son nom entre doubles accolades, n'importe où dans la page :

```html
<h2>Les {{count}} agences analysées</h2>
```

| Dans toute la page | |
|---|---|
| `{{count}}` | nombre d'agences |
| `{{average.performance}}` | moyenne d'un score |
| `{{min.seo}}`, `{{max.seo}}` | score le plus bas, le plus haut |

### Répéter un bloc pour chaque agence

Placez un `<template>` dans un élément `data-list="agencies"`. Son contenu est répété pour chaque agence :

```html
<ul data-list="agencies">
  <template>
    <li>{{name}}, à {{city}}</li>
  </template>
</ul>
```

| Pour chaque agence | |
|---|---|
| `{{name}}` | nom |
| `{{city}}` | ville |
| `{{logo}}` | adresse du logo, pour `<img src="{{logo}}" alt="">` |
| `{{website}}` | site web |
| `{{linkedin}}`, `{{instagram}}`, `{{facebook}}` | réseaux sociaux |
| `{{performance}}`, `{{accessibility}}`, `{{bestPractices}}`, `{{seo}}` | scores Lighthouse, de 0 à 100 |
| `{{rank}}` | position dans la liste : 1, 2, 3… |

### Trier, limiter, filtrer

```html
<ul data-list="agencies" data-sort="-seo" data-limit="5">        <!-- les 5 meilleurs scores SEO -->
<ul data-list="agencies" data-sort="name">                       <!-- de A à Z -->
<ul data-list="agencies" data-filter="city=Lausanne">            <!-- seulement Lausanne -->
```

Le signe `-` inverse l'ordre.

### Masquer ce qui est vide

Toutes les agences n'ont pas un compte Instagram. Avec `data-if`, l'élément n'apparaît que si la valeur existe :

```html
<a data-if="instagram" href="{{instagram}}">Instagram</a>
```

### Dessiner avec les données

Passez une valeur au CSS avec une variable, puis utilisez-la dans un calcul :

```html
<li style="--score: {{performance}}">{{name}}</li>
```

```css
li { width: calc(var(--score) * 1%); }
```

C'est ainsi que sont faits les barres, le soleil et les bulles des quatre thèmes.

## Le formulaire

Gardez `data-form="rapport"` et les attributs `name` des champs : `firstName`, `lastName`, `email` et `newsletterAgreement`. Tout le reste peut changer. Le message s'affiche dans l'élément `data-message`, avec `data-state` à `loading`, `success` ou `error` si vous voulez le colorer.

## Publier

Dans votre dépôt GitHub : *Settings*, *Pages*, puis la branche `main`. Utilisez des chemins relatifs (`img/photo.jpg`, pas `/img/photo.jpg`) et respectez les majuscules : `Photo.jpg` et `photo.jpg` sont deux fichiers différents en ligne.

## En cas de problème

| Ce que vous voyez | Ce qu'il faut vérifier |
|---|---|
| Étiquette rouge en bas à gauche | Cliquez dessus : elle nomme l'erreur. |
| `{{nom}}` reste affiché | Ce nom n'existe pas. Comparez avec les tableaux ci-dessus. |
| « Données d'exemple » | Le serveur ne répond pas ou est encore vide. Pour travailler exprès avec l'exemple, mettez `data-source="exemple"` sur `<body>`. |
| « Aucune donnée » | Ouvrez la page avec Live Server. |
