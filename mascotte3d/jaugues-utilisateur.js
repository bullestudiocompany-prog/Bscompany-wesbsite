/* Gestion des jauges de besoins (Faim, Propreté, Sommeil) par utilisateur,
   basée sur le temps écoulé (9h max au niveau 1), l'accélération selon le niveau,
   et le KO uniquement lorsque tous les besoins sont à 0.
   À inclure en module ES : import { ... } from './jauges-utilisateur.js'; */

import { obtenirOuCreerUserId } from './utilisateur-tenue.js';

const JAUGES_PREFIX = 'bsa-jauges';
const PROGRESSION_PREFIX = 'bsa-progression';

// Réglage de base : 9 heures pour passer de 100 à 0 au niveau 1
const DUREE_BASE_HEURES = 9;
const DUREE_BASE_SEC = DUREE_BASE_HEURES * 3600;          // 32 400 secondes
const VITESSE_BASE_PAR_SEC = 100 / DUREE_BASE_SEC;         // ~0.00308642 pt / seconde

// Plus le niveau est élevé, plus les besoins baissent vite (avec plafond)
const PAS_PAR_NIVEAU = 0.08;                               // +8% par niveau au-dessus de 1
const MAX_MULTIPLICATEUR = 3;                               // Maximum 3x plus rapide (3h min)

// Plafond de temps rattrapé à l'ouverture (évite qu'un compte ancien perde tout d'un coup)
const MAX_RATTRAPAGE_SEC = 3600;                            // 1 heure max rattrapée

// XP nécessaire pour passer du niveau N au niveau N + 1
const xpPourNiveauSuivant = niveau => Math.max(100, Math.round(100 * Math.pow(1.2, Math.max(1, niveau) - 1)));

function bornerJauge(valeur, defaut = 80) {
  const n = Number(valeur);
  if (!Number.isFinite(n)) return defaut;
  return Math.max(0, Math.min(100, n));
}

function bornerEntierPositif(valeur, defaut = 0) {
  const n = Number(valeur);
  if (!Number.isFinite(n)) return defaut;
  return Math.max(0, Math.floor(n));
}

export function cleJaugesUtilisateur(uid = obtenirOuCreerUserId()) {
  return `${JAUGES_PREFIX}:${uid}`;
}

export function cleProgressionUtilisateur(uid = obtenirOuCreerUserId()) {
  return `${PROGRESSION_PREFIX}:${uid}`;
}

export function calculerVitesseJaugesParSec(niveau = 1) {
  const niv = Math.max(1, Number(niveau) || 1);
  const mult = Math.min(MAX_MULTIPLICATEUR, 1 + (niv - 1) * PAS_PAR_NIVEAU);
  return VITESSE_BASE_PAR_SEC * mult;
}

export function lireProgressionUtilisateur(uid = obtenirOuCreerUserId()) {
  try {
    const raw = localStorage.getItem(cleProgressionUtilisateur(uid));
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      niveau: Math.max(1, bornerEntierPositif(parsed.niveau, 1)),
      xp: bornerEntierPositif(parsed.xp, 0),
      pieces: bornerEntierPositif(parsed.pieces, 0),
      missionsReussies: bornerEntierPositif(parsed.missionsReussies, 0)
    };
  } catch (_) {
    return { niveau: 1, xp: 0, pieces: 0, missionsReussies: 0 };
  }
}

export function sauverProgressionUtilisateur(prog, uid = obtenirOuCreerUserId()) {
  const propre = {
    niveau: Math.max(1, bornerEntierPositif(prog?.niveau, 1)),
    xp: bornerEntierPositif(prog?.xp, 0),
    pieces: bornerEntierPositif(prog?.pieces, 0),
    missionsReussies: bornerEntierPositif(prog?.missionsReussies, 0)
  };
  try {
    localStorage.setItem(cleProgressionUtilisateur(uid), JSON.stringify(propre));
  } catch (_) {}
  window.dispatchEvent(new CustomEvent('bsa-progression', { detail: { userId: uid, progression: propre } }));
  return propre;
}

function creerJaugesParDefaut(maintenant = Date.now()) {
  return {
    faim: 80,
    proprete: 80,
    sommeil: 80,
    vivante: true,
    majLe: maintenant
  };
}

export function appliquerBaisseTempsAuxJauges(jauges, niveau = 1, maintenant = Date.now()) {
  const refMs = Number.isFinite(Number(jauges?.majLe)) ? Number(jauges.majLe) : maintenant;
  const deltaSec = Math.max(0, (maintenant - refMs) / 1000);
  const deltaUtile = Math.min(MAX_RATTRAPAGE_SEC, deltaSec);

  let faim = bornerJauge(jauges?.faim, 80);
  let proprete = bornerJauge(jauges?.proprete, 80);
  let sommeil = bornerJauge(jauges?.sommeil, 80);
  let vivante = jauges?.vivante !== false;

  if (vivante && deltaUtile > 0) {
    const perte = deltaUtile * calculerVitesseJaugesParSec(niveau);
    faim = bornerJauge(faim - perte, 0);
    proprete = bornerJauge(proprete - perte, 0);
    sommeil = bornerJauge(sommeil - perte, 0);

    // KO uniquement si TOUS les besoins sont tombés à 0
    if (faim <= 0 && proprete <= 0 && sommeil <= 0) {
      vivante = false;
    }
  }

  return {
    faim,
    proprete,
    sommeil,
    vivante,
    majLe: maintenant
  };
}

export function lireJaugesUtilisateur(uid = obtenirOuCreerUserId(), maintenant = Date.now()) {
  const cle = cleJaugesUtilisateur(uid);
  const prog = lireProgressionUtilisateur(uid);
  try {
    const raw = localStorage.getItem(cle);
    const brut = raw ? { ...creerJaugesParDefaut(maintenant), ...JSON.parse(raw) } : creerJaugesParDefaut(maintenant);
    const maj = appliquerBaisseTempsAuxJauges(brut, prog.niveau, maintenant);
    localStorage.setItem(cle, JSON.stringify(maj));
    return maj;
  } catch (_) {
    return creerJaugesParDefaut(maintenant);
  }
}

export function sauverJaugesUtilisateur(jauges, uid = obtenirOuCreerUserId()) {
  const cle = cleJaugesUtilisateur(uid);
  const faim = bornerJauge(jauges?.faim, 80);
  const proprete = bornerJauge(jauges?.proprete, 80);
  const sommeil = bornerJauge(jauges?.sommeil, 80);
  // Si au moins un besoin remonte au-dessus de 0, Bullo redevient vivant
  const vivante = (faim > 0 || proprete > 0 || sommeil > 0) ? true : (jauges?.vivante !== false);

  const propre = {
    faim,
    proprete,
    sommeil,
    vivante,
    majLe: Date.now()
  };

  try {
    localStorage.setItem(cle, JSON.stringify(propre));
  } catch (_) {}

  window.dispatchEvent(new CustomEvent('bsa-jauges', { detail: { userId: uid, jauges: propre } }));
  return propre;
}

/* ---------- Actions sur les jauges (Faim, Nettoyer, Sommeil) ---------- */

export function nourrirUtilisateur(gainFaim = 25, uid = obtenirOuCreerUserId()) {
  const courantes = lireJaugesUtilisateur(uid);
  return sauverJaugesUtilisateur({
    ...courantes,
    faim: courantes.faim + gainFaim
  }, uid);
}

export function nettoyerUtilisateur(gainProprete = 30, uid = obtenirOuCreerUserId()) {
  const courantes = lireJaugesUtilisateur(uid);
  return sauverJaugesUtilisateur({
    ...courantes,
    proprete: courantes.proprete + gainProprete
  }, uid);
}

export function dormirUtilisateur(gainSommeil = 35, uid = obtenirOuCreerUserId()) {
  const courantes = lireJaugesUtilisateur(uid);
  return sauverJaugesUtilisateur({
    ...courantes,
    sommeil: courantes.sommeil + gainSommeil
  }, uid);
}

/* ---------- Missions / Jouer : gain de pièces, XP et passage de niveau ---------- */

export function terminerMissionUtilisateur({
  missionId = 'mission',
  piecesGagnees = 25,
  xpGagne = 40,
  coutEnergie = 0
} = {}, uid = obtenirOuCreerUserId()) {
  const prog = lireProgressionUtilisateur(uid);
  const ancienNiveau = prog.niveau;

  let xp = prog.xp + bornerEntierPositif(xpGagne, 0);
  let niveau = ancienNiveau;

  while (xp >= xpPourNiveauSuivant(niveau)) {
    xp -= xpPourNiveauSuivant(niveau);
    niveau += 1;
  }

  const pieces = prog.pieces + bornerEntierPositif(piecesGagnees, 0);
  const missionsReussies = prog.missionsReussies + 1;

  const nouvelleProg = sauverProgressionUtilisateur({
    niveau,
    xp,
    pieces,
    missionsReussies
  }, uid);

  // Optionnel : si une mission fatigue légèrement Bullo, on applique le coût
  if (coutEnergie > 0) {
    const j = lireJaugesUtilisateur(uid);
    sauverJaugesUtilisateur({
      ...j,
      sommeil: j.sommeil - coutEnergie
    }, uid);
  }

  // Si un ou plusieurs niveaux sont franchis, on émet l'événement pour ton fichier de récompenses dédié
  if (niveau > ancienNiveau) {
    window.dispatchEvent(new CustomEvent('bsa-niveau-atteint', {
      detail: {
        userId: uid,
        missionId,
        ancienNiveau,
        nouveauNiveau: niveau,
        progression: nouvelleProg
      }
    }));
  }

  return {
    progression: nouvelleProg,
    ancienNiveau,
    nouveauNiveau: niveau,
    aMonteNiveau: niveau > ancienNiveau
  };
}
