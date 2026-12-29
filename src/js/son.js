/* ---------- Son : mélange, musique de vol et bruitages ---------- */
/* valse de la course : [accord, mélodie de la mesure en [note, temps]] */
const VALSE = [
  ['F', [[72, 2], [69, 1]]],
  ['F', [[72, 1], [77, 1], [76, 1]]],
  ['Gm', [[74, 2], [70, 1]]],
  ['C7', [[74, 1], [72, 1], [70, 1]]],
  ['Gm', [[70, 2], [67, 1]]],
  ['C7', [[70, 1], [76, 1], [74, 1]]],
  ['F', [[72, 3]]],
  ['F7', [[72, 1], [74, 1], [75, 1]]],
  ['Bb', [[77, 2], [74, 1]]],
  ['Gm', [[77, 1], [74, 1], [70, 1]]],
  ['F', [[72, 2], [69, 1]]],
  ['Dm', [[69, 1], [72, 1], [74, 1]]],
  ['Gm', [[74, 2], [70, 1]]],
  ['C7', [[72, 1], [70, 1], [67, 1]]],
  ['F', [[65, 3]]],
  ['C7', [[67, 1], [70, 1], [72, 1]]],
];
const son = (() => {
  const VOLUME = MOBILE ? 1.5 : 0.8; // les haut-parleurs de téléphone sont faibles
  let audio = null,
    general,
    musiques,
    effets,
    joueurs, // orchestre de la musique
    bruiteur, // orchestre des bruitages
    vent,
    filtreVent,
    grondement,
    bruit,
    muet = false,
    morceau = null,
    mesure = 0,
    prochaineMesure = 0,
    musiqueFinale = null, // préparée pendant la partie
    lectureFinale = null,
    enDirect = null, // notes du final à jouer en direct s'il n'est pas prêt
    dernierBoum = 0;
  const siActif =
    (action) =>
    (...a) => {
      if (audio && audio.state === 'running')
        try {
          action(audio.currentTime + 0.005, ...a);
        } catch (e) {}
    };
  /* sur iPhone, seul le type « playback » reste audible quand le téléphone est en silencieux */
  const regleSession = () => {
    try {
      if (navigator.audioSession) navigator.audioSession.type = muet ? 'ambient' : 'playback';
    } catch (e) {}
  };
  const gainVers = (v, vers) => {
    const g = audio.createGain();
    g.gain.value = v;
    g.connect(vers);
    return g;
  };
  /* calcule la musique finale à l'avance, hors du temps réel, pour ne pas gêner l'image */
  async function prepareFinal() {
    const Contexte = window.OfflineAudioContext || window.webkitOfflineAudioContext,
      cadence = 32000,
      ctx = new Contexte(2, Math.ceil(DUREE_MUSIQUE_FINALE * cadence), cadence),
      /* saturation douce : plus de puissance, sans jamais écrêter */
      puissance = ctx.createGain(),
      saturation = ctx.createWaveShaper(),
      orchestre = creeOrchestre(ctx, puissance, creeBruit(ctx), 2.8),
      notes = partitionFinale(),
      PAS = 0.5;
    puissance.gain.value = 0.5;
    saturation.curve = Float32Array.from({ length: 1025 }, (_, i) => 0.95 * Math.tanh((i / 512 - 1) * 2.4));
    puissance.connect(saturation).connect(ctx.destination);
    const donne = (jusqua) => {
      while (notes.length && notes[0].t < jusqua) notes.shift().joue(orchestre, 0);
    };
    donne(PAS * 2);
    for (let t = PAS; t < DUREE_MUSIQUE_FINALE - PAS; t += PAS)
      ctx.suspend(t).then(() => {
        donne(t + PAS * 2);
        ctx.resume();
      });
    const tampon = await ctx.startRendering();
    musiqueFinale = tampon;
    return tampon;
  }
  function arreteFinal() {
    if (!lectureFinale) return;
    const { source, gain } = lectureFinale;
    lectureFinale = enDirect = null;
    source.onended = null;
    gain.gain.setTargetAtTime(0, audio.currentTime, 0.12);
    source.stop(audio.currentTime + 0.8);
  }
  /* une mesure de valse ; `elan` va de 0 à 1 et ajoute des instruments */
  function joueValse(t, temps1, elan, montee) {
    const [nom, melodie] = VALSE[mesure % 16],
      [grave, ...voix] = ACCORDS[nom],
      o = joueurs;
    o.basse(grave, t, temps1 * 0.8, 0.11);
    for (const k of [1, 2])
      voix.forEach((m, j) => o.harpe(m, t + k * temps1, 0.045, (j - 1) * 0.4));
    let k = 0;
    for (const [m, d] of melodie) {
      o.celesta(m + 12, t + k * temps1, 0.075, 0.2, 0.35);
      if (elan > 0.45 || mesure >= 16) o.cordes(m, t + k * temps1, d * temps1 * 0.9, 0.022, -0.3, 2400);
      k += d;
    }
    voix.forEach((m, j) => o.cordes(m, t, temps1 * 2.9, 0.008 + 0.01 * elan, (j - 1) * 0.6, 1200, 0.2));
    if (elan > 0.7 || montee) for (const q of [0, 1, 2]) o.caisse(t + q * temps1, q ? 0.018 : 0.035, 0.06);
    if (montee) {
      o.timbale(grave < 41 ? grave : grave - 5, t, 0.22);
      voix.forEach((m) => o.cuivres(m, t, temps1 * 1.6, 0.022, 0.3));
    }
  }
  /* reprise douce à la boîte à musique, pendant le bilan */
  const BOITE = [...COUPLET, ...REFRAIN];
  function joueBoite(t) {
    const [m, d] = BOITE[mesure % BOITE.length];
    joueurs.celesta(m + 12, t, 0.09, 0.15, 0.5);
    if (d >= 1) joueurs.harpe(m - 12, t, 0.035, -0.3);
    return d * 0.62;
  }
  return {
    init() {
      regleSession();
      try {
        if (!audio) {
          audio = new (window.AudioContext || webkitAudioContext)();
          const limiteur = audio.createDynamicsCompressor();
          limiteur.threshold.value = -10;
          limiteur.knee.value = 8;
          limiteur.ratio.value = 8;
          limiteur.attack.value = 0.004;
          limiteur.release.value = 0.2;
          limiteur.connect(audio.destination);
          general = gainVers(muet ? 0 : VOLUME, limiteur);
          musiques = gainVers(0.9, general);
          effets = gainVers(0.8, general);
          bruit = creeBruit(audio);
          const echo = MOBILE ? 1.5 : 2.4;
          joueurs = creeOrchestre(audio, musiques, bruit, echo);
          bruiteur = creeOrchestre(audio, effets, bruit, echo);
          /* vent, et grondement grave du moteur */
          vent = gainVers(0, effets);
          filtreVent = bruiteur.filtre('bandpass', 500, 0.8, vent);
          grondement = gainVers(0, effets);
          const source = audio.createBufferSource();
          source.buffer = bruit;
          source.loop = true;
          source.connect(filtreVent);
          source.connect(bruiteur.filtre('lowpass', 130, 1.5, grondement));
          source.start();
          setTimeout(() => prepareFinal().catch(() => {}), 1500);
        }
        this.reveille();
      } catch (e) {
        audio = null;
      }
    },
    /* un appel, un verrouillage ou un changement d'application interrompt le son : à relancer */
    reveille() {
      if (audio && audio.state !== 'running') audio.resume().catch(() => {});
    },
    endort() {
      if (audio && audio.state === 'running') audio.suspend().catch(() => {});
    },
    muet(v) {
      muet = v;
      if (audio) regleSession();
      if (audio) general.gain.setTargetAtTime(v ? 0 : VOLUME, audio.currentTime, 0.03);
    },
    vent(v, turbo) {
      if (!audio) return;
      const t = audio.currentTime;
      vent.gain.setTargetAtTime(v ? 0.045 + (turbo ? 0.08 : 0) : 0, t, 0.12);
      grondement.gain.setTargetAtTime(v ? 0.16 + (turbo ? 0.3 : 0) : 0, t, 0.1);
      filtreVent.frequency.setTargetAtTime(400 + v * 9 + (turbo ? 700 : 0), t, 0.12);
    },
    /* m : 'valse', 'boite' ou null ; `reprise` continue où la musique s'était arrêtée */
    musique(m, reprise) {
      morceau = m;
      if (m && !reprise) mesure = 0;
      if (!audio) return;
      arreteFinal();
      effets.gain.setTargetAtTime(0.8, audio.currentTime, 0.2);
      prochaineMesure = audio.currentTime + 0.1;
    },
    /* musique de la victoire : minuit y tombe DUREE_FINAL secondes après l'appel */
    finale: siActif((t) => {
      arreteFinal();
      morceau = null;
      /* les explosions passent derrière la musique */
      effets.gain.setTargetAtTime(0.42, t + DUREE_FINAL + 1, 0.8);
      const gain = gainVers(1, musiques);
      let source;
      if (musiqueFinale) {
        source = audio.createBufferSource();
        source.buffer = musiqueFinale;
      } else {
        /* pas encore prête (partie très courte) : jouée en direct */
        gain.gain.value = 0.6;
        source = audio.createBufferSource();
        source.buffer = audio.createBuffer(1, Math.ceil(DUREE_MUSIQUE_FINALE * audio.sampleRate), audio.sampleRate);
        enDirect = { notes: partitionFinale(), orchestre: creeOrchestre(audio, gain, bruit, 1.5), debut: t };
      }
      source.connect(gain);
      source.start(t);
      lectureFinale = { source, gain };
      source.onended = () => {
        lectureFinale = enDirect = null;
        morceau = 'boite';
        mesure = 0;
        prochaineMesure = audio.currentTime + 0.4;
      };
    }),
    bat(vite, montee) {
      if (!audio || audio.state !== 'running') return;
      if (enDirect) {
        const { notes, orchestre, debut } = enDirect;
        while (notes.length && debut + notes[0].t < audio.currentTime + 0.25) {
          const note = notes.shift();
          if (debut + note.t > audio.currentTime - 0.1) note.joue(orchestre, debut);
        }
      }
      if (!morceau) return;
      if (prochaineMesure < audio.currentTime - 0.1) prochaineMesure = audio.currentTime + 0.02;
      while (prochaineMesure < audio.currentTime + 0.2) {
        if (morceau === 'valse') {
          const temps1 = montee ? 0.21 : 0.3 - vite * 0.07;
          joueValse(prochaineMesure, temps1, montee ? 1 : vite, montee);
          prochaineMesure += temps1 * 3;
        } else prochaineMesure += joueBoite(prochaineMesure);
        mesure++;
      }
    },
    etin: siActif((t, n) =>
      bruiteur.celesta(77 + [0, 2, 4, 7, 9, 12, 14, 16][n % 8], t, 0.11, (n % 2) * 0.5 - 0.25, 0.3, 0.6),
    ),
    /* anneau ou étage franchi : accord égrené, de plus en plus haut */
    cloche: siActif((t, n = 0) => {
      const m = 65 + [0, 2, 4, 5, 7, 9, 10, 12, 14, 16, 17, 19, 21][borne(n, 0, 12)];
      bruiteur.carillon(m, t, 0.16, 0, 0.4);
      [4, 7, 12].forEach((k, i) => bruiteur.celesta(m + k, t + 0.05 * (i + 1), 0.07, i * 0.35 - 0.35, 0.4));
    }),
    /* un coup de minuit, au bourdon */
    minuit: siActif((t) => bruiteur.bourdon(50, t, 0.32, 0, 0.6)),
    choc: siActif((t) => {
      const o = bruiteur,
        g = o.voie(0, 0.3),
        c = o.voie(0, 0.3);
      o.frappe(g, t, 0.7, 0.45);
      o.onde('sine', 130, t, t + 0.5, g).frequency.exponentialRampToValueAtTime(36, t + 0.35);
      o.frappe(c, t, 0.45, 0.35);
      const f = o.filtre('lowpass', 2400, 0.7, c);
      f.frequency.exponentialRampToValueAtTime(200, t + 0.35);
      o.souffle(t, 0.45, f);
    }),
    /* mèche éteinte : grésillement mouillé et quatre notes qui retombent */
    eteint: siActif((t) => {
      const o = bruiteur,
        g = o.voie(0, 0.3);
      o.frappe(g, t, 0.3, 1.5, 0.02);
      const f = o.filtre('bandpass', 5200, 0.7, g);
      f.frequency.exponentialRampToValueAtTime(500, t + 1.5);
      o.souffle(t, 1.6, f);
      [72, 71, 70, 65].forEach((m, i) => {
        o.celesta(m, t + 0.6 + i * 0.36, 0.13, 0, 0.5, i > 2 ? 1.8 : 1);
        o.harpe(m - 12, t + 0.6 + i * 0.36, 0.06);
      });
    }),
    pop: siActif((t) => {
      const o = bruiteur,
        g = o.voie(0, 0.3),
        c = o.voie(0, 0.2);
      o.frappe(g, t, 0.35, 0.11, 0.002);
      o.onde('sine', 300, t, t + 0.15, g).frequency.exponentialRampToValueAtTime(950, t + 0.07);
      o.frappe(c, t + 0.02, 0.1, 0.45);
      o.souffle(t + 0.02, 0.5, o.filtre('highpass', 5000, 0.5, c));
    }),
    /* explosion de rayon r : plus elle est loin, plus elle est sourde et tardive */
    boum: siActif((t, r, x = 0, z = camera.position.z - 200) => {
      if (t - dernierBoum < 0.07) return;
      dernierBoum = t;
      const o = bruiteur,
        distance = Math.max(20, Math.hypot(x - camera.position.x, z - camera.position.z)),
        p = borne(((x - camera.position.x) / distance) * 1.3, -0.85, 0.85),
        d = t + borne(distance / 1500, 0, 0.35),
        v = borne(r / 110, 0.05, 0.6) * borne(260 / distance, 0.35, 1),
        coup = o.voie(p, 0.45),
        corps = o.voie(p, 0.6);
      o.frappe(coup, d, v, 0.55, 0.003);
      o.onde('sine', 105, d, d + 0.6, coup).frequency.exponentialRampToValueAtTime(34, d + 0.3);
      o.frappe(corps, d, v * 0.8, 0.9 + r / 90, 0.004);
      const f = o.filtre('lowpass', borne(150000 / distance, 350, 1800), 0.3, corps);
      f.frequency.exponentialRampToValueAtTime(110, d + 0.9);
      o.souffle(d, 1 + r / 90, f);
      if (r > 30) {
        /* crépitement des étincelles qui retombent */
        const pluie = o.voie(p, 0.3),
          aigu = o.filtre('highpass', 4500, 0.5, pluie);
        for (let i = 0; i < 9; i++) {
          const q = d + 0.45 + Math.random() * 1.1;
          pluie.gain.setValueAtTime(v * hasard(0.06, 0.2), q);
          pluie.gain.setTargetAtTime(0, q, 0.012);
        }
        o.souffle(d + 0.4, 1.4, aigu);
      }
    }),
    /* pour les essais */
    prepareFinal,
    etat: () => ({ audio, morceau, mesure, pret: !!musiqueFinale, final: !!lectureFinale }),
  };
})();
