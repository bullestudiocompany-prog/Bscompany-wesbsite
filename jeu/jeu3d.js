/* Scène 3D du jeu Bullo + connexion aux jauges, à la progression et aux tenues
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

export function creerScene(canvas) {
  let mascotteApi = null;
  let etatCourant = null;

  // Tentative de connexion avec mascotte3d/mascotte3d.js si disponible
  import('../mascotte3d/mascotte3d.js')
    .then(mod => {
      if (typeof mod.creerMascotte3D === 'function') {
        mascotteApi = mod.creerMascotte3D(canvas);
      } else if (typeof mod.initialiserMascotte3D === 'function') {
        mascotteApi = mod.initialiserMascotte3D(canvas);
      }
      if (etatCourant) {
        appliquerEtatVisuel(etatCourant);
      }
    })
    .catch(() => {
      // Secours léger sur le canvas si mascotte3d.js n'expose pas de constructeur
      dessinerSecours(canvas, etatCourant);
    });

  function dessinerSecours(cvs, e) {
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const w = (cvs.width = cvs.clientWidth || window.innerWidth);
    const h = (cvs.height = cvs.clientHeight || window.innerHeight);
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h * 0.56;
    const rayon = Math.min(w, h) * 0.16;

    // Corps de Bullo
    ctx.beginPath();
    ctx.arc(cx, cy, rayon, 0, Math.PI * 2);
    ctx.fillStyle = e && e.vivante === false ? '#8c92ac' : '#4fa3ff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // Yeux
    ctx.fillStyle = '#14194a';
    ctx.beginPath();
    ctx.arc(cx - rayon * 0.32, cy - rayon * 0.12, rayon * 0.09, 0, Math.PI * 2);
    ctx.arc(cx + rayon * 0.32, cy - rayon * 0.12, rayon * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }

  function appliquerEtatVisuel(e) {
    if (!e) return;
    const uid = obtenirOuCreerUserId();
    const jauges = lireJaugesUtilisateur(uid);
    const prog = lireProgressionUtilisateur(uid);
    const tenue = e.tenue ?? lireTenueUtilisateur(uid);

    etatCourant = {
      ...e,
      faim: jauges.faim,
      proprete: jauges.proprete,
      sommeil: jauges.sommeil,
      vivante: jauges.vivante,
      niveau: prog.niveau,
      xp: prog.xp,
      pieces: prog.pieces,
      tenue
    };

    if (mascotteApi) {
      if (typeof mascotteApi.maj === 'function') mascotteApi.maj(etatCourant);
      if (typeof mascotteApi.setTenue === 'function') mascotteApi.setTenue(tenue);
      if (typeof mascotteApi.setEtat === 'function') mascotteApi.setEtat(etatCourant);
    } else {
      dessinerSecours(canvas, etatCourant);
    }
  }

  function popTexte(texte, couleur = '#fff') {
    if (mascotteApi && typeof mascotteApi.pop === 'function') {
      mascotteApi.pop(texte, couleur);
      return;
    }
    const toast = document.getElementById('toast');
    if (toast) {
      toast.textContent = texte;
      toast.style.color = couleur === '#ffd84a' ? '#8a5600' : '#1a2370';
      toast.classList.add('on');
      clearTimeout(toast.h);
      toast.h = setTimeout(() => toast.classList.remove('on'), 1800);
    }
  }

  return {
    maj(e) {
      appliquerEtatVisuel(e || etatCourant || {});
    },
    pop(texte, couleur) {
      popTexte(texte, couleur);
    },
    async manger(codeArticle = 'pain') {
      const uid = obtenirOuCreerUserId();
      const jauges = nourrirUtilisateur(25, uid);
      if (mascotteApi && typeof mascotteApi.manger === 'function') {
        await mascotteApi.manger(codeArticle);
      }
      popTexte('+25 🍔', '#9dff6a');
      return jauges;
    },
    async nettoyer() {
      const uid = obtenirOuCreerUserId();
      const jauges = nettoyerUtilisateur(30, uid);
      if (mascotteApi && typeof mascotteApi.nettoyer === 'function') {
        await mascotteApi.nettoyer();
      }
      popTexte('+30 💧', '#7fd4ff');
      return jauges;
    },
    async dormir() {
      const uid = obtenirOuCreerUserId();
      const jauges = dormirUtilisateur(35, uid);
      if (mascotteApi && typeof mascotteApi.dormir === 'function') {
        await mascotteApi.dormir();
      }
      popTexte('+35 🛏️', '#d3a6ff');
      return jauges;
    },
    async habiller(codeTenue) {
      const uid = obtenirOuCreerUserId();
      const tenue = sauverTenueUtilisateur(codeTenue, uid);
      if (mascotteApi && typeof mascotteApi.habiller === 'function') {
        await mascotteApi.habiller(tenue);
      }
      return tenue;
    },
    async porter(codeTenue) {
      const uid = obtenirOuCreerUserId();
      const tenue = sauverTenueUtilisateur(codeTenue, uid);
      if (mascotteApi && typeof mascotteApi.porter === 'function') {
        await mascotteApi.porter(tenue);
      }
      return tenue;
    },
    terminerMission(opts) {
      return terminerMissionUtilisateur(opts, obtenirOuCreerUserId());
    }
  };
}
