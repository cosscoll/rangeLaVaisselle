# Plouf ! • V6 mobile • Lavage 3D

Un casse-tête de rangement en français. 300 niveaux répartis entre 10 machines. 52 types de pièces et un bac mobile. Three.js est embarqué localement avec sa licence MIT. Un navigateur avec WebGL 2 est nécessaire.

## Publication GitHub Pages

1. Décompresser l’archive.
2. Déposer son contenu à la racine du dépôt GitHub. Garder index.html au même niveau que js et vendor.
3. Dans Settings → Pages, choisir Deploy from a branch, puis main et / (root). Enregistrer.
4. Ouvrir le lien affiché par GitHub après le déploiement.

Aucune compilation, aucun CDN ni compte serveur requis. Pour tester hors ligne, ouvrir index.html dans un navigateur compatible.

## Jouer

- Sur la carte, toucher Campagne pour passer au mode libre. Les quatre raccourcis lancent directement les essais 1, 50, 150 et 300. Toucher le nom du chapitre pour afficher les dix machines.
- Le compteur d’étoiles affiche les résultats. Les records sont locaux au navigateur et au chemin du jeu. Le même chemin GitHub Pages conserve les records des versions 4 et 5. Les essais libres, la campagne et l’ancien accès personnel ont chacun leurs records.
- Le niveau 1 montre trois gestes pendant trois secondes. Il comporte un seul panier. Le raccourci 300 permet d’essayer immédiatement les trois étages.
- Balayer la pile horizontalement. Glisser une vignette vers le panier, ou toucher la vignette puis la destination. Un toucher sur le fantôme vert confirme sa position. Le réglage se fait par pas de 2,5 mm.
- La pile est commune à tous les étages. Toucher une pièce posée, sélectionner le nouvel onglet et toucher le panier pour transférer la pièce. Une croix permet de quitter la sélection et de conserver la dernière position valide.
- Pivoter applique toujours un quart de tour. Posture fait défiler les positions retournée, à l’endroit, debout et à 45°. Un fantôme rouge signale un conflit. Il reste manipulable. Reprendre le déplacement ou tourner la pièce. Un objet déjà posé conserve sa dernière position valide tant que la nouvelle pose n’est pas confirmée.
- Les couverts peuvent aller dans une alvéole libre du bac ou être posés seuls. Ils suivent un bac déplacé debout et reviennent dans la pile si on le retire ou le renverse.
- Glisser sur le fond pour tourner, pincer pour zoomer, toucher l’appareil photo pour changer d’angle. Les réglages près de la pile donnent accès aux vues, à l’annulation et aux éléments réglables du modèle.
- Les picots rabattables libèrent de la place. Monter le panier supérieur augmente la hauteur en bas. Le chapitre Dîner de fête offre des tablettes latérales. Les buses violettes indiquent la zone intensive.
- Les pièces fragiles en bois, en fonte et le couteau japonais ont un bouton Évier. Les laisser dans la machine réduit la note.
- Toucher l’ampoule pour voir l’aide, afficher un exemple ou demander un indice. Placer la pièce applique le conseil et remet les objets gênants dans la pile.
- Une fois toutes les pièces réparties, choisir Lancer le lavage. Le bilan permet de réajuster sans rien vider. Orange › sélectionne le prochain défaut du dernier lavage. Relancer le cycle pour recalculer la note. Les étoiles dépendent uniquement du résultat. Une étoile dès 6, deux dès 8 et trois dès 9,5. En campagne, une étoile suffit pour passer au niveau suivant.

## Vérifier les hélices

La vue Profil montre la cuve en coupe. Le contrôle utilise la position des paniers après fermeture. Les anneaux orange signalent un risque que le joueur peut accepter ou corriger. Une collision avec une paroi reste rouge et empêche la pose.

- Bas — un couvert debout placé dans le passage central marqué en orange descend sous la grille. Pour libérer le bras, glisser le couvert dans le bac ou le déplacer.
- Milieu — sur les machines à plusieurs étages, le bras est lié au panier haut. Monter ce panier pour dégager une planche. Sur le mini à un panier, les deux bras du haut sont superposés et orientés vers le bas.
- Plafond — contrôler la hauteur des pièces du dernier étage. Au niveau 91, par exemple, un bol de 6 cm au centre du tiroir gêne le bras. Essayer un autre étage.

Le volume balayé est un cylindre de 1,2 cm de hauteur. Le test porte sur les sous-volumes de chaque pièce, avec découpe des bandes inclinées. Le résultat sert à la prévisualisation, aux jets, au mouvement de butée et aux pénalités.

## Simulation

Les longueurs sont en centimètres. Les profils courbes sont discrétisés en bandes et en couches. Les anses, manches et tiges ont des volumes séparés. Les limites de panier et les obstacles fixes empêchent une pose. Les réserves de passage des bras et de la pastille produisent des pénalités au lavage.

Le modèle de jeu échantillonne des trajectoires rectilignes depuis les bras, avec 16 directions par pièce évaluée et des tests de visibilité entre étages. Une intersection segment-volume détecte les occultations. Les couverts du bac et le bac sont traités à part. Les jets visibles sont un échantillonnage animé avec arrêt au premier contact. Le jeu ne simule ni pression hydraulique, ni turbulence, ni rebonds. Le calage des verres est estimé par leur inclinaison, leur sens et la proximité de l’axe.

La note part de 10 et descend jusqu’à 0. Un bol à l’endroit coûte 2 points, une assiette tournée vers la paroi 1,2. Chaque bras bloqué coûte 3,5 points une seule fois par cycle, plus les effets éventuels du manque de jets sur les pièces. La perte pour un bras est indépendante du nombre d’objets en cause. Une pastille bloquée coûte 2,5 points. Une pièce interdite coûte 2,5. Les pertes liées aux ombres et à l’espacement sont pondérées par la taille de la charge et arrondies au dixième par critère. Le détail complet est dans js/wash.js.

## Organisation et vérification

- js/levels.js contient le catalogue et les positions de référence par panier. Chaque entrée donne le type, x, z, la rotation en quarts de tour, la hauteur de base et éventuellement le numéro de logement.
- js/physics.js calcule les formes, collisions et contraintes. js/wash.js attribue la note. js/scene.js construit la 3D. js/game.js gère les commandes, les indices et la progression. js/art.js fournit les pictogrammes.
- tools/generate.py construit une solution avant d’en extraire la pile. La recherche gloutonne déterministe effectue plusieurs essais bornés. Le taux de densité du fichier de niveaux mesure la part de surface utile réservée dans les masques de génération de 2 cm, tous étages réunis. Il tient compte des marges et des obstacles. Il ne mesure pas un volume d’eau ou un optimum mathématique. La difficulté progresse par plages et varie à l’intérieur de chaque chapitre.
- Pour régénérer la campagne, utiliser Python 3.12 et Node 18 ou ultérieur depuis la racine avec `python tools/generate.py`. Le générateur vérifie le fichier temporaire avec le moteur du navigateur avant de remplacer js/levels.js. Pour vérifier le résultat, lancer `node tools/check.cjs` avec Node 18 ou ultérieur. Aucun de ces outils n’est requis pour jouer.
- Le contrôle rejoue les placements avec le moteur du jeu, vérifie les plages de densité, les collisions, les 300 piles distinctes, les compartiments du bac, les seuils et les cinq critères. Chaque solution atteint au moins 6/10. La meilleure note possible de chaque niveau n’a pas été calculée.

Voir également QA.md. Le script optionnel `node tools/hints.cjs` rejoue les indices et teste le bac mobile.
