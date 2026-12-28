/* ---------- Affichage pendant la partie ---------- */
let heureAffichee = '',
  scoreAffiche = -1;
function afficheHud(heure) {
  const secondes = Math.floor(heure),
    texte = [((secondes / 3600) | 0) % 24, ((secondes / 60) | 0) % 60, secondes % 60]
      .map((n) => String(n).padStart(2, '0'))
      .join(':');
  if (texte !== heureAffichee) {
    heureAffichee = texte;
    $('heure').innerHTML = [...texte]
      .map((c) => `<span${c === ':' ? ' class="p"' : ''}>${c}</span>`)
      .join('');
    $('heure').className = DUREE - partie.t <= 10 ? 'vite' : '';
  }
  if (scoreAffiche !== partie.score) {
    scoreAffiche = partie.score;
    $('score').textContent = nombre(partie.score);
  }
  $('mult').textContent = '×' + partie.mult;
  [...$('vies').children].forEach((v, i) => (v.className = i < partie.vies ? '' : 'x'));
  $('jauge').querySelector('i').style.transform = `scaleX(${partie.jauge / 100})`;
  const reperes = $('piste').children;
  if (partie.montee) {
    /* la vraie tour mesure 330 m */
    const fait = borne(partie.y / Y_SOMMET, 0, 1);
    reperes[1].style.left = fait * 100 + '%';
    $('avance').textContent = 'Vers le sommet';
    $('avance').style.color = '';
    $('reste').textContent = nombre(330 * (1 - fait)) + ' m';
    return;
  }
  reperes[1].style.left = borne((partie.d / LONGUEUR) * 100, 0, 100) + '%';
  reperes[0].style.left = borne((partie.t / DUREE) * 100, 0, 100) + '%';
  const ecart = (partie.d / LONGUEUR) * DUREE - partie.t;
  $('avance').textContent = ecart >= 0 ? 'En avance sur minuit' : 'En retard sur minuit';
  $('avance').style.color = ecart >= 0 ? '' : '#ff9b85';
  $('reste').textContent = nombre(Math.max(0, LONGUEUR - partie.d) / 2) + ' m';
}
