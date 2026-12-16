const USER_ID_KEY = 'bsa-user-id';
const TENUE_PREFIX = 'bsa-tenue';

export function obtenirOuCreerUserId() {
  try {
    let uid = localStorage.getItem(USER_ID_KEY);
    if (!uid) {
      uid = 'invite';
      localStorage.setItem(USER_ID_KEY, uid);
    }
    return uid;
  } catch (_) {
    return 'invite';
  }
}

export function definirUserIdActif(nouvelId) {
  const propre = String(nouvelId || '').trim();
  if (!propre) return deconnecterUtilisateur();
  try {
    localStorage.setItem(USER_ID_KEY, propre);
  } catch (_) {}
  window.dispatchEvent(new CustomEvent('bsa-user-change', { detail: { userId: propre } }));
  window.dispatchEvent(new CustomEvent('bsa-tenue', {
    detail: { userId: propre, tenue: lireTenueUtilisateur(propre) }
  }));
  return propre;
}

export function deconnecterUtilisateur() {
  try {
    localStorage.setItem(USER_ID_KEY, 'invite');
  } catch (_) {}
  const tenueInvite = lireTenueUtilisateur('invite');
  window.dispatchEvent(new CustomEvent('bsa-user-change', { detail: { userId: 'invite' } }));
  window.dispatchEvent(new CustomEvent('bsa-tenue', {
    detail: { userId: 'invite', tenue: tenueInvite }
  }));
  return 'invite';
}

export function cleTenueUtilisateur(uid = obtenirOuCreerUserId()) {
  return `${TENUE_PREFIX}:${uid}`;
}

export function lireTenueUtilisateur(uid = obtenirOuCreerUserId()) {
  try {
    return localStorage.getItem(cleTenueUtilisateur(uid)) || null;
  } catch (_) {
    return null;
  }
}

export function sauverTenueUtilisateur(tenue, uid = obtenirOuCreerUserId()) {
  const cle = cleTenueUtilisateur(uid);
  try {
    if (tenue) localStorage.setItem(cle, tenue);
    else localStorage.removeItem(cle);
  } catch (_) {}
  window.dispatchEvent(new CustomEvent('bsa-tenue', { detail: { userId: uid, tenue } }));
}
