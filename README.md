# Avant minuit

Jeu 3D de la nouvelle année : tu es la dernière fusée du feu d'artifice et tu dois filer sur la Seine, dans un Paris enneigé, jusqu'à la tour Eiffel avant minuit. Si tu arrives à temps, tu grimpes le long de la tour, d'anneau en anneau, et la fusée éclate à son sommet.

**[Jouer en ligne](https://scadinot.github.io/avant-minuit/)**

[![La fusée survole la Seine, droit vers la tour Eiffel illuminée](capture.jpg)](https://scadinot.github.io/avant-minuit/)

## Lancer le jeu en local

Les textures ne se chargent pas si `index.html` est ouvert par un double-clic. Il faut un petit serveur local :

```
npx -y http-server . -p 8127
```

Puis ouvrir http://localhost:8127. Une connexion Internet est nécessaire pour charger Three.js.

## Modifier le jeu

Le code source est dans `src/`. Le fichier `index.html` est **généré** : il ne faut pas le modifier à la main.

```
node build.mjs
```

Cette commande assemble les fichiers de `src/` en un seul `index.html`, pour essayer le jeu en local. Il faut Node 18 ou plus, sans rien d'autre à installer.

À chaque push sur `main`, GitHub refait cette génération, enregistre `index.html` s'il a changé et met le site à jour. Il faut alors lancer `git pull` avant de continuer à travailler.

| Fichier | Contenu |
|---|---|
| `src/page.html` | structure de la page et textes |
| `src/styles.css` | styles |
| `src/js/chargement.js` | moteur 3D et textures photo |
| `src/js/reglages.js` | durée, vitesse, limites du parcours |
| `src/js/rendu.js`, `textures.js` | scène, lumières, outils de dessin des matières |
| `src/js/ciel.js`, `eau.js`, `ville.js`, `facades.js`, `quais.js`, `horloge.js` | décor |
| `src/js/berges.js` | bouquinistes, colonnes Morris, bancs, péniches |
| `src/js/monuments.js` | tour Eiffel, Notre-Dame, Grand Palais, Invalides |
| `src/js/ponts.js` | Pont Neuf, pont Alexandre III, pont des Arts |
| `src/js/particules.js`, `fusee.js` | feux d'artifice, neige, fusée |
| `src/js/parcours.js` | anneaux, étincelles et obstacles |
| `src/js/instruments.js`, `son.js` | orchestre synthétisé, musiques et bruitages |
| `src/js/etat.js`, `commandes.js` | partie en cours, écrans, clavier, souris, tactile |
| `src/js/montee.js` | montée pilotée de la tour Eiffel |
| `src/js/simulation.js`, `boucle.js` | règles du jeu, animation, caméra |
| `src/js/image-finale.js`, `affichage.js`, `qualite.js` | effets d'image, compteurs, adaptation à l'appareil |
| `src/js/demarrage.js` | lancement |

## Commandes

- Souris, doigt ou flèches (ZQSD) : diriger
- Clic maintenu, Espace ou bouton Turbo : turbo
- P : pause

## Crédits

- [Three.js](https://threejs.org) r128, licence MIT
- Textures [Poly Haven](https://polyhaven.com), licence CC0 : `sandstone_blocks_08`, `seaworn_sandstone_brick`, `snow_02`, `roof_slates_03`

## Licence

Code sous licence [MIT](LICENSE). Les textures restent sous licence CC0.
