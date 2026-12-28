/*
 * Génère index.html à partir du dossier src.
 * Utilisation : node build.mjs   (Node 18 ou plus, aucune dépendance)
 */
import { readFile, readdir, writeFile } from 'node:fs/promises';

const RACINE = new URL('./', import.meta.url);

/* Les fichiers partagent la même portée : l'ordre compte, chacun utilise ce que définissent les précédents. */
const AVANT_JEU = ['chargement'];
const JEU = [
  'reglages',
  'rendu',
  'textures',
  'ciel',
  'eau',
  'ville',
  'facades',
  'quais',
  'berges',
  'horloge',
  'particules',
  'monuments',
  'ponts',
  'fusee',
  'parcours',
  'instruments',
  'son',
  'etat',
  'commandes',
  'montee',
  'simulation',
  'boucle',
  'image-finale',
  'affichage',
  'qualite',
  'demarrage',
];

const lis = async (chemin) =>
  (await readFile(new URL(chemin, RACINE), 'utf8')).replace(/\r\n/g, '\n').trimEnd();
const lisTous = async (noms) =>
  (await Promise.all(noms.map((nom) => lis(`src/js/${nom}.js`)))).join('\n\n');

function remplace(texte, repere, contenu) {
  if (texte.split(repere).length !== 2) throw new Error(`Repère ${repere} absent ou en double dans src/page.html`);
  return texte.replace(repere, () => contenu);
}

const prevus = new Set([...AVANT_JEU, ...JEU].map((nom) => `${nom}.js`));
const oublies = (await readdir(new URL('src/js/', RACINE))).filter((nom) => !prevus.has(nom));
if (oublies.length) throw new Error(`Fichiers absents de la liste de build.mjs : ${oublies.join(', ')}`);

const script = `{
${await lisTous(AVANT_JEU)}

/* Tout le jeu vit dans cette fonction, appelée une fois les textures chargées. */
function jeu() {
${await lisTous(JEU)}
}
}`;
new Function(script); // arrête la génération en cas d'erreur de syntaxe

let page = await lis('src/page.html');
page = remplace(page, '/* STYLES */', await lis('src/styles.css'));
page = remplace(page, '/* SCRIPT */', script);
page = remplace(
  page,
  '<!DOCTYPE html>\n',
  '<!DOCTYPE html>\n<!-- Fichier généré par build.mjs à chaque push : modifier le dossier src, pas ce fichier. -->\n',
);
await writeFile(new URL('index.html', RACINE), page + '\n');
console.log(`index.html généré (${Math.round(Buffer.byteLength(page) / 1024)} Ko)`);
