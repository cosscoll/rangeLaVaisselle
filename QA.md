# Contrôle de livraison • Plouf V7

- Aperçu autonome dans Chromium tactile, en mode démo. Lavage invité à 10/10, transfert de trois étoiles à l’inscription, refus d’un pseudo identique avec une casse différente, déconnexion puis récupération des trois étoiles. Test du classement depuis la carte et depuis le jeu, y compris à 320 × 568.
- SDK Supabase JS 2.121.0 dans Chromium avec réponses réseau simulées. Inscription directe et avec confirmation différée, fusion des meilleurs résultats, rang personnel 98 hors Top 50, passage en démo hors ligne, reprise automatique des écritures au retour du réseau et déconnexion.
- SQL exécuté deux fois sur PostgreSQL local PGlite avec rôles anon et authenticated, contrats auth.users et auth.uid simulés et 63 utilisateurs de test. Vérification du refus de lecture anonyme directe, de la lecture limitée à son profil, du refus de modifier les agrégats, de la protection du profil tiers et des contrôles de score. Meilleur résultat préservé lors d’une écriture plus faible. Rang 63 renvoyé en complément des 50 premiers, puis passage au rang 1 après mise à jour.
- Contrôles de régression du moteur et des indices sur 300 niveaux.
- Aucun projet Supabase réel lié aux fichiers. Les e-mails, la configuration Auth et les autorisations du projet hébergé restent à vérifier une fois activés.

## Contrôles antérieurs du moteur V6

## Résultats

- La campagne régénérée est identique à la campagne livrée. Les 300 piles sont distinctes. Les 300 solutions respectent les limites solides et libèrent les trois cylindres de rotation. Note minimale observée de 7,4/10.
- Les 300 parcours par indices se terminent sans blocage. Les 53 références, bac inclus, passent 848 combinaisons de rotation et de posture.
- Contrôles sur Chromium en émulation tactile avec WebGL 2 logiciel. Le test de l’HTML autonome a chargé chaque solution, lancé son lavage et rouvert les paniers. Aucune erreur JavaScript ou console de niveau erreur sur ces quatre essais.

| Niveau | Note de référence | Hélices bloquées |
|---|---:|---:|
| 1 | 10 | 0 |
| 50 | 8,9 | 0 |
| 150 | 9,1 | 0 |
| 300 | 9,2 | 0 |

## Manipulations contrôlées

- Vues ¾, dessus, profil et face, zoom, rotation en conflit puis retour à une pose valide, glissement tactile, quatre postures d’un bol et transfert d’un ramequin du tiroir vers le panier haut.
- Rotation et déplacement du bac, réglages des picots, du panier haut et des tablettes. La sauvegarde des trois étoiles a été relue après rechargement.
- Trois blocages distincts dans le moteur puis un essai simultané de trois obstacles. Les trois anneaux et les trois identifiants de pénalité concordent. Un couvert dans le passage inférieur du niveau 1 ramène la solution de 10 à 4,5/10.
- À 360 × 640, la vue occupe 431 px, soit 67,3 % de la hauteur. Vérification des dimensions des commandes sur un petit écran de 320 × 568. Les listes longues du bilan restent dépliables.

## Rendu et limites

Le profil montre la cuve en coupe. Les matériaux transparents utilisent une passe sans écriture de profondeur. Les maillages répétés sont regroupés et les tampons d’instances libérés à la reconstruction. Sur la scène de référence du niveau 300 après lavage, le nombre d’appels de dessin relevé est passé de 727 à 521 pendant l’optimisation.

Quatre boucles sur les quatre machines de test, en passant par les tiroirs disponibles, ont conservé les mêmes compteurs Three.js après préchauffage. Chaque boucle a terminé avec 120 géométries, 7 textures et 18 programmes. Ce contrôle ne mesure pas toute la mémoire du navigateur. Les essais logiciels ne certifient ni 60 images/s sur appareil physique, ni l’absence de tout artefact graphique ou de toute fuite à long terme.

## Reproduire les contrôles du moteur

À la racine du dossier, avec Node 18 ou ultérieur, lancer `node tools/check.cjs` puis `node tools/hints.cjs`. Pour régénérer et contrôler la campagne avant remplacement, lancer `python tools/generate.py` avec Python 3.12 et Node. Ces outils ne participent pas au chargement du jeu sur GitHub Pages.
