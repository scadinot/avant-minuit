/* ---------- Instruments (synthèse) ---------- */
const frequence = (m) => 440 * 2 ** ((m - 69) / 12);
/* bruit blanc de deux secondes, partagé par les percussions et le vent */
function creeBruit(ctx) {
  const tampon = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
    b = tampon.getChannelData(0);
  for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
  return tampon;
}
/* écho d'une grande place : bruit stéréo qui s'éteint en s'assourdissant */
function creeReverberation(ctx, duree) {
  const n = (ctx.sampleRate * duree) | 0,
    tampon = ctx.createBuffer(2, n, ctx.sampleRate),
    avance = (ctx.sampleRate * 0.022) | 0;
  for (let c = 0; c < 2; c++) {
    const d = tampon.getChannelData(c);
    let grave = 0;
    for (let i = avance; i < n; i++) {
      const u = i / n;
      grave += (Math.random() * 2 - 1 - grave) * interpole(0.75, 0.12, Math.sqrt(u));
      d[i] = grave * Math.exp(-6 * u) * (1 - u);
    }
  }
  const convolution = ctx.createConvolver();
  convolution.buffer = tampon;
  return convolution;
}
/*
 * Crée un orchestre branché sur `sortie`. Il sert en direct pendant la partie, et hors ligne pour
 * préparer la musique finale. t = instant, d = durée, v = volume, p = position de -1 (gauche) à 1.
 */
function creeOrchestre(ctx, sortie, bruit, dureeEcho) {
  const echo = creeReverberation(ctx, dureeEcho),
    retour = ctx.createGain();
  retour.gain.value = 1.5;
  echo.connect(retour).connect(sortie);
  /* voie de sortie d'une note : volume, position et part d'écho */
  function voie(p = 0, e = 0.25) {
    const g = ctx.createGain(),
      envoi = ctx.createGain();
    g.gain.value = 0;
    envoi.gain.value = e;
    if (ctx.createStereoPanner) {
      const position = ctx.createStereoPanner();
      position.pan.value = p;
      g.connect(position);
      position.connect(sortie);
      position.connect(envoi).connect(echo);
    } else {
      g.connect(sortie);
      g.connect(envoi).connect(echo);
    }
    return g;
  }
  const frappe = (g, t, v, d, attaque = 0.004) => {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + attaque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attaque + d);
  };
  const tenue = (g, t, v, d, attaque, chute) => {
    const a = Math.min(attaque, d * 0.5);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.setValueAtTime(v, t + Math.max(a, d - 0.03));
    g.gain.linearRampToValueAtTime(0, t + d + chute);
  };
  function onde(type, f, t, fin, vers, desaccord = 0) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.detune.value = desaccord;
    o.connect(vers);
    o.start(t);
    o.stop(fin);
    return o;
  }
  function filtre(type, f, q, vers) {
    const x = ctx.createBiquadFilter();
    x.type = type;
    x.frequency.value = f;
    x.Q.value = q;
    x.connect(vers);
    return x;
  }
  function souffle(t, d, vers) {
    const s = ctx.createBufferSource();
    s.buffer = bruit;
    s.loop = true;
    s.connect(vers);
    s.start(t, Math.random());
    s.stop(t + d);
  }
  const partiels = (liste) => (m, t, v, p, e, longueur = 1) => {
    for (const [k, volume, d] of liste) {
      const g = voie(p, e);
      frappe(g, t, v * volume, d * longueur);
      onde('sine', frequence(m) * k, t, t + d * longueur + 0.05, g);
    }
  };
  const orchestre = {
    voie,
    frappe,
    onde,
    filtre,
    souffle,
    cordes(m, t, d, v, p = 0, coupure = 2600, attaque = 0.09) {
      const g = voie(p, 0.35),
        f = filtre('lowpass', coupure, 0.4, g),
        fin = t + d + 0.4;
      tenue(g, t, v, d, attaque, 0.3);
      for (const c of [-9, 1, 8]) onde('sawtooth', frequence(m), t, fin, f, c);
    },
    cuivres(m, t, d, v, p = 0) {
      const g = voie(p, 0.3),
        f = filtre('lowpass', 500, 0.8, g),
        fin = t + d + 0.2;
      tenue(g, t, v, d, 0.045, 0.12);
      /* l'attaque s'ouvre puis se referme : c'est ce qui fait sonner le cuivre */
      f.frequency.setValueAtTime(frequence(m) * 1.5, t);
      f.frequency.linearRampToValueAtTime(frequence(m) * 6.5, t + 0.07);
      f.frequency.setTargetAtTime(frequence(m) * 4, t + 0.09, 0.18);
      const a = onde('sawtooth', frequence(m), t, fin, f, -5),
        b = onde('sawtooth', frequence(m), t, fin, f, 5);
      if (d > 0.6) {
        const amplitude = ctx.createGain();
        amplitude.gain.setValueAtTime(0, t);
        amplitude.gain.linearRampToValueAtTime(9, t + 0.7);
        amplitude.connect(a.detune);
        amplitude.connect(b.detune);
        onde('sine', 5.2, t, fin, amplitude);
      }
    },
    /* voyelle « ah » : trois résonances fixes */
    choeur(notes, t, d, v) {
      const g = voie(0, 0.6);
      tenue(g, t, v, d, 0.18, 0.45);
      const bouches = [
        [720, 6, 1],
        [1150, 8, 0.6],
        [2700, 9, 0.22],
      ].map(([f, q, k]) => {
        const niveauBouche = ctx.createGain();
        niveauBouche.gain.value = k * 2.2;
        niveauBouche.connect(g);
        return filtre('bandpass', f, q, niveauBouche);
      });
      const melange = ctx.createGain();
      melange.gain.value = 0.5;
      for (const b of bouches) melange.connect(b);
      for (const m of notes)
        for (const c of [-12, 10]) onde('sawtooth', frequence(m), t, t + d + 0.5, melange, c);
    },
    basse(m, t, d, v) {
      const g = voie(0, 0.08);
      tenue(g, t, v, d, 0.02, 0.12);
      onde('triangle', frequence(m), t, t + d + 0.2, g);
      onde('sine', frequence(m), t, t + d + 0.2, g);
    },
    harpe(m, t, v, p = 0) {
      const g = voie(p, 0.3);
      frappe(g, t, v, 1.1);
      const f = filtre('lowpass', frequence(m) * 5, 0.3, g);
      f.frequency.setTargetAtTime(frequence(m) * 1.4, t, 0.18);
      onde('triangle', frequence(m), t, t + 1.2, f);
      onde('sawtooth', frequence(m), t, t + 1.2, f, 3);
    },
    celesta: partiels([
      [1, 1, 1.3],
      [2, 0.12, 0.7],
      [4.02, 0.2, 0.35],
      [8.1, 0.05, 0.1],
    ]),
    carillon: partiels([
      [0.5, 0.25, 2.6],
      [1, 0.7, 2.2],
      [2, 0.6, 1.6],
      [2.76, 0.25, 0.9],
      [4.07, 0.16, 0.6],
      [5.43, 0.08, 0.35],
    ]),
    /* gros bourdon d'église : battements lents entre partiels voisins */
    bourdon: partiels([
      [0.5, 0.75, 6],
      [1, 0.9, 4.6],
      [1.004, 0.4, 4.6],
      [1.5, 0.3, 2.8],
      [2, 0.75, 3.4],
      [2.008, 0.3, 3.4],
      [3.01, 0.32, 1.7],
      [4.1, 0.24, 1.1],
      [5.4, 0.14, 0.6],
      [6.8, 0.08, 0.3],
    ]),
    timbale(m, t, v) {
      const g = voie(-0.15, 0.3);
      frappe(g, t, v, 0.9);
      const o = onde('sine', frequence(m) * 1.25, t, t + 1, g);
      o.frequency.exponentialRampToValueAtTime(frequence(m), t + 0.06);
      const c = voie(-0.15, 0.2);
      frappe(c, t, v * 0.5, 0.06);
      souffle(t, 0.1, filtre('lowpass', 700, 0.5, c));
    },
    caisse(t, v, d = 0.13) {
      const g = voie(0.15, 0.25);
      frappe(g, t, v, d, 0.002);
      souffle(t, d + 0.02, filtre('bandpass', 2600, 0.5, g));
    },
    cymbale(t, v, d = 2.6, attaque = 0.004) {
      for (const p of [-0.5, 0.5]) {
        const g = voie(p, 0.25);
        frappe(g, t, v, d, attaque);
        souffle(t, d + attaque, filtre('highpass', 5200, 0.6, g));
      }
    },
  };
  return orchestre;
}

/* ---------- Musique finale : « Ce n'est qu'un au revoir » (Auld Lang Syne, air traditionnel) ---------- */
/* mélodie : [note, durée en temps], chacune des deux phrases commence par une levée */
const COUPLET = [
    [60, 1],
    ...[[65, 1.5], [65, 0.5], [65, 1], [69, 1]],
    ...[[67, 1.5], [65, 0.5], [67, 1], [69, 1]],
    ...[[65, 1.5], [65, 0.5], [69, 1], [72, 1]],
    ...[[74, 3], [74, 1]],
    ...[[72, 1.5], [69, 0.5], [69, 1], [65, 1]],
    ...[[67, 1.5], [65, 0.5], [67, 1], [69, 1]],
    ...[[65, 1.5], [62, 0.5], [62, 1], [60, 1]],
    [65, 3],
  ],
  REFRAIN = [
    [74, 1],
    ...[[72, 1.5], [69, 0.5], [69, 1], [65, 1]],
    ...[[67, 1.5], [65, 0.5], [67, 1], [74, 1]],
    ...[[72, 1.5], [69, 0.5], [69, 1], [72, 1]],
    ...[[74, 3], [77, 1]],
    ...[[72, 1.5], [69, 0.5], [69, 1], [65, 1]],
    ...[[67, 1.5], [65, 0.5], [67, 1], [69, 1]],
    ...[[65, 1.5], [62, 0.5], [62, 1], [60, 1]],
    [65, 3],
  ];
/* accords : basse, puis trois voix autour du do central */
const ACCORDS = {
  F: [41, 57, 60, 65],
  F7: [45, 57, 60, 63],
  Dm: [38, 57, 62, 65],
  Gm: [43, 58, 62, 67],
  C: [36, 55, 60, 64],
  C7: [36, 58, 60, 64],
  Bb: [46, 58, 62, 65],
};
/* un accord par demi-mesure */
const HARMONIE_COUPLET = 'F F Gm C7 F F7 Bb Bb F Dm Gm C7 Bb C7 F F'.split(' '),
  HARMONIE_REFRAIN = 'F Dm Gm C7 F F7 Bb Bb F Dm Gm C7 Bb C7 F F'.split(' ');
const TEMPS_FINAL = 0.55, // secondes par temps
  DUREE_MUSIQUE_FINALE = DUREE_FINAL + 72 * TEMPS_FINAL + 7;
/* écrit tout le final dans l'orchestre `o` à partir de `t0` ; minuit tombe DUREE_FINAL secondes plus tard */
function composeFinal(o, t0) {
  const minuit = t0 + DUREE_FINAL,
    /* le tempo s'élargit sur les quatre derniers temps */
    instant = (k) => minuit + TEMPS_FINAL * (k + 0.09 * Math.max(0, k - 63) ** 2);
  /* montée : roulement et gamme, jusqu'à l'explosion */
  for (let i = 0; i < 24; i++) {
    const u = i / 24;
    o.timbale(36, t0 + u * DUREE_FINAL, 0.03 + 0.15 * u * u);
    o.caisse(t0 + u * DUREE_FINAL, 0.02 + 0.13 * u * u, 0.09);
  }
  o.cymbale(t0 + 0.1, 0.13, 0.25, DUREE_FINAL - 0.12);
  [60, 62, 64, 65, 67, 69, 70, 72].forEach((m, i) => {
    const t = t0 + (i / 8) * DUREE_FINAL;
    o.cordes(m, t, DUREE_FINAL / 8, 0.03 + i * 0.006, -0.3);
    o.cordes(m + 12, t, DUREE_FINAL / 8, 0.02 + i * 0.005, 0.3, 4000);
  });
  /* minuit : une mesure de fanfare sur l'accord de fa */
  o.cymbale(minuit, 0.34, 3.4);
  o.timbale(29, minuit, 0.42);
  o.timbale(41, minuit, 0.3);
  for (const m of [53, 60, 65, 69]) o.cuivres(m, minuit, TEMPS_FINAL * 1.4, 0.085, (m - 61) / 20);
  [
    [65, 1.5, 0.5],
    [69, 2, 0.5],
    [72, 2.5, 0.6],
  ].forEach(([m, k, d]) => {
    o.cuivres(m, instant(k), d * TEMPS_FINAL, 0.1, 0.2);
    o.cuivres(m - 12, instant(k), d * TEMPS_FINAL, 0.07, -0.2);
  });
  o.choeur([53, 60, 65, 69], minuit, TEMPS_FINAL * 3, 0.12);
  o.basse(41, minuit, TEMPS_FINAL * 3, 0.1);
  /* les douze coups, un tous les deux temps, sur la tonique */
  for (let i = 0; i < 12; i++) o.bourdon(53, instant(i * 2), i ? 0.15 : 0.24, 0, 0.5);

  const phrase = (melodie, harmonie, depart, refrain) => {
    let k = depart - 1;
    for (const [m, d] of melodie) {
      const t = instant(k),
        duree = (instant(k + d) - t) * 0.94;
      o.cuivres(m, t, duree, refrain ? 0.17 : 0.11, 0.12);
      o.cordes(m + 12, t, duree, refrain ? 0.09 : 0.045, -0.35, refrain ? 4800 : 3400);
      if (refrain) {
        o.cordes(m, t, duree, 0.06, 0.4, 3400);
        o.carillon(m + 24, t, 0.032, 0.35, 0.4);
      } else if (d >= 1) o.celesta(m + 24, t, 0.03, 0.35, 0.4);
      k += d;
    }
    harmonie.forEach((nom, i) => {
      const [grave, ...voix] = ACCORDS[nom],
        debut = depart + i * 2,
        t = instant(debut),
        d = instant(debut + 2) - t;
      voix.forEach((m, j) => o.cordes(m, t, d * 0.97, refrain ? 0.036 : 0.022, (j - 1) * 0.7, 1700));
      o.choeur(refrain ? [...voix, voix[0] + 12] : voix, t, d * 0.96, refrain ? 0.22 : 0.09);
      o.basse(grave, t, d * 0.9, refrain ? 0.09 : 0.065);
      if (refrain) o.cuivres(grave + 12, t, d * 0.85, 0.05, -0.4);
      /* harpe en croches */
      [0, 1, 2, 1].forEach((j, q) =>
        o.harpe(voix[j] + 12, instant(debut + q / 2), 0.035, q % 2 ? 0.5 : -0.5),
      );
      o.timbale(grave < 41 ? grave : grave - 12 < 29 ? grave : grave - 5, t, (i % 2 ? 0.07 : 0.13) * (refrain ? 1.5 : 1));
      if (refrain) {
        /* pas de marche à la caisse claire */
        for (const [q, v] of [
          [0, 0.05],
          [0.5, 0.025],
          [0.75, 0.03],
          [1, 0.09],
          [1.5, 0.03],
        ])
          o.caisse(instant(debut + q), v);
      }
    });
  };
  phrase(COUPLET, HARMONIE_COUPLET, 4, false);
  /* relance vers le refrain */
  for (let i = 0; i < 16; i++) o.caisse(instant(34 + i / 8), 0.02 + i * 0.006, 0.09);
  o.cymbale(instant(34), 0.12, 0.3, TEMPS_FINAL * 2);
  phrase(REFRAIN, HARMONIE_REFRAIN, 36, true);
  o.cymbale(instant(36), 0.26);
  o.cymbale(instant(48), 0.22);
  /* accord final, puis carillon qui se perd dans l'écho */
  const fin = instant(66);
  o.cymbale(fin, 0.28, 3.6);
  o.timbale(29, fin, 0.4);
  o.timbale(41, fin, 0.3);
  for (const m of [53, 60, 65, 69, 72, 77]) o.cuivres(m, fin, 2.4, 0.085, (m - 65) / 24);
  o.choeur([53, 60, 65, 69, 72], fin, 2.6, 0.16);
  o.basse(41, fin, 2.6, 0.11);
  o.bourdon(53, fin, 0.18, 0, 0.6);
  [77, 81, 84, 89, 93, 96].forEach((m, i) => o.carillon(m, fin + 0.3 + i * 0.13, 0.05, i / 5 - 0.5, 0.6));
}
/*
 * Partition du final : liste de notes { t, joue } triée par instant. Les notes sont données à
 * l'orchestre peu à peu, car des milliers de notes branchées d'avance ralentissent tout.
 */
function partitionFinale() {
  const notes = [],
    ecrit =
      (nom, rang) =>
      (...a) =>
        notes.push({
          t: a[rang],
          joue: (o, decalage) => {
            const b = [...a];
            b[rang] += decalage;
            o[nom](...b);
          },
        }),
    papier = { caisse: ecrit('caisse', 0), cymbale: ecrit('cymbale', 0) };
  for (const nom of ['cordes', 'cuivres', 'choeur', 'basse', 'harpe', 'celesta', 'carillon', 'bourdon', 'timbale'])
    papier[nom] = ecrit(nom, 1);
  composeFinal(papier, 0);
  return notes.sort((a, b) => a.t - b.t);
}
