# AuditCom : page de départ

Cette page fait connaître l'**état du secteur**, le document publié par Futur&IA, et permet de le télécharger. Le contenu et les données sont là, le style est à vous. Le wireframe dit où vont les choses. Vous écrivez du HTML et du CSS, jamais de JavaScript.

## Démarrer

1. Faites un fork de ce dépôt, puis clonez-le.
2. Ouvrez le dossier dans VS Code et lancez `index.html` avec l'extension **Live Server**. Un double-clic sur le fichier ne suffit pas.
3. La page est brute : c'est normal. Une étiquette en bas à gauche indique d'où viennent les données. Si le serveur ne répond pas, la page utilise 24 agences fictives et vous pouvez continuer à travailler.

Faites valider votre fiche de style avant d'écrire du CSS.

## Les fichiers

| Fichier | À faire |
|---|---|
| `index.html` | Votre contenu. **Modifiez-le** : ajoutez les classes et les éléments dont vous avez besoin. |
| `css/style.css` | Votre style. **Écrivez ici**, le fichier est vide. |
| `css/reset.css` | Enlève les styles par défaut du navigateur. À laisser tel quel. |
| `data/exemple.json` | Les données d'exemple. Ouvrez ce fichier pour voir à quoi elles ressemblent. |
| `js/auditcom.js` | Relie la page aux données. À laisser tel quel. |

## Les unités

Le wireframe donne ses mesures en unités relatives. Ainsi, la page suit la taille de texte choisie par le visiteur dans son navigateur.

| Pour | Unité | Exemple |
|---|---|---|
| Tailles de texte, espaces, largeur maximale | `rem` | `1.5rem` |
| Colonnes | `fr` | `1fr 1fr` |
| Interligne | sans unité | `1.5` |
| Espacement des lettres | `em` | `-0.02em` |
| Longueur des lignes | `ch` | `65ch` au maximum |
| Filets et contours | `px` | `1px`, `3px` |

`1rem` vaut 16 px par défaut. Figma affiche des pixels : **divisez par 16** pour obtenir des rem (24 px ÷ 16 = `1.5rem`). Ne fixez pas de `font-size` en px sur `html`, sinon le réglage du visiteur ne compte plus.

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
| `{{city}}`, `{{canton}}` | ville et canton du bureau principal |
| `{{employees}}` | nombre d'employé·e·s |
| `{{logo}}` | adresse du logo, pour `<img src="{{logo}}" alt="">` |
| `{{website}}` | site web |
| `{{linkedin}}`, `{{instagram}}`, `{{facebook}}`, `{{tiktok}}` | réseaux sociaux |
| `{{aiServices}}` | services d'accompagnement IA : « Oui » ou « Non » |
| `{{performance}}`, `{{accessibility}}`, `{{bestPractices}}`, `{{seo}}` | scores Lighthouse, de 0 à 100 |
| `{{ecoIndex}}` | EcoIndex, de 0 à 100 : plus c'est haut, mieux c'est |
| `{{rank}}` | position dans la liste : 1, 2, 3… |

### Trier, limiter, filtrer

```html
<ul data-list="agencies" data-sort="-seo" data-limit="5">        <!-- les 5 meilleurs scores SEO -->
<ul data-list="agencies" data-sort="name">                       <!-- de A à Z -->
<ul data-list="agencies" data-filter="city=Lausanne">            <!-- seulement Lausanne -->
<ul data-list="agencies" data-filter="canton=Vaud">              <!-- seulement le canton de Vaud -->
<ul data-list="agencies" data-filter="aiServices=Oui">           <!-- seulement celles qui proposent des services IA -->
```

Le signe `-` inverse l'ordre.

### Masquer ce qui est vide

Toutes les agences n'ont pas un compte Instagram, et leur nombre d'employé·e·s n'est pas toujours connu. Avec `data-if`, l'élément n'apparaît que si la valeur existe :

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

C'est ainsi que vous dessinerez le graphique du wireframe. Il doit rester lisible avec 10 agences comme avec 60.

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
