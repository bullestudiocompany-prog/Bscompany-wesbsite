/* Connexion du gameplay aux jauges, à la progression et aux tenues
   par utilisateur actif ('invite' ou compte), sans toucher à Supabase. */

import { obtenirOuCreerUserId } from '../mascotte3d/utilisateur-tenue.js';
import {
  lireJaugesUtilisateur,
  lireProgressionUtilisateur,
  nourrirUtilisateur,
  nettoyerUtilisateur,
  dormirUtilisateur,
  terminerMissionUtilisateur
} from '../mascotte3d/jauges-utilisateur.js';

export const etat = {
  faim: 80,
  proprete: 80,
  sommeil: 80,
  vivante: true,
  niveau: 1,
  xp: 0,
  pieces: 0
};

export function maj(etatCourant = etat) {
  const elFaim = document.getElementById('val-faim');
  const elProprete = document.getElementById('val-proprete');
  const elSommeil = document.getElementById('val-sommeil');
  const elNiveau = document.getElementById('val-niveau');
  const elPieces = document.getElementById('val-pieces');

  if (elFaim) elFaim.textContent = `${Math.round(etatCourant.faim)}%`;
  if (elProprete) elProprete.textContent = `${Math.round(etatCourant.proprete)}%`;
  if (elSommeil) elSommeil.textContent = `${Math.round(etatCourant.sommeil)}%`;
  if (elNiveau) elNiveau.textContent = `Niv. ${etatCourant.niveau}`;
  if (elPieces) elPieces.textContent = `${etatCourant.pieces}`;

  window.dispatchEvent(new CustomEvent('bsa-etat-maj', { detail: { etat: etatCourant } }));
}

export function synchroniserEtatUtilisateur(uid = obtenirOuCreerUserId()) {
  const jauges = lireJaugesUtilisateur(uid);
  const prog = lireProgressionUtilisateur(uid);

  // Met à jour l'objet etat utilisé par la scène 3D et l'interface
  Object.assign(etat, {
    faim: jauges.faim,
    proprete: jauges.proprete,
    sommeil: jauges.sommeil,
    vivante: jauges.vivante,
    niveau: prog.niveau,
    xp: prog.xp,
    pieces: prog.pieces
  });

  if (typeof maj === 'function') {
    maj(etat);
  }

  return etat;
}

// Quand l'utilisateur nourrit, nettoie, dort ou termine une mission :
export function actionNourrir(gainFaim = 25) {
  nourrirUtilisateur(gainFaim, obtenirOuCreerUserId());
  synchroniserEtatUtilisateur();
}

export function actionNettoyer(gainProprete = 30) {
  nettoyerUtilisateur(gainProprete, obtenirOuCreerUserId());
  synchroniserEtatUtilisateur();
}

export function actionDormir(gainSommeil = 35) {
  dormirUtilisateur(gainSommeil, obtenirOuCreerUserId());
  synchroniserEtatUtilisateur();
}

export function actionFinMission(missionId, piecesGagnees = 25, xpGagne = 40) {
  const res = terminerMissionUtilisateur({ missionId, piecesGagnees, xpGagne }, obtenirOuCreerUserId());
  synchroniserEtatUtilisateur();
  return res;
}

// Suivre automatiquement les changements de compte / déconnexion / mise à jour des jauges
window.addEventListener('bsa-user-change', () => synchroniserEtatUtilisateur());
window.addEventListener('bsa-jauges', () => synchroniserEtatUtilisateur());
window.addEventListener('bsa-progression', () => synchroniserEtatUtilisateur());

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => synchroniserEtatUtilisateur(), { once: true });
} else {
  synchroniserEtatUtilisateur();
}
