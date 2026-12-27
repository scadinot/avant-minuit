/* ---------- Chargement : moteur 3D et textures photo, puis lancement de jeu() ---------- */
const $ = (i) => document.getElementById(i);
const panne = (t) => {
  $('accueil').querySelectorAll('p')[0].textContent = t;
  $('accueil').querySelectorAll('p')[1].remove();
  $('jouer').hidden = true;
};
let moteur = null;
if (!window.THREE)
  panne("Le moteur 3D n'a pas pu se charger. Vérifie ta connexion, puis recharge la page.");
else
  try {
    moteur = new THREE.WebGLRenderer({
      canvas: $('c'),
      antialias: !matchMedia('(pointer:coarse)').matches,
      powerPreference: 'high-performance',
    });
  } catch (e) {
    panne(
      "Ton navigateur n'affiche pas la 3D (WebGL). Active l'accélération matérielle ou essaie un autre navigateur.",
    );
  }
/* Textures photo (Poly Haven, CC0). Si une seule manque, le jeu garde ses matières dessinées. */
let texturesPhoto = null;
async function photos() {
  const dossiers = {
      fac: 'sandstone_blocks_08',
      quai: 'seaworn_sandstone_brick',
      nei: 'snow_02',
      toit: 'roof_slates_03',
    },
    images = {},
    bouton = $('jouer'),
    libelle = bouton.textContent;
  let nbCharges = 0;
  const stop = new AbortController(),
    minuterie = setTimeout(() => stop.abort(), 15000);
  bouton.disabled = true;
  bouton.textContent = 'Chargement 0 %';
  try {
    await Promise.all(
      Object.entries(dossiers).flatMap(([cle, nom]) =>
        ['diff', 'nor_gl', 'rough'].map(async (type) => {
          const reponse = await fetch('textures/' + nom + '_' + type + '_1k.jpg', {
            signal: stop.signal,
          });
          if (!reponse.ok) throw Error(reponse.status);
          const adresse = URL.createObjectURL(await reponse.blob()),
            image = new Image();
          image.src = adresse;
          await image.decode();
          (images[cle] ??= {})[type[0]] = image;
          bouton.textContent = 'Chargement ' + Math.round((++nbCharges / 12) * 100) + ' %';
        }),
      ),
    );
    texturesPhoto = images;
  } catch (e) {
    stop.abort();
    console.warn('Textures photo indisponibles, rendu dessiné utilisé.');
  }
  clearTimeout(minuterie);
  bouton.textContent = 'Préparation…';
  await new Promise((r) => setTimeout(r, 30));
  bouton.disabled = false;
  bouton.textContent = libelle;
}
if (moteur)
  photos().then(() => {
    jeu();
  });
