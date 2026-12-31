# Plouf ! — version 2

Puzzle de rangement en français, jouable au doigt ou à la souris. Ouvrez index.html pour un essai rapide. Pour une sauvegarde fiable, utilisez une adresse HTTP stable ou GitHub Pages.

## Publier gratuitement sur GitHub Pages

1. Créez un dépôt public sur GitHub et décompressez l’archive sur votre ordinateur.
2. Dans « Add file » → « Upload files », déposez le contenu décompressé en conservant le dossier js. Vérifiez que index.html est directement à la racine et validez sur main.
3. Ouvrez « Settings » → « Pages ». Sous « Build and deployment », choisissez « Deploy from a branch », puis main et / (root). Cliquez sur « Save ».
4. Après le déploiement, ouvrez le lien affiché dans Pages, en général https://votre-compte.github.io/votre-depot/.

[Documentation GitHub Pages](https://docs.github.com/fr/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Aucun serveur applicatif, téléchargement externe, npm ou compilation. Pour tester sur ordinateur via HTTP, lancez éventuellement `python3 -m http.server 8000` à la racine et ouvrez http://localhost:8000/.

## Jouer

Chaque panier a sa propre pile. Les couverts vont au tiroir quand il existe, les verres en haut et les grosses pièces en bas. Les cases rayées sont interdites. Glissez une pièce jusqu’au repère vert. Autre possibilité, touchez la pièce, utilisez « Pivoter » si nécessaire puis touchez le coin supérieur gauche de son rectangle de placement. Déplacez une pièce posée par glissement ou sélectionnez-la pour la retirer.

Le premier niveau demande de ranger quatre pièces. La campagne propose 120 puzzles répartis en 24 parcours. Touchez le titre du parcours pour accéder au sélecteur.

| Niveaux | Modèle | Défi |
| --- | --- | --- |
| 1 à 20 | Mini studio | Rotations, cases bloquées et premières grandes pièces |
| 21 à 40 | Duo classique | Deux piles, plats, poêles et planches |
| 41 à 80 | Grand familial | Trois paniers et tiroir à couverts |
| 81 à 120 | Pro inox | Emboîtements, grilles allant jusqu’à 7 × 7 et séparateurs |
 
Les dix derniers niveaux ne comportent aucune pièce d’une seule case. La difficulté estimée tient compte de la surface à remplir, des séparateurs, du nombre et de la variété des pièces, des formes irrégulières et des rotations du plan de référence. L’ordre est croissant selon cette estimation. Des stratégies personnelles peuvent faciliter certains niveaux.

En remplaçant la V1 à la même adresse, le navigateur conserve les accès débloqués et le score du premier niveau. Les autres puzzles ont changé et leurs records repartent à zéro. Les données de la V1 restent intactes.
 Chaque niveau réussi débloque le suivant. Les meilleurs scores restent dans localStorage pour le navigateur et l’adresse utilisés. Une partie interrompue ne se sauvegarde pas.

Le remplissage parfait est obligatoire. L’optimisation porte donc sur les manipulations. À partir de 1 000 points, chaque pose, déplacement ou retrait au-delà du nombre de pièces coûte 25 points. Un indice coûte 100 points et peut libérer des cases. Les rotations sont gratuites. Annuler rétablit le rangement, sans rembourser les actions. Minimum de 100 points, deux étoiles à 750 et trois à 950.

## Ajouter des niveaux

- js/levels.js définit TYPES et LEVELS. Une forme utilise 1 pour une case occupée, 0 pour un creux et / pour séparer les rangées.
- js/engine.js gère rotations, collisions et validation. js/art.js dessine les objets en SVG. js/game.js gère carte, interactions et sauvegarde. style.css adapte la présentation.
- Ajoutez en fin de LEVELS un objet comme celui-ci pour conserver la numérotation des sauvegardes.

```js
{
  model: "Mini studio",
  racks: [{
    name: "Unique",
    grid: ["...", "..."],
    pieces: [["A", 0, 0, 0], ["B", 2, 0, 1]]
  }]
}
```

Une pièce indique dans l’ordre son code, la colonne, la ligne et le nombre de quarts de tour dans le sens horaire. L’origine (0, 0) est en haut à gauche. Le point désigne une case libre, # un obstacle. Le plan sert à fabriquer la pile et à fournir les indices. Toutes les autres solutions valides sont acceptées.

Conservez des grilles rectangulaires de largeur constante, un à trois paniers et de préférence huit types maximum par panier sur mobile. La carte crée une page par groupe de cinq niveaux. Au démarrage, verify rejoue chaque solution et signale en console les collisions, débordements ou cases libres non remplies.
