/* Scène 3D de Bullo sur #scene (utilisant tenues.js + la géométrie/animations 3D)
   et connexion aux jauges, à la progression et aux tenues par utilisateur
   ('invite' ou compte actif) dans localStorage, sans toucher à Supabase. */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { creerLibrairieTenues, normaliserTenue } from '../mascotte3d/tenues.js';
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

const PI = Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = ms => new Promise(r => setTimeout(r, ms));

export function creerScene(canvas) {
  const cvs = canvas || document.getElementById('scene');
  const renderer = new THREE.WebGLRenderer({ canvas: cvs, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-3.5, 3.5, 3.5, -3.5, 0.1, 50);
  cam.position.set(0, 1.1, 8);
  cam.lookAt(0, 0.1, 0);

  function redimensionner() {
    if (!cvs) return;
    const w = Math.max(1, cvs.clientWidth || window.innerWidth);
    const h = Math.max(1, cvs.clientHeight || window.innerHeight);
    renderer.setSize(w, h, false);
    const aspect = w / h;
    const demiH = 3.2;
    const demiW = demiH * aspect;
    cam.left = -demiW;
    cam.right = demiW;
    cam.top = demiH;
    cam.bottom = -demiH;
    cam.updateProjectionMatrix();
  }
  redimensionner();
  window.addEventListener('resize', redimensionner);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55 * PI));
  const dl = new THREE.DirectionalLight(0xffffff, 0.65 * PI);
  dl.position.set(-2, 4, 5);
  scene.add(dl);

  // Rendu cartoon + contour noir (identique à mascotte3d.js)
  const ramp = new THREE.DataTexture(new Uint8Array([140, 255]), 2, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: ramp });
  const skin = toon(0x7ccdf0);
  const ink = new THREE.MeshBasicMaterial({ color: 0x151515, side: THREE.BackSide });
  const hulls = [];

  const part = (geo, mat = skin, k = 1.065) => {
    const m = new THREE.Mesh(geo, mat);
    const o = new THREE.Mesh(geo, ink);
    o.scale.setScalar(k);
    o.userData.k = k;
    o.position.set(0.02, -0.03, 0);
    m.add(o);
    hulls.push(o);
    return m;
  };

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 32),
    new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false })
  );
  shadow.rotation.x = -PI / 2;
  shadow.position.set(0, -1.18, 0);
  scene.add(shadow);

  const root = new THREE.Group();
  const bodyG = new THREE.Group();
  bodyG.rotation.order = 'YXZ';
  root.add(bodyG);
  scene.add(root);

  const shell = part(new THREE.SphereGeometry(1, 48, 32));
  shell.scale.set(1.1, 0.95, 1);
  bodyG.add(shell);

  const arms = {};
  const feet = {};
  [-1, 1].forEach(s => {
    const g = new THREE.Group();
    const shaft = part(new THREE.CapsuleGeometry(0.15, 0.3, 6, 12));
    const hand = part(new THREE.SphereGeometry(0.2, 16, 12));
    shaft.position.y = -0.3;
    hand.position.y = -0.6;
    g.position.set(s * 1.04, -0.2, 0.05);
    g.add(shaft, hand);
    bodyG.add(g);
    arms[s] = { g, shaft, hand };

    const f = part(new THREE.SphereGeometry(0.3, 24, 16));
    f.scale.set(1.05, 0.85, 1.2);
    f.position.set(s * 0.52, -0.88, 0.12);
    bodyG.add(f);
    feet[s] = f;
  });

  // Visage 3 calques
  function patch(azC, eC, azS, elS, cw, ch, r) {
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    shell.add(new THREE.Mesh(
      new THREE.SphereGeometry(r, 32, 24, PI / 2 + azC - azS / 2, azS, PI / 2 - eC - elS / 2, elS),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
    ));
    return {
      c,
      g,
      tex,
      X: a => cw * (0.5 + (a - azC) / azS),
      Y: e => ch * (0.5 - (e - eC) / elS),
      W: a => (a / azS) * cw,
      H: e => (e / elS) * ch
    };
  }
  const ell = (p, a, e, w, h, col, rot = 0) => {
    p.g.fillStyle = col;
    p.g.beginPath();
    p.g.ellipse(p.X(a), p.Y(e), p.W(w) / 2, p.H(h) / 2, rot, 0, PI * 2);
    p.g.fill();
  };
  const line = (p, pts, lw = 8) => {
    const g = p.g;
    g.strokeStyle = '#151515';
    g.lineWidth = lw;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    pts.forEach((q, i) => (i ? g.lineTo(p.X(q[0]), p.Y(q[1])) : g.moveTo(p.X(q[0]), p.Y(q[1]))));
    g.stroke();
  };

  const p0 = patch(0, 0, 2.0, 1.8, 512, 461, 1.006);
  const p1 = patch(0.06, 0.2, 1.1, 0.55, 512, 256, 1.008);
  const p2 = patch(0.09, -0.1, 0.75, 0.55, 256, 188, 1.010);

  ell(p0, -0.68, 0.66, 0.44, 0.22, 'rgba(255,255,255,.88)', -0.6);
  ell(p0, -0.82, 0.38, 0.10, 0.07, 'rgba(255,255,255,.85)', -0.6);
  ell(p0, -0.55, -0.15, 0.30, 0.17, 'rgba(255,120,140,.8)');
  ell(p0, 0.72, -0.13, 0.30, 0.17, 'rgba(255,120,140,.8)');
  p0.tex.needsUpdate = true;

  let faceMode = 'normal';
  let mouthOpen = 0.4;
  let keyE = '';
  let keyM = '';

  function drawEyes(s) {
    p1.g.clearRect(0, 0, p1.c.width, p1.c.height);
    [-0.30, 0.42].forEach((a, i) => {
      if (s === 'normal') {
        ell(p1, a, 0.2, 0.15, 0.28, '#151515');
        ell(p1, a + 0.02, 0.28, 0.05, 0.07, '#fff');
      } else if (s === 'blink') {
        line(p1, [[a - 0.07, 0.2], [a + 0.07, 0.2]]);
      } else if (s === 'happy') {
        line(p1, [[a - 0.08, 0.17], [a, 0.25], [a + 0.08, 0.17]]);
      } else if (s === 'scared') {
        const d = i ? -1 : 1;
        line(p1, [[a - 0.07 * d, 0.29], [a + 0.06 * d, 0.2], [a - 0.07 * d, 0.11]]);
      }
    });
    p1.tex.needsUpdate = true;
  }

  function drawMouth(open, scared) {
    const g = p2.g;
    g.clearRect(0, 0, p2.c.width, p2.c.height);
    const cx = 0.09, cy = -0.03, ww = scared ? 0.17 : 0.36 - 0.05 * open;
    const x0 = p2.X(cx - ww / 2), x1 = p2.X(cx + ww / 2), y0 = p2.Y(cy);
    g.strokeStyle = '#151515';
    g.lineWidth = 8;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(x0, y0);
    if (open < 0.1) {
      g.quadraticCurveTo(p2.X(cx), p2.Y(cy - 0.1), x1, y0);
      g.stroke();
      p2.tex.needsUpdate = true;
      return;
    }
    const hh = p2.H(open * 0.34);
    g.quadraticCurveTo(p2.X(cx), y0 + p2.H(0.025), x1, y0);
    g.bezierCurveTo(x1, y0 + hh * 1.35, x0, y0 + hh * 1.35, x0, y0);
    g.closePath();
    g.fillStyle = '#e0485a';
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = '#ff8a96';
    g.beginPath();
    g.ellipse(p2.X(cx), y0 + hh * 1.0, p2.W(ww * 0.3), hh * 0.3, 0, 0, PI * 2);
    g.fill();
    g.restore();
    g.stroke();
    p2.tex.needsUpdate = true;
  }

  // Librairie officielle des tenues 3D (tenues.js)
  const { appliquer: appliquerTenue3D } = creerLibrairieTenues(bodyG, part, toon);

  let jy = 0;
  let jv = 0;
  let vivante = true;
  let ryTarget = 0.15;
  let rzTarget = 0;
  let syTarget = 1;
  let aLzTarget = 0.9;
  let aRzTarget = 0.9;
  let T = 0;
  let last = performance.now() / 1000;
  let nextBlink = 2;
  let blinkUntil = 0;
  let boilAt = 0;

  function animer() {
    requestAnimationFrame(animer);
    const now = performance.now() / 1000;
    const dt = Math.min(now - last || 0.016, 0.033);
    last = now;
    T = now;

    if (jv !== 0 || jy > 0) {
      jv -= 20 * dt;
      jy += jv * dt;
      if (jy <= 0) {
        jy = 0;
        jv = 0;
        syTarget = 1;
      }
    }

    const respire = Math.sin(T * 2.2) * 0.025;
    const sy = syTarget + respire;
    const sx = 1 / Math.sqrt(Math.max(0.5, sy));

    root.position.y = jy - (1 - sy) * 0.95;
    bodyG.scale.set(sx, sy, sx);
    bodyG.rotation.y += (ryTarget - bodyG.rotation.y) * Math.min(1, dt * 8);
    bodyG.rotation.z += (rzTarget - bodyG.rotation.z) * Math.min(1, dt * 8);

    arms[-1].g.rotation.z += (-aLzTarget - arms[-1].g.rotation.z) * Math.min(1, dt * 10);
    arms[1].g.rotation.z += (aRzTarget - arms[1].g.rotation.z) * Math.min(1, dt * 10);

    shadow.scale.setScalar(clamp(1.15 / (1 + jy * 0.45), 0.45, 1.2));

    if (T > boilAt) {
      boilAt = T + 0.11;
      hulls.forEach(o => {
        o.scale.setScalar(o.userData.k * (1 + (Math.random() - 0.5) * 0.022));
      });
    }

    if (T > nextBlink) {
      blinkUntil = T + 0.12;
      nextBlink = T + 2 + Math.random() * 3;
    }

    const fs = !vivante ? 'blink' : (faceMode === 'normal' && T < blinkUntil ? 'blink' : faceMode);
    const eKey = fs + (vivante ? '1' : '0');
    if (eKey !== keyE) {
      keyE = eKey;
      drawEyes(fs);
    }

    const mKey = (faceMode === 'scared' ? 's' : 'n') + Math.round(clamp(mouthOpen, 0, 1) * 14);
    if (mKey !== keyM) {
      keyM = mKey;
      drawMouth(clamp(mouthOpen, 0, 1), faceMode === 'scared');
    }

    renderer.render(scene, cam);
  }
  requestAnimationFrame(animer);

  function popTexte(texte, couleur = '#fff') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = texte;
    toast.style.color = couleur === '#ffd84a' ? '#8a5600' : '#1a2370';
    toast.classList.add('on');
    clearTimeout(toast.h);
    toast.h = setTimeout(() => toast.classList.remove('on'), 1800);
  }

  function appliquerEtat(e = {}) {
    const uid = obtenirOuCreerUserId();
    const jauges = lireJaugesUtilisateur(uid);
    const prog = lireProgressionUtilisateur(uid);
    const tenueCode = normaliserTenue(e.tenue ?? lireTenueUtilisateur(uid));

    vivante = jauges.vivante;
    appliquerTenue3D(tenueCode);

    if (!vivante) {
      rzTarget = 1.25;
      syTarget = 0.88;
      aLzTarget = 0.35;
      aRzTarget = 0.35;
      mouthOpen = 0.05;
    } else {
      rzTarget = 0;
      syTarget = 1;
      aLzTarget = 0.9;
      aRzTarget = 0.9;
      const moyen = (jauges.faim + jauges.proprete + jauges.sommeil) / 3;
      if (moyen < 30) {
        faceMode = 'scared';
        mouthOpen = 0.25;
      } else if (moyen > 75 && prog.niveau >= 1) {
        faceMode = 'happy';
        mouthOpen = 0.72;
      } else {
        faceMode = 'normal';
        mouthOpen = 0.38;
      }
    }
  }

  return {
    maj(e) {
      appliquerEtat(e);
    },
    pop(texte, couleur) {
      popTexte(texte, couleur);
    },
    async manger() {
      const uid = obtenirOuCreerUserId();
      const j = nourrirUtilisateur(25, uid);
      faceMode = 'happy';
      mouthOpen = 0.85;
      if (jy === 0) jv = 5.2;
      popTexte('+25 🍔', '#9dff6a');
      await sleep(750);
      appliquerEtat({ faim: j.faim, proprete: j.proprete, sommeil: j.sommeil, vivante: j.vivante });
      return j;
    },
    async nettoyer() {
      const uid = obtenirOuCreerUserId();
      const j = nettoyerUtilisateur(30, uid);
      faceMode = 'happy';
      aLzTarget = 2.3;
      aRzTarget = 2.3;
      popTexte('+30 💧', '#7fd4ff');
      await sleep(750);
      appliquerEtat({ faim: j.faim, proprete: j.proprete, sommeil: j.sommeil, vivante: j.vivante });
      return j;
    },
    async dormir() {
      const uid = obtenirOuCreerUserId();
      const j = dormirUtilisateur(35, uid);
      faceMode = 'blink';
      mouthOpen = 0.1;
      syTarget = 0.85;
      popTexte('+35 🛏️', '#d3a6ff');
      await sleep(750);
      appliquerEtat({ faim: j.faim, proprete: j.proprete, sommeil: j.sommeil, vivante: j.vivante });
      return j;
    },
    async habiller(codeTenue) {
      const uid = obtenirOuCreerUserId();
      const t = sauverTenueUtilisateur(codeTenue, uid);
      appliquerTenue3D(t);
      return t;
    },
    async porter(codeTenue) {
      const uid = obtenirOuCreerUserId();
      const t = sauverTenueUtilisateur(codeTenue, uid);
      appliquerTenue3D(t);
      return t;
    },
    terminerMission(opts) {
      return terminerMissionUtilisateur(opts, obtenirOuCreerUserId());
    }
  };
}
