/* BSCompany — scène 3D du jeu : salon, mascotte (Bullo) et toutes ses animations.
   Utilisé par jeu/index.html :  const jeu = creerScene(canvas)  */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const PI = Math.PI, rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
const rebond = u => { const c = 1.70158; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };   // apparition « pop »
const attendre = ms => new Promise(r => setTimeout(r, ms));

export function creerScene(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const JOUR = new THREE.Color(0x9a8fd8), NUIT = new THREE.Color(0x24204a);
  scene.background = JOUR.clone();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const amb = new THREE.AmbientLight(0xffffff, 0.5 * PI), sun = new THREE.DirectionalLight(0xffffff, 0.65 * PI);
  sun.position.set(-3, 8, 8); scene.add(amb, sun);
  const ramp = new THREE.DataTexture(new Uint8Array([140, 255]), 2, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
  const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: ramp });
  const ink = new THREE.MeshBasicMaterial({ color: 0x14173a, side: THREE.BackSide });
  const cv = (w, h, fn) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const box = (w, h, d, c, x, y, z, parent = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(c)); m.position.set(x, y, z); parent.add(m); return m; };
  const ball = (r, c, x, y, z, parent = scene, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), toon(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
  const cyl = (rt, rb, h, c, x, y, z, parent = scene) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 24), toon(c)); m.position.set(x, y, z); parent.add(m); return m; };
  const plan = (w, h, tex, x, y, z, parent = scene) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(x, y, z); parent.add(m); return m; };
  const basiques = [];                                             // matériaux « décor » qu'on assombrit la nuit
  const decor = (geo, tex) => { const mat = new THREE.MeshBasicMaterial({ map: tex }); basiques.push(mat); return new THREE.Mesh(geo, mat); };

  /* ================= Le salon ================= */
  try {
  const sol = decor(new THREE.PlaneGeometry(44, 30), cv(512, 256, (g, w, h) => {
    g.fillStyle = '#d98b4c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#cf8044' : '#e39d5f'; g.fillRect(0, i * h / 8, w, h / 8 - 3); }
  }));
  sol.rotation.x = -PI / 2; sol.position.set(0, 0, 8); scene.add(sol);
  const mur = decor(new THREE.PlaneGeometry(44, 11), cv(256, 128, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#a79be0'); d.addColorStop(1, '#8f83d0'); g.fillStyle = d; g.fillRect(0, 0, w, h);
  }));
  mur.position.set(0, 5.5, -4); scene.add(mur);
  box(44, 0.5, 0.3, 0x7568c4, 0, 0.25, -3.9);                       // plinthe
  // fenêtre + rideaux
  const fen = new THREE.Group(); fen.position.set(-6.4, 4.5, -3.85); scene.add(fen);
  box(3.5, 3.7, 0.2, 0xf4efe2, 0, 0, 0, fen);
  const ciel = decor(new THREE.PlaneGeometry(3.1, 3.3), cv(128, 128, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#6cc4ff'); d.addColorStop(1, '#cdeeff'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; [[30, 30, 18], [48, 34, 14], [92, 56, 16], [106, 60, 12]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.fillStyle = '#8aa6c8'; [[10, 90, 20, 38], [38, 76, 18, 52], [70, 84, 22, 44], [100, 70, 20, 58]].forEach(([x, y, a, b]) => g.fillRect(x, y, a, b));
  }));
  ciel.position.z = 0.12; fen.add(ciel);
  box(0.12, 3.3, 0.1, 0xf4efe2, 0, 0, 0.16, fen); box(3.1, 0.12, 0.1, 0xf4efe2, 0, 0, 0.16, fen);
  box(1.0, 4.4, 0.35, 0x3a58d8, -2.1, -0.2, 0.3, fen); box(1.0, 4.4, 0.35, 0x3a58d8, 2.0, -0.2, 0.3, fen);
  // affiche B.S.Company
  const aff = decor(new THREE.PlaneGeometry(2.7, 3.5), cv(270, 350, (g, w, h) => {
    g.fillStyle = '#26398a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6e7fd0'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#b9b4f0'; g.font = 'italic 800 190px system-ui'; g.textAlign = 'center'; g.fillText('B', w / 2, 190);
    g.fillStyle = '#e8ecff'; g.font = 'italic 700 34px system-ui'; g.fillText('B.S.Company', w / 2, 245);
    g.fillStyle = '#aeb8f0'; g.font = '700 22px system-ui'; g.fillText('PARTAGEZ', w / 2, 290); g.fillText('VOTRE BULLE', w / 2, 318);
  }));
  aff.position.set(3.2, 5.3, -3.78); scene.add(aff);
  // étagère, livres, plante
  box(4.6, 0.2, 0.8, 0xc98a4d, -0.4, 4.6, -3.55);
  [0xd9534f, 0x4f7fd9, 0xe8b64a, 0x5fae6a, 0x8a5fd9, 0x4fd9c0, 0xd9a14f].forEach((c, i) => box(0.32, 0.9 + (i % 3) * 0.15, 0.55, c, -2.2 + i * 0.36, 5.15 + (i % 3) * 0.07, -3.55));
  cyl(0.28, 0.22, 0.45, 0xe8e4f4, 1.3, 4.95, -3.55); ball(0.45, 0x4faf5a, 1.3, 5.55, -3.55, scene, 1, 1.1, 1);
  // meuble télé
  box(4.2, 0.95, 1.1, 0xc98a4d, 4.9, 0.5, -3.1); box(1.9, 0.5, 0.05, 0x3a58d8, 4.0, 0.5, -2.54); box(1.9, 0.5, 0.05, 0x3a58d8, 5.9, 0.5, -2.54);
  box(3.2, 1.8, 0.14, 0x1a1d2e, 4.9, 2.35, -3.1); box(3.0, 1.62, 0.05, 0x2c3042, 4.9, 2.35, -3.02);
  // pouf, plante au sol
  ball(1.0, 0x2d49b5, -5.0, 0.8, -1.6, scene, 1.35, 0.85, 1.2); ball(0.55, 0x3a58d8, -5.0, 1.55, -1.8, scene, 1.3, 0.7, 1);
  cyl(0.5, 0.38, 0.8, 0xd2744a, -7.9, 0.4, -2.2); [[0, 1.5, 0, 0.75], [-0.4, 1.3, 0.2, 0.55], [0.45, 1.35, -0.1, 0.5]].forEach(([x, y, z, r]) => ball(r, 0x4faf5a, -7.9 + x, y, -2.2 + z, scene, 0.8, 1.3, 0.8));
  // tapis rond
  const tapis = decor(new THREE.CircleGeometry(3.7, 48), cv(256, 256, (g, w, h) => {
    g.fillStyle = '#1e47b8'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
    g.strokeStyle = '#9fb4f4'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke();
    g.fillStyle = '#9fb4f4'; g.font = 'italic 800 130px system-ui'; g.textAlign = 'center'; g.fillText('B', 128, 170);
  }));
  tapis.rotation.x = -PI / 2; tapis.position.set(0, 0.03, 0.4); scene.add(tapis);

  } catch (e) { console.error('Décor du salon', e); }

  /* ================= Bullo ================= */
  const PEAU = 0x3f9cf0;
  const skin = new THREE.MeshToonMaterial({ color: PEAU, gradientMap: ramp }), chaussure = toon(0xf1f5ff);
  const hulls = [];
  const part = (geo, mat = skin, k = 1.065) => {
    const m = new THREE.Mesh(geo, mat), o = new THREE.Mesh(geo, ink);
    o.scale.setScalar(k); o.position.set(0.02, -0.03, 0); m.add(o); hulls.push([o, k]); return m;
  };
  const ombre = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
  ombre.rotation.x = -PI / 2; ombre.position.y = 0.05; scene.add(ombre);
  const root = new THREE.Group(), bodyG = new THREE.Group();
  bodyG.rotation.order = 'YXZ'; root.add(bodyG); scene.add(root);
  const shell = part(new THREE.SphereGeometry(1, 48, 32)); shell.scale.set(1.1, 0.95, 1); bodyG.add(shell);
  const bulle = part(new THREE.SphereGeometry(0.3, 20, 14)); bulle.position.set(0.62, 1.0, 0.1); bodyG.add(bulle);   // la petite bulle sur la tête
  const arms = {}, feet = {};
  [-1, 1].forEach(s => {
    const a = new THREE.Group(), c = part(new THREE.CapsuleGeometry(0.17, 0.32, 6, 12)); c.position.y = -0.3; a.add(c);
    a.position.set(s * 1.04, -0.2, 0.05); bodyG.add(a); arms[s] = a;
    const f = part(new THREE.SphereGeometry(0.3, 24, 16), chaussure); f.scale.set(1.05, 0.85, 1.25); f.position.set(s * 0.52, -0.88, 0.12); bodyG.add(f); feet[s] = f;
  });

  function patch(azC, eC, azS, elS, cw, ch, r) {
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    shell.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24, PI / 2 + azC - azS / 2, azS, PI / 2 - eC - elS / 2, elS),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));
    return { c, g, tex, X: a => cw * (0.5 + (a - azC) / azS), Y: e => ch * (0.5 - (e - eC) / elS), W: a => a / azS * cw, H: e => e / elS * ch };
  }
  const ell = (p, a, e, w, h, col, rot = 0) => { p.g.fillStyle = col; p.g.beginPath(); p.g.ellipse(p.X(a), p.Y(e), p.W(w) / 2, p.H(h) / 2, rot, 0, 7); p.g.fill(); };
  const trait = (p, pts, lw = 8) => {
    const g = p.g; g.strokeStyle = '#10143a'; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    pts.forEach((q, i) => i ? g.lineTo(p.X(q[0]), p.Y(q[1])) : g.moveTo(p.X(q[0]), p.Y(q[1]))); g.stroke();
  };
  const p0 = patch(0, 0, 2.0, 1.8, 512, 461, 1.006), p1 = patch(0.06, 0.2, 1.1, 0.55, 512, 256, 1.008), p2 = patch(0.09, -0.1, 0.75, 0.55, 256, 188, 1.010);
  [[-0.95, 0.5, 0.34, 0.5, -0.4], [0.85, 0.15, 0.3, 0.55, 0.3], [-0.5, 0.78, 0.3, 0.16, 0.2], [0.2, 0.82, 0.22, 0.14, 0]].forEach(([a, e, w, h, r]) => ell(p0, a, e, w, h, '#1d4fc4', r));   // taches bleu foncé
  ell(p0, -0.7, 0.66, 0.42, 0.2, 'rgba(255,255,255,.85)', -0.6); ell(p0, -0.84, 0.4, 0.1, 0.07, 'rgba(255,255,255,.85)', -0.6);
  ell(p0, -0.55, -0.15, 0.3, 0.17, 'rgba(255,110,140,.8)'); ell(p0, 0.72, -0.13, 0.3, 0.17, 'rgba(255,110,140,.8)'); p0.tex.needsUpdate = true;

  function dessinerYeux(s, dx, dy) {
    p1.g.clearRect(0, 0, p1.c.width, p1.c.height);
    [-0.3, 0.42].forEach((a, i) => {
      const x = a + dx, e = 0.2 + dy;
      if (s === 'normal') { ell(p1, x, e, 0.19, 0.34, '#10143a'); ell(p1, x + 0.03, e + 0.1, 0.07, 0.09, '#fff'); ell(p1, x - 0.03, e - 0.07, 0.03, 0.04, '#fff'); }
      else if (s === 'blink') trait(p1, [[x - 0.08, e], [x + 0.08, e]]);
      else if (s === 'happy') trait(p1, [[x - 0.09, e - 0.03], [x, e + 0.06], [x + 0.09, e - 0.03]]);
      else if (s === 'sleep') trait(p1, [[x - 0.09, e + 0.03], [x, e - 0.04], [x + 0.09, e + 0.03]]);
      else if (s === 'scared') { const d = i ? -1 : 1; trait(p1, [[x - 0.07 * d, e + 0.09], [x + 0.06 * d, e], [x - 0.07 * d, e - 0.09]]); }
    });
    p1.tex.needsUpdate = true;
  }
  function dessinerBouche(open, mode) {
    const p = p2, g = p.g; g.clearRect(0, 0, p.c.width, p.c.height);
    const cx = 0.09, cy = -0.03, ww = mode === 'o' ? 0.17 : 0.36 - 0.05 * open, x0 = p.X(cx - ww / 2), x1 = p.X(cx + ww / 2), y0 = p.Y(cy);
    g.strokeStyle = '#10143a'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0, y0);
    if (mode === 'triste') { g.quadraticCurveTo(p.X(cx), p.Y(cy + 0.12), x1, y0); g.stroke(); return p.tex.needsUpdate = true; }
    if (open < 0.1) { g.quadraticCurveTo(p.X(cx), p.Y(cy - 0.1), x1, y0); g.stroke(); return p.tex.needsUpdate = true; }
    const hh = p.H(open * 0.34);
    g.quadraticCurveTo(p.X(cx), y0 + p.H(0.025), x1, y0); g.bezierCurveTo(x1, y0 + hh * 1.35, x0, y0 + hh * 1.35, x0, y0); g.closePath();
    g.fillStyle = '#e8475a'; g.fill(); g.save(); g.clip(); g.fillStyle = '#ff8a96'; g.beginPath(); g.ellipse(p.X(cx), y0 + hh, p.W(ww * 0.3), hh * 0.3, 0, 0, 7); g.fill(); g.restore(); g.stroke();
    p.tex.needsUpdate = true;
  }

  /* --- vêtements (un seul à la fois) --- */
  const fp = (az, e) => new THREE.Vector3(1.1 * Math.sin(az) * Math.cos(e), 0.95 * Math.sin(e), Math.cos(az) * Math.cos(e));
  const noir = new THREE.MeshBasicMaterial({ color: 0x10143a });
  const hab = {};
  try { const g = new THREE.Group(), ga = fp(-0.3, 0.2), gb = fp(0.42, 0.2);
    [[-0.3, ga], [0.42, gb]].forEach(([az, p]) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 12, 32), noir); r.position.set(p.x, p.y, p.z + 0.04); r.rotation.y = az; g.add(r); });
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, Math.max(0.05, ga.distanceTo(gb) - 0.44), 8), noir);
    br.rotation.z = PI / 2; br.position.copy(ga).add(gb).multiplyScalar(0.5); br.position.z += 0.04; g.add(br); hab.lunettes = g; } catch (e) { console.error('Vêtement', e); }
  try { const g = new THREE.Group(), m = toon(0x6a45a0), a = part(new THREE.CylinderGeometry(0.42, 0.46, 0.55, 24), m, 1.06), b = part(new THREE.CylinderGeometry(0.75, 0.75, 0.07, 32), m, 1.1);
    a.position.y = 0.3; g.add(a, b); g.position.set(0, 0.88, 0); g.rotation.z = -0.12; hab.chapeau = g; } catch (e) { console.error('Vêtement', e); }
  try { const g = new THREE.Group(), m = toon(0xe5484d), a = part(new THREE.SphereGeometry(0.62, 24, 12, 0, PI * 2, 0, PI / 2), m, 1.06), b = part(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 24, 1, false, -PI / 2, PI), m, 1.08);
    b.position.set(0, 0.02, 0.55); b.scale.set(1, 1, 0.9); g.add(a, b); g.position.set(0, 0.8, 0.05); g.rotation.x = 0.12; hab.casquette = g; } catch (e) { console.error('Vêtement', e); }
  try { const g = new THREE.Group(), m = toon(0xe5484d), c = part(new THREE.SphereGeometry(0.14, 12, 10), m, 1.1), l = part(new THREE.ConeGeometry(0.26, 0.4, 16), m, 1.1), r = part(new THREE.ConeGeometry(0.26, 0.4, 16), m, 1.1);
    l.rotation.z = PI / 2; l.position.x = -0.26; r.rotation.z = -PI / 2; r.position.x = 0.26; g.add(c, l, r); g.position.set(0, -0.5, 1.02); hab.noeud = g; } catch (e) { console.error('Vêtement', e); }
  try { const g = new THREE.Group(), m = toon(0xf08a2c), t = part(new THREE.TorusGeometry(0.98, 0.17, 12, 36), m, 1.07), d = part(new THREE.BoxGeometry(0.3, 0.8, 0.14), m, 1.07);
    t.rotation.x = PI / 2; t.position.y = -0.5; d.position.set(0.45, -0.95, 0.95); d.rotation.z = 0.15; g.add(t, d); hab.echarpe = g; } catch (e) { console.error('Vêtement', e); }
  try { const g = new THREE.Group(), m = toon(0xffc72c), t = part(new THREE.CylinderGeometry(0.5, 0.55, 0.22, 20, 1, true), m, 1.08); g.add(t);
    for (let i = 0; i < 5; i++) { const c = part(new THREE.ConeGeometry(0.11, 0.32, 8), m, 1.1), a = i / 5 * PI * 2; c.position.set(Math.sin(a) * 0.5, 0.27, Math.cos(a) * 0.5); g.add(c); }
    g.position.set(0, 0.93, 0); hab.couronne = g; } catch (e) { console.error('Vêtement', e); }
  Object.values(hab).forEach(g => { g.visible = false; bodyG.add(g); });
  let tenue = null;
  function porter(code) { tenue = code || null; Object.entries(hab).forEach(([k, g]) => { g.visible = k === tenue; }); }

  /* ================= Moteur d'animation ================= */
  const sp = (x, k = 140, d = 11) => ({ x, v: 0, t: x, k, d });
  const SP = { ry: sp(0, 110, 8), rx: sp(0, 150, 12), rz: sp(0, 160, 9), aLz: sp(0.9, 150, 9), aRz: sp(0.9, 150, 9), aLx: sp(0, 150, 9), aRx: sp(0, 150, 9),
    sy: sp(1, 220, 9), w: sp(0, 40, 10), ex: sp(0, 220, 20), ey: sp(0, 220, 20), mo: sp(0.35, 260, 22), dim: sp(1, 30, 9), lie: sp(0, 60, 11) };
  const tg = o => { for (const k in o) SP[k].t = o[k]; };
  const P = { x: 0, z: 0.5, jy: 0, jv: 0, ph: 0, spd: 0, wave: 0, tap: 0, talk: 0, bouche: null, face: 'normal', humeur: 'normal', yawn: 0 };
  const neutral = () => { tg({ ry: 0, rx: 0, rz: 0, aLz: 0.9, aRz: 0.9, aLx: 0, aRx: 0, sy: 1, ex: 0, ey: 0 }); Object.assign(P, { wave: 0, tap: 0, talk: 0, bouche: null, face: 'normal', yawn: 0 }); };
  const tasks = [];
  const anim = (dur, fn) => new Promise((res, rej) => tasks.push({ t: 0, dur, fn, res, rej }));
  const annuler = () => tasks.splice(0).forEach(k => k.rej('cancel'));
  const sur = p => p.catch(e => { if (e !== 'cancel') throw e; });
  const grounded = () => P.jy === 0 && P.jv === 0;

  /* --- effets 2D (fumée, bulles, étoiles, textes) --- */
  const fx = [];
  const nuageTex = cv(64, 64, (g, w, h) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const bulleTex = cv(64, 64, (g) => { g.strokeStyle = 'rgba(190,235,255,.95)'; g.lineWidth = 4; g.fillStyle = 'rgba(190,235,255,.25)'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(23, 22, 6, 0, 7); g.fill(); });
  function sprite(tex, x, y, z, s, couleur) {
    const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }); if (couleur) m.color.set(couleur);
    const o = new THREE.Sprite(m); o.position.set(x, y, z); o.scale.set(s, s, 1); scene.add(o); return o;
  }
  function fumee(x, y, z, n = 12, couleur) {
    for (let i = 0; i < n; i++) {
      const s = rand(0.6, 1.0), o = sprite(nuageTex, x + rand(-0.5, 0.5), y + rand(0, 0.5), z + rand(-0.2, 0.6), s, couleur);
      fx.push({ o, v: new THREE.Vector3(rand(-1.3, 1.3), rand(0.4, 1.5), rand(-0.2, 0.5)), t: 0, d: rand(0.6, 1.0), s0: s, s1: rand(1.6, 2.6) });
    }
  }
  function bulles(x, y, z, n = 3) {
    for (let i = 0; i < n; i++) { const s = rand(0.25, 0.55), o = sprite(bulleTex, x + rand(-0.3, 0.3), y + rand(-0.2, 0.2), z + rand(0, 0.5), s); fx.push({ o, v: new THREE.Vector3(rand(-0.3, 0.3), rand(0.6, 1.2), 0), t: 0, d: rand(0.9, 1.5), s0: s, s1: s * 1.2 }); }
  }
  function texte(t, x, y, z, taille = 1, dur = 1.5, couleur = '#ffffff') {
    const tex = cv(256, 128, (g) => { g.font = '800 92px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1a1f5c'; g.strokeText(t, 128, 66); g.fillStyle = couleur; g.fillText(t, 128, 66); });
    const o = sprite(tex, x, y, z, taille * 2); o.scale.set(taille * 2, taille, 1);
    fx.push({ o, v: new THREE.Vector3(0, 0.9, 0), t: 0, d: dur, s0: taille * 2, s1: taille * 2, texte: true });
  }
  const etoiles = (x, y, z, n = 4) => { for (let i = 0; i < n; i++) texte('✨', x + rand(-1, 1), y + rand(-0.6, 0.8), z + 0.8, 0.55, rand(0.8, 1.3)); };

  /* --- objets qui apparaissent dans un nuage de fumée --- */
  async function apparaitre(g, x, y = 0, z = 0.6) {
    g.position.set(x, y, z); g.scale.setScalar(0.001); scene.add(g); fumee(x, y + 0.8, z + 0.6, 14);
    await sur(anim(0.55, t => g.scale.setScalar(Math.max(0.001, rebond(Math.min(t / 0.55, 1))))));
  }
  async function disparaitre(g) {
    fumee(g.position.x, g.position.y + 0.8, g.position.z + 0.6, 14);
    await sur(anim(0.25, t => g.scale.setScalar(Math.max(0.001, 1 - t / 0.25)))); scene.remove(g);
  }
  const table = () => {
    const g = new THREE.Group(); cyl(1.0, 1.0, 0.12, 0xe9b678, 0, 0.95, 0, g); cyl(0.14, 0.2, 0.9, 0xb9824a, 0, 0.45, 0, g); cyl(0.55, 0.65, 0.1, 0xb9824a, 0, 0.05, 0, g);
    cyl(0.5, 0.5, 0.05, 0xffffff, 0, 1.04, 0, g); return g;
  };
  const lit = () => {
    const g = new THREE.Group(); box(3.5, 0.4, 1.9, 0xb9824a, 0, 0.3, 0, g); box(3.3, 0.32, 1.7, 0xf4f6ff, 0, 0.66, 0, g);
    box(0.5, 1.3, 1.9, 0xb9824a, -1.9, 0.65, 0, g); box(0.9, 0.22, 0.9, 0xffffff, -1.2, 0.93, 0, g);
    const c = box(1.9, 0.9, 1.9, 0x3a58d8, 0.7, 1.3, 0.2, g); c.visible = false; g.userData.couverture = c; return g;
  };
  const miroir = () => {
    const g = new THREE.Group(); box(1.7, 3.0, 0.15, 0xb9824a, 0, 1.9, 0, g);
    const v = decor(new THREE.PlaneGeometry(1.4, 2.7), cv(64, 128, (c, w, h) => { const d = c.createLinearGradient(0, 0, w, h); d.addColorStop(0, '#dff3ff'); d.addColorStop(0.5, '#9fd0f5'); d.addColorStop(1, '#e8f7ff'); c.fillStyle = d; c.fillRect(0, 0, w, h); }));
    v.position.set(0, 1.9, 0.09); g.add(v); box(0.2, 0.5, 0.2, 0xb9824a, -0.6, 0.25, 0, g); box(0.2, 0.5, 0.2, 0xb9824a, 0.6, 0.25, 0, g); return g;
  };
  const NOURRITURES = {
    pain: () => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.0, 6, 12), toon(0xd9a05b)); m.rotation.z = PI / 2; m.rotation.y = 0.4; g.add(m); return g; },
    pomme: () => { const g = new THREE.Group(); ball(0.38, 0xe5382f, 0, 0.3, 0, g); cyl(0.03, 0.03, 0.2, 0x6b4a2a, 0, 0.72, 0, g); ball(0.12, 0x4faf5a, 0.12, 0.74, 0, g, 1.4, 0.5, 0.8); return g; },
    burger: () => { const g = new THREE.Group(); cyl(0.5, 0.5, 0.14, 0xe0a458, 0, 0.1, 0, g); cyl(0.52, 0.52, 0.16, 0x6b3a22, 0, 0.26, 0, g); cyl(0.56, 0.56, 0.06, 0x62b54f, 0, 0.37, 0, g); box(0.9, 0.05, 0.9, 0xffd23f, 0, 0.42, 0, g); ball(0.5, 0xe0a458, 0, 0.45, 0, g, 1, 0.6, 1); return g; },
    poulet: () => { const g = new THREE.Group(); ball(0.42, 0xb85c1f, 0, 0.4, 0, g, 1.1, 0.9, 0.9); cyl(0.07, 0.07, 0.5, 0xf4efe2, 0.55, 0.5, 0, g).rotation.z = -1.1; ball(0.1, 0xf4efe2, 0.78, 0.7, 0, g); return g; },
    gateau: () => { const g = new THREE.Group(); cyl(0.5, 0.5, 0.35, 0xf59ac0, 0, 0.2, 0, g); cyl(0.52, 0.52, 0.09, 0xffffff, 0, 0.4, 0, g); ball(0.1, 0xd9202f, 0, 0.55, 0, g); return g; }
  };

  /* --- marche et gestes --- */
  async function marcher(x, vit = 1.7) {
    const dir = Math.sign(x - P.x) || 1;
    tg({ ry: -dir * 0.35, sy: 0.92, aLz: 0.5, aRz: 0.5 }); await anim(0.1); tg({ ry: dir * 1.1, sy: 1 }); await anim(0.28);
    SP.w.t = 1; P.spd = vit;
    await anim(99, (t, dt) => { if ((x - P.x) * dir <= 0) return true; P.x += dir * vit * dt; P.ph += vit * 5.7 * dt; });
    SP.w.t = 0; await anim(0.2);
  }
  const jump = (v = 6.5) => { SP.sy.x = 0.8; P.jv = v; tg({ sy: 1.1 }); };
  const GESTES = {
    async coucou() { P.face = 'happy'; P.talk = 1; tg({ ry: 0.1, aRz: 2.4, rz: 0.05 }); await anim(0.3); P.wave = 1; await anim(2); },
    async saut() { for (let i = 0; i < 2; i++) { tg({ sy: 0.7 }); P.face = 'happy'; P.talk = 1; await anim(0.22); jump(7); tg({ aLz: 2.4, aRz: 2.4, ry: 0 }); await anim(0.15); await anim(3, grounded); await anim(0.25); } },
    async danse() { P.face = 'happy'; P.tap = 1; P.talk = 1; for (let i = 0; i < 4; i++) { tg({ rz: 0.14, aLz: 2.2, aRz: 0.4 }); await anim(0.33); tg({ rz: -0.14, aLz: 0.4, aRz: 2.2 }); await anim(0.33); } },
    async regarde() { for (const [ry, rx, ex, ey] of [[-0.8, 0.05, -0.07, 0], [0.8, 0.05, 0.07, 0], [-0.4, -0.2, 0, 0.04], [0.5, 0.2, 0.05, -0.04]].sort(() => Math.random() - 0.5)) { tg({ ry, rx, ex, ey }); await anim(rand(0.5, 0.9)); } },
    async tourne() { P.face = 'happy'; tg({ sy: 0.8 }); await anim(0.2); jump(5.5); tg({ sy: 1.1, aLz: 2.2, aRz: 2.2 }); await anim(0.12); const r0 = SP.ry.x; SP.ry.t = r0 + PI * 2; await anim(0.9); SP.ry.x = SP.ry.x % (PI * 2); SP.ry.t = 0; await anim(0.3); },
    async etire() { P.yawn = 1; tg({ sy: 0.82 }); await anim(0.3); tg({ sy: 1.28, aLz: 2.9, aRz: 2.9, ry: 0 }); await anim(0.9); tg({ sy: 0.9, aLz: 0.6, aRz: 0.6 }); await anim(0.35); },
    async vagabonde() { await marcher(rand(-2.4, 2.4), rand(1.2, 1.8)); tg({ ry: 0 }); await anim(0.3); }
  };
  async function besoin(quoi) {                                   // il montre ce dont il a besoin
    const e = { faim: '🍔', proprete: '🚿', sommeil: '💤' }[quoi];
    P.humeur = 'triste'; tg({ ry: 0, sy: 0.92 });
    if (quoi === 'faim') { tg({ aLz: 0.4, aRz: 0.4 }); await anim(0.2); for (let i = 0; i < 4; i++) { tg({ rz: i % 2 ? 0.08 : -0.08 }); await anim(0.15); } }
    if (quoi === 'sommeil') { P.yawn = 1; await anim(0.9); P.yawn = 0; }
    texte(e, P.x + 0.9, 3.1, 1, 1.2, 2.2); await anim(1.6); P.humeur = 'normal';
  }

  let occupe = false, etat = null, sacGestes = [], jeton = 0;
  const prochainGeste = () => { if (!sacGestes.length) sacGestes = Object.keys(GESTES).sort(() => Math.random() - 0.5); return sacGestes.pop(); };
  async function vivre() {                                         // il vit : gestes au hasard quand on ne fait rien
    for (;;) {
      await attendre(rand(2500, 6000));
      if (occupe || !etat || !etat.vivante) continue;
      const id = ++jeton; occupe = true;
      try {
        const bas = ['faim', 'proprete', 'sommeil'].filter(k => etat[k] < 30);
        if (bas.length && Math.random() < 0.45) await besoin(bas[Math.floor(Math.random() * bas.length)]);
        else await GESTES[prochainGeste()]();
        neutral(); tg({ ry: 0 });
      } catch (e) { if (e !== 'cancel') console.error(e); }
      if (id === jeton) occupe = false;
    }
  }

  /* ================= Actions du jeu ================= */
  async function seul(fn) {                                        // une action à la fois, la vie s'arrête pendant ce temps
    if (occupe) { annuler(); await attendre(60); }
    const id = ++jeton; occupe = true; neutral(); SP.w.t = 0;
    try { await fn(); } catch (e) { if (e !== 'cancel') console.error(e); }
    if (id === jeton) { neutral(); tg({ ry: 0 }); occupe = false; }
  }
  const manger = code => seul(async () => {
    const t = table(), plat = (NOURRITURES[code] || NOURRITURES.pain)(); plat.position.set(0, 1.06, 0); t.add(plat);
    await apparaitre(t, 1.95, 0, 0.9);
    await marcher(-0.4, 1.7); tg({ ry: 1.0 }); await anim(0.35);
    for (let b = 0; b < 3; b++) {
      tg({ rx: 0.4 }); P.bouche = 1; plat.position.x -= 0.5; await anim(0.3);                       // il prend la nourriture
      plat.scale.setScalar(Math.max(0.001, 1 - (b + 1) / 3.1)); plat.position.x += 0.5;
      texte('miam', P.x + 1.2, 2.3, 1.2, 0.5, 0.9); tg({ rx: 0.05 }); P.face = 'happy';
      await anim(0.7, t2 => { P.bouche = 0.25 + 0.4 * Math.abs(Math.sin(t2 * 12)); });                // il mâche
      P.face = 'normal';
    }
    P.bouche = null; P.face = 'happy'; texte('💖', P.x + 0.5, 3.0, 1, 1, 1.4); tg({ rx: 0, ry: 0.3 }); await anim(0.3);
    jump(6); tg({ aLz: 2.4, aRz: 2.4 }); await anim(0.2); await anim(3, grounded); await anim(0.3);
    await disparaitre(t); await marcher(0, 1.7);
  });
  const dormir = () => seul(async () => {
    const l = lit(); await apparaitre(l, -2.3, 0, 0.5);
    await marcher(-0.5, 1.7); tg({ ry: 0.15 }); P.yawn = 1; await anim(0.9); P.yawn = 0;
    tg({ sy: 0.8 }); await anim(0.2); jump(5); tg({ sy: 1.1, ry: 0 });
    const x0 = P.x; await anim(0.6, t => { P.x = x0 + (-2.3 - x0) * ease(Math.min(t / 0.6, 1)); });
    await anim(2, grounded); P.face = 'sleep'; tg({ lie: 1, sy: 1, aLz: 0.5, aRz: 0.5 }); await anim(0.7);
    l.userData.couverture.visible = true; l.userData.couverture.scale.set(0.01, 1, 1); await anim(0.4, t => l.userData.couverture.scale.x = Math.max(0.01, rebond(Math.min(t / 0.4, 1))));
    tg({ dim: 0.45 });
    for (let i = 0; i < 3; i++) { texte('Z', P.x + 0.9 + i * 0.3, 2.6 + i * 0.4, 1, 0.8 + i * 0.2, 1.8); await anim(1.0, t => { P.talk = 0; }); }
    await anim(0.6); tg({ dim: 1 }); P.face = 'normal'; tg({ lie: 0 }); await anim(0.8);
    jump(4.5); tg({ aLz: 2.8, aRz: 2.8, sy: 1.25 }); P.yawn = 1; await anim(0.9); P.yawn = 0; P.face = 'happy';
    await disparaitre(l); await marcher(0, 1.7);
  });
  const nettoyer = () => seul(async () => {
    const ep = box(0.7, 0.35, 0.5, 0xffd84a, 0, 2, 1); P.face = 'happy';
    await anim(3, (t, dt) => {
      const a = t * 5.5; ep.position.set(P.x + Math.cos(a) * 1.35, 1.2 + Math.sin(a * 1.3) * 0.7, P.z + 0.9 + Math.sin(a) * 0.4); ep.rotation.z = a;
      if (Math.random() < 0.6) bulles(ep.position.x, ep.position.y, ep.position.z, 1);
      SP.rz.t = Math.sin(t * 9) * 0.12; P.bouche = 0.55 + 0.2 * Math.sin(t * 8);
    });
    scene.remove(ep); P.bouche = null; SP.rz.t = 0; bulles(P.x, 1.4, 1, 10); await anim(0.3);
    jump(6); tg({ aLz: 2.4, aRz: 2.4 }); etoiles(P.x, 1.5, 0.5, 6); texte('propre !', P.x + 0.4, 3.2, 1, 0.7, 1.4); await anim(0.3); await anim(3, grounded); await anim(0.3);
  });
  const habiller = code => seul(async () => {
    const m = miroir(); await apparaitre(m, 2.5, 0, 0.5);
    await marcher(0.6, 1.7); tg({ ry: 0.9 }); await anim(0.4);
    porter(code); fumee(P.x, 1.6, 1, 10, 0xfff3b0); etoiles(P.x, 1.6, 0.5, 5);
    P.face = 'happy'; P.talk = 0.5;
    for (const [rz, rx, az] of [[0.12, 0, 0.5], [-0.1, -0.1, 2.2], [0.08, 0.08, 0.3]]) { tg({ rz, rx, aRz: az }); await anim(0.8); etoiles(P.x, 1.6, 0.5, 2); }
    await disparaitre(m); await marcher(0, 1.7);
  });

  /* ================= Boucle de rendu ================= */
  let T = 0, last = 0, clin = 2, finClin = 0, boilAt = 0, cleE = '', cleM = '';
  function frame(ts) {
    requestAnimationFrame(frame);
    const now = ts / 1000, dt = Math.min(now - last || 0.016, 0.033); last = now; T = now;
    if (document.hidden) return;
    for (const k of tasks.slice()) { k.t += dt; if ((k.fn && k.fn(k.t, dt) === true) || k.t >= k.dur) { tasks.splice(tasks.indexOf(k), 1); k.res(); } }
    for (const n in SP) { const s = SP[n]; s.v += (s.k * (s.t - s.x) - s.d * s.v) * dt; s.x += s.v * dt; }
    if (P.jv !== 0 || P.jy > 0) { P.jv -= 20 * dt; P.jy += P.jv * dt; if (P.jy <= 0) { P.jy = 0; P.jv = 0; SP.sy.x = 0.74; tg({ sy: 1 }); } }
    const w = SP.w.x, ph = P.ph, bob = Math.abs(Math.sin(ph)) * 0.2 * w, lie = SP.lie.x;
    const respire = lie > 0.5 ? Math.sin(T * 1.6) * 0.035 : Math.sin(T * 2.2) * 0.02;
    const sy = SP.sy.x * (1 - 0.08 * Math.cos(2 * ph) * w) + respire, sx = 1 / Math.sqrt(sy);
    root.position.set(P.x, 1.14 + P.jy + bob + lie * 0.76 - (1 - sy) * 0.95, P.z);
    bodyG.scale.set(sx, sy, sx);
    bodyG.rotation.set(SP.rx.x + (0.1 + 0.025 * P.spd) * w, SP.ry.x, SP.rz.x + Math.sin(ph) * 0.07 * w + Math.sin(T * 1.3) * 0.025 * (1 - lie) + lie * PI / 2);
    [-1, 1].forEach(s => {
      const o = s > 0 ? 0 : PI;
      feet[s].position.set(s * 0.52, -0.88 + Math.max(0, Math.cos(ph + o)) * 0.26 * w + Math.max(0, Math.sin(T * 9 + o)) * 0.1 * P.tap, 0.12 + Math.sin(ph + o) * 0.42 * w);
    });
    arms[-1].rotation.set(SP.aLx.x + Math.sin(ph) * 0.9 * w + Math.sin(T * 1.1) * 0.08, 0, -(SP.aLz.x + Math.sin(T * 1.6) * 0.07));
    arms[1].rotation.set(SP.aRx.x - Math.sin(ph) * 0.9 * w + Math.sin(T * 1.1 + 2) * 0.08, 0, SP.aRz.x + Math.sin(T * 1.6 + 1) * 0.07 + Math.sin(T * 14) * 0.35 * P.wave);
    ombre.position.set(P.x, 0.05, P.z); ombre.scale.set(1.25 / (1 + P.jy * 0.4), 0.8 / (1 + P.jy * 0.4), 1); ombre.visible = lie < 0.3;
    if (T > boilAt) { boilAt = T + 0.11; hulls.forEach(([o, k]) => o.scale.setScalar(k * (1 + rand(-0.012, 0.012)))); }
    if (T > clin) { finClin = T + 0.12; clin = T + 2 + Math.random() * 3; }
    const fs = P.face === 'normal' && T < finClin ? 'blink' : P.face;
    const eKey = fs + Math.round(SP.ex.x / 0.01) + ',' + Math.round(SP.ey.x / 0.01);
    if (eKey !== cleE) { cleE = eKey; dessinerYeux(fs, SP.ex.x, SP.ey.x); }
    let mt = P.face === 'happy' ? 0.7 : 0.38;
    if (P.bouche !== null) mt = P.bouche;
    else if (P.yawn) mt = 1;
    else mt += P.talk * 0.3 * Math.abs(Math.sin(T * 11)) + w * (0.15 + 0.25 * Math.abs(Math.sin(ph))) + 0.06 * Math.sin(T * 1.7);
    if (P.humeur === 'triste' && P.bouche === null && !P.yawn) mt = 0;
    SP.mo.t = clamp(mt, 0, 1);
    const mk = (P.humeur === 'triste' && !P.yawn ? 't' : 'n') + Math.round(clamp(SP.mo.x, 0, 1) * 14);
    if (mk !== cleM) { cleM = mk; dessinerBouche(clamp(SP.mo.x, 0, 1), P.humeur === 'triste' && !P.yawn ? 'triste' : 'n'); }
    for (let i = fx.length - 1; i >= 0; i--) {                      // effets 2D
      const f = fx[i]; f.t += dt; const u = f.t / f.d;
      if (u >= 1) { scene.remove(f.o); f.o.material.dispose(); fx.splice(i, 1); continue; }
      f.o.position.addScaledVector(f.v, dt);
      if (f.texte) f.o.material.opacity = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
      else { const s = f.s0 + (f.s1 - f.s0) * u; f.o.scale.set(s, s, 1); f.o.material.opacity = 1 - u * u; }
    }
    const d = SP.dim.x; amb.intensity = 0.5 * PI * d; sun.intensity = 0.65 * PI * d;
    basiques.forEach(m => m.color.setScalar(0.35 + 0.65 * d)); scene.background.copy(NUIT).lerp(JOUR, clamp((d - 0.45) / 0.55, 0, 1));
    R.render(scene, cam);
  }
  function taille() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; R.setSize(w, h, false);
    const a = w / h, besoin = a < 1 ? 4.2 : 11.5, d = Math.max(9, besoin / (2 * Math.tan(PI * 16 / 180) * a));
    cam.aspect = a; cam.position.set(0, a < 1 ? 3.6 : 3.2, d); cam.lookAt(0, a < 1 ? 1.8 : 2.1, 0); cam.updateProjectionMatrix();
  }
  new ResizeObserver(taille).observe(canvas); taille();
  neutral(); requestAnimationFrame(frame); vivre();

  // un toucher sur la mascotte la fait réagir
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect(); pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pt, cam);
    if (!occupe && ray.intersectObject(shell, true).length) { const id = ++jeton; occupe = true; (async () => { try { P.face = 'happy'; texte('hihi', P.x + 0.6, 3.1, 1, 0.6, 1); jump(6); tg({ aLz: 2.4, aRz: 2.4 }); await anim(0.2); await anim(3, grounded); await anim(0.4); } catch (_) {} if (id === jeton) { neutral(); occupe = false; } })(); }
  });

  return {
    manger, dormir, nettoyer, habiller, porter,
    pop: (t, c) => texte(t, P.x, 3.2, 1.2, 0.9, 1.6, c),
    maj(e) {                                                       // reçoit l'état du jeu (faim, propreté…)
      etat = e; porter(e.tenue);
      if (!e.vivante) { tg({ rz: 1.3, sy: 0.9 }); P.face = 'blink'; occupe = true; }
    }
  };
}
