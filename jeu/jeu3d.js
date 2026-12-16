/* Connexion du gameplay 3D aux jauges, à la progression et aux tenues
   par utilisateur actif ('invite' ou compte), sans toucher à Supabase. */

import {
  obtenirOuCreerUserId,
  lireTenueUtilisateur,
  sauverTenueUtilisateur
} from '../mascotte3d/utilisateur-tenue.js';

import {
  lireJaugesUtilisateur,
  lireProgressionUtilisateur,
  nourrirUtilisateur,
  nettoyerUtilisateur,
  dormirUtilisateur,
  terminerMissionUtilisateur
} from '../mascotte3d/jauges-utilisateur.js';

export const etat = {
  userId: obtenirOuCreerUserId(),
  tenue: lireTenueUtilisateur(),
  faim: 80,
  proprete: 80,
  sommeil: 80,
  vivante: true,
  niveau: 1,
  xp: 0,
  pieces: 0
};

function mettreAJourAffichageJauges(etatCourant) {
  const elFaimVal = document.getElementById('val-faim');
  const elPropreteVal = document.getElementById('val-proprete');
  const elSommeilVal = document.getElementById('val-sommeil');
  const elNiveauVal = document.getElementById('val-niveau');
  const elPiecesVal = document.getElementById('val-pieces');

  const elBarreFaim = document.getElementById('barre-faim');
  const elBarreProprete = document.getElementById('barre-proprete');
  const elBarreSommeil = document.getElementById('barre-sommeil');

  const faimArr = Math.round(etatCourant.faim);
  const propreteArr = Math.round(etatCourant.proprete);
  const sommeilArr = Math.round(etatCourant.sommeil);

  if (elFaimVal) elFaimVal.textContent = `${faimArr}%`;
  if (elPropreteVal) elPropreteVal.textContent = `${propreteArr}%`;
  if (elSommeilVal) elSommeilVal.textContent = `${sommeilArr}%`;
  if (elNiveauVal) elNiveauVal.textContent = `Niv. ${etatCourant.niveau}`;
  if (elPiecesVal) elPiecesVal.textContent = `${etatCourant.pieces}`;

  if (elBarreFaim) elBarreFaim.style.width = `${faimArr}%`;
  if (elBarreProprete) elBarreProprete.style.width = `${propreteArr}%`;
  if (elBarreSommeil) elBarreSommeil.style.width = `${sommeilArr}%`;
}

export function maj(etatCourant = etat) {
  mettreAJourAffichageJauges(etatCourant);
  window.dispatchEvent(new CustomEvent('bsa-etat-maj', { detail: { etat: etatCourant } }));
}

export function synchroniserEtatUtilisateur(uid = obtenirOuCreerUserId()) {
  const jauges = lireJaugesUtilisateur(uid);
  const prog = lireProgressionUtilisateur(uid);
  const tenue = lireTenueUtilisateur(uid);

  etat.userId = uid;
  etat.tenue = tenue;
  etat.faim = jauges.faim;
  etat.proprete = jauges.proprete;
  etat.sommeil = jauges.sommeil;
  etat.vivante = jauges.vivante;
  etat.niveau = prog.niveau;
  etat.xp = prog.xp;
  etat.pieces = prog.pieces;

  maj(etat);
  return etat;
}

/* ---------- Actions sur les besoins ---------- */

export function nourrir(gainFaim = 25) {
  const uid = obtenirOuCreerUserId();
  nourrirUtilisateur(gainFaim, uid);
  return synchroniserEtatUtilisateur(uid);
}

export function nettoyer(gainProprete = 30) {
  const uid = obtenirOuCreerUserId();
  nettoyerUtilisateur(gainProprete, uid);
  return synchroniserEtatUtilisateur(uid);
}

export function dormir(gainSommeil = 35) {
  const uid = obtenirOuCreerUserId();
  dormirUtilisateur(gainSommeil, uid);
  return synchroniserEtatUtilisateur(uid);
}

export function equiperTenue(nomTenue) {
  const uid = obtenirOuCreerUserId();
  sauverTenueUtilisateur(nomTenue, uid);
  return synchroniserEtatUtilisateur(uid);
}

/* ---------- Bouton "Jouer" & mission accomplie ---------- */

export function validerMissionChoisie({
  missionId = 'mission-libre',
  piecesGagnees = 25,
  xpGagne = 40,
  coutEnergie = 0
} = {}) {
  const uid = obtenirOuCreerUserId();
  const resultat = terminerMissionUtilisateur({
    missionId,
    piecesGagnees,
    xpGagne,
    coutEnergie
  }, uid);

  synchroniserEtatUtilisateur(uid);
  return resultat;
}

/* ---------- Initialisation et écoute des événements ---------- */

function initialiserJeu3D() {
  synchroniserEtatUtilisateur();

  // Rafraîchit régulièrement la baisse par seconde (9h max au niveau 1, accélérée selon le niveau)
  setInterval(() => {
    synchroniserEtatUtilisateur(obtenirOuCreerUserId());
  }, 5000);

  window.addEventListener('bsa-user-change', e => {
    synchroniserEtatUtilisateur(e.detail?.userId || obtenirOuCreerUserId());
  });
  window.addEventListener('bsa-jauges', e => {
    if (!e.detail?.userId || e.detail.userId === obtenirOuCreerUserId()) {
      synchroniserEtatUtilisateur(obtenirOuCreerUserId());
    }
  });
  window.addEventListener('bsa-progression', e => {
    if (!e.detail?.userId || e.detail.userId === obtenirOuCreerUserId()) {
      synchroniserEtatUtilisateur(obtenirOuCreerUserId());
    }
  });
  window.addEventListener('bsa-tenue', e => {
    if (!e.detail?.userId || e.detail.userId === obtenirOuCreerUserId()) {
      synchroniserEtatUtilisateur(obtenirOuCreerUserId());
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialiserJeu3D, { once: true });
} else {
  initialiserJeu3D();
}
