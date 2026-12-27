# Avant minuit

Jeu 3D de la nouvelle année : tu es la dernière fusée du feu d'artifice et tu dois remonter le fleuve jusqu'à la grande horloge avant minuit.

**[Jouer en ligne](https://scadinot.github.io/avant-minuit/)**

[![La fusée survole le fleuve enneigé, face à une montgolfière 2027 et à la grande horloge](capture.jpg)](https://scadinot.github.io/avant-minuit/)

## Lancer le jeu en local

Les textures ne se chargent pas si `index.html` est ouvert par un double-clic. Il faut un petit serveur local :

```
npx -y http-server . -p 8127
```

Puis ouvrir http://localhost:8127. Une connexion Internet est nécessaire pour charger Three.js.

## Commandes

- Souris, doigt ou flèches (ZQSD) : diriger
- Clic maintenu, Espace ou bouton Turbo : turbo
- P : pause

## Crédits

- [Three.js](https://threejs.org) r128, licence MIT
- Textures [Poly Haven](https://polyhaven.com), licence CC0 : `sandstone_blocks_08`, `seaworn_sandstone_brick`, `snow_02`, `roof_slates_03`

## Licence

Code sous licence [MIT](LICENSE). Les textures restent sous licence CC0.
