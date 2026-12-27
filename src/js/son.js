/* ---------- Son (synthèse) ---------- */
const son = (() => {
  let audio = null,
    sortie,
    vent,
    filtreVent,
    bruit,
    muet = false,
    morceau = null,
    numeroNote = 0,
    prochaineNote = 0;
  const frequence = (m) => 440 * 2 ** ((m - 69) / 12);
  function joueNote(hauteurNote, t, duree, volume, type = 'sine', attaque = 0.005) {
    const oscillateur = audio.createOscillator(),
      gain = audio.createGain();
    oscillateur.type = type;
    oscillateur.frequency.value = hauteurNote;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + attaque);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    oscillateur.connect(gain).connect(sortie);
    oscillateur.start(t);
    oscillateur.stop(t + duree + 0.05);
    return oscillateur;
  }
  function souffle(t, duree, volume, coupure, type = 'lowpass') {
    const source = audio.createBufferSource(),
      gain = audio.createGain(),
      filtre = audio.createBiquadFilter();
    source.buffer = bruit;
    filtre.type = type;
    filtre.frequency.setValueAtTime(coupure, t);
    filtre.frequency.exponentialRampToValueAtTime(Math.max(60, coupure * 0.2), t + duree);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    source.connect(filtre).connect(gain).connect(sortie);
    source.start(t, Math.random());
    source.stop(t + duree);
  }
  const siActif =
    (action) =>
    (...a) => {
      if (audio && audio.state === 'running')
        try {
          action(audio.currentTime, ...a);
        } catch (e) {}
    };
  const valse = [
    [53, 69, 72],
    [48, 67, 72],
    [50, 65, 69],
    [46, 65, 70],
    [53, 69, 72],
    [48, 64, 70],
    [46, 62, 65],
    [48, 64, 67],
  ];
  const auld = [
    [60, 1],
    [65, 1.5],
    [65, 0.5],
    [65, 1],
    [69, 1],
    [67, 1.5],
    [65, 0.5],
    [67, 1],
    [69, 1],
    [65, 1.5],
    [65, 0.5],
    [69, 1],
    [72, 1],
    [74, 3],
    [74, 1],
    [72, 1.5],
    [69, 0.5],
    [69, 1],
    [65, 1],
    [67, 1.5],
    [65, 0.5],
    [67, 1],
    [69, 1],
    [65, 1.5],
    [62, 0.5],
    [62, 1],
    [60, 1],
    [65, 3],
  ];
  return {
    init() {
      try {
        if (!audio) {
          audio = new (window.AudioContext || webkitAudioContext)();
          sortie = audio.createGain();
          sortie.gain.value = muet ? 0 : 0.7;
          const k = audio.createDynamicsCompressor();
          sortie.connect(k).connect(audio.destination);
          bruit = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
          const b = bruit.getChannelData(0);
          for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
          const source = audio.createBufferSource();
          source.buffer = bruit;
          source.loop = true;
          filtreVent = audio.createBiquadFilter();
          filtreVent.type = 'bandpass';
          filtreVent.frequency.value = 500;
          vent = audio.createGain();
          vent.gain.value = 0;
          source.connect(filtreVent).connect(vent).connect(sortie);
          source.start();
        }
        audio.resume();
      } catch (e) {
        audio = null;
      }
    },
    muet(v) {
      muet = v;
      if (audio) sortie.gain.value = v ? 0 : 0.7;
    },
    vent(v, turbo) {
      if (audio) {
        vent.gain.setTargetAtTime(v ? 0.05 + (turbo ? 0.09 : 0) : 0, audio.currentTime, 0.12);
        filtreVent.frequency.setTargetAtTime(
          400 + v * 9 + (turbo ? 700 : 0),
          audio.currentTime,
          0.12,
        );
      }
    },
    musique(m) {
      morceau = m;
      numeroNote = 0;
      prochaineNote = audio ? audio.currentTime + 0.1 : 0;
    },
    bat(vite) {
      if (!audio || !morceau || audio.state !== 'running') return;
      if (prochaineNote < audio.currentTime - 0.5) prochaineNote = audio.currentTime;
      while (prochaineNote < audio.currentTime + 0.15) {
        if (morceau === 'valse') {
          const a = valse[((numeroNote / 3) | 0) % 8],
            k = numeroNote % 3;
          if (!k) {
            joueNote(frequence(a[0] - 12), prochaineNote, 0.5, 0.16, 'triangle');
          } else {
            joueNote(frequence(a[1]), prochaineNote, 0.16, 0.05, 'triangle');
            joueNote(frequence(a[2]), prochaineNote, 0.16, 0.05, 'triangle');
          }
          if (numeroNote % 6 < 5)
            joueNote(
              frequence([a[2] + 12, a[1] + 12, a[2] + 12, a[0] + 24, a[1] + 12][numeroNote % 6]),
              prochaineNote,
              0.3,
              0.028,
            );
          prochaineNote += 0.27 - vite * 0.07;
        } else {
          const [n, l] = auld[numeroNote % auld.length];
          joueNote(frequence(n + 12), prochaineNote, l * 0.5 + 0.5, 0.13);
          joueNote(frequence(n), prochaineNote, l * 0.5 + 0.3, 0.07, 'triangle');
          if (l >= 1) joueNote(frequence(n - 12), prochaineNote, 0.6, 0.05, 'triangle');
          prochaineNote += l * 0.46;
        }
        numeroNote++;
      }
    },
    etin: siActif((t, n) =>
      joueNote(frequence(77 + [0, 2, 4, 7, 9, 12, 14, 16][n % 8]), t, 0.22, 0.09),
    ),
    cloche: siActif((t, n = 0) =>
      [
        [1, 0.2],
        [2.01, 0.12],
        [2.76, 0.09],
        [5.4, 0.04],
      ].forEach(([k, v]) => joueNote(frequence(60 + n) * k, t, 2.2 / k + 0.4, v)),
    ),
    choc: siActif((t) => {
      souffle(t, 0.4, 0.6, 900);
      const oscillateur = joueNote(120, t, 0.4, 0.4);
      oscillateur.frequency.exponentialRampToValueAtTime(40, t + 0.35);
    }),
    pop: siActif((t) => {
      const oscillateur = joueNote(320, t, 0.1, 0.3);
      oscillateur.frequency.exponentialRampToValueAtTime(900, t + 0.07);
      souffle(t + 0.02, 0.35, 0.12, 5000, 'highpass');
    }),
    boum: siActif((t, r) => {
      souffle(t + 0.05, 1.1, borne(r / 110, 0.03, 0.4), r > 25 ? 500 : 260);
      if (r > 30)
        for (let i = 0; i < 7; i++)
          souffle(t + 0.5 + Math.random() * 0.9, 0.05, 0.05, 6000, 'highpass');
    }),
  };
})();
