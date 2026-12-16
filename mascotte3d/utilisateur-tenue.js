/* Gestion de l'identifiant utilisateur et de la tenue 3D par utilisateur
   dans localStorage ('invite' par défaut ou identifiant de compte actif).
   Ne touche pas à Supabase et laisse le catalogue de la boutique commun. */

import { normaliserTenue } from './tenues.js';
import { lireJaugesUtilisateur, lireProgressionUtilisateur } from './jauges-utilisateur.js';

export const CLE_USER_ID = 'bsa-user-id';
const TENUE_PREFIX = 'bsa-tenue';

export function obtenirOuCreerUserId() {
  try {
    const existant = localStorage.getItem(CLE_USER_ID);
    if (existant && existant.trim()) {
      return existant.trim();
    }
    localStorage.setItem(CLE_USER_ID, 'invite');
    return 'invite';
  } catch (_) {
    return 'invite';
  }
}

export function definirUserIdActif(nouvelId) {
  const propre = (nouvelId && String(nouvelId).trim()) ? String(nouvelId).trim() : 'invite';
  try {
    localStorage.setItem(CLE_USER_ID, propre);
  } catch (_) {}

  const tenue = lireTenueUtilisateur(propre);
  const jauges = lireJaugesUtilisateur(propre);
  const progression = lireProgressionUtilisateur(propre);

  window.dispatchEvent(new CustomEvent('bsa-user-change', {
    detail: { userId: propre, tenue, jauges, progression }
  }));
  window.dispatchEvent(new CustomEvent('bsa-tenue', {
    detail: { userId: propre, tenue }
  }));
  window.dispatchEvent(new CustomEvent('bsa-jauges', {
    detail: { userId: propre, jauges }
  }));
  window.dispatchEvent(new CustomEvent('bsa-progression', {
    detail: { userId: propre, progression }
  }));

  return propre;
}

export function deconnecterUtilisateur() {
  return definirUserIdActif('invite');
}

export function cleTenueUtilisateur(uid = obtenirOuCreerUserId()) {
  return `${TENUE_PREFIX}:${uid}`;
}

export function lireTenueUtilisateur(uid = obtenirOuCreerUserId()) {
  try {
    const brut = localStorage.getItem(cleTenueUtilisateur(uid));
    return normaliserTenue(brut || 'aucune');
  } catch (_) {
    return 'aucune';
  }
}

export function sauverTenueUtilisateur(tenue, uid = obtenirOuCreerUserId()) {
  const propre = normaliserTenue(tenue || 'aucune');
  try {
    localStorage.setItem(cleTenueUtilisateur(uid), propre);
  } catch (_) {}

  window.dispatchEvent(new CustomEvent('bsa-tenue', {
    detail: { userId: uid, tenue: propre }
  }));

  return propre;
}
