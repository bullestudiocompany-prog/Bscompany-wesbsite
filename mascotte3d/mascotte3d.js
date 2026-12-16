/* Mascotte 3D v6 (cartoon 2D, guet naturel, gestes variés, défilement vers le bas/haut) — à inclure avec :
   <script type="module" src="mascotte3d/mascotte3d.js"></script> */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const CW = 260, CH = 210, BOTTOM = '4vh', UPP = 0.026;      // petite zone, collée en bas à gauche
const MSG = "L'application de jeu est en cours de création. Reviens bientôt !";
const TENUE_KEY = 'bsa-tenue';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const ease = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

function main() {
  /* ---------- DOM ---------- */
  const st = document.createElement('style');
  st.textContent =
    '#masc3d{position:fixed;left:0;bottom:' + BOTTOM + ';width:' + CW + 'px;height:' + CH + 'px;z-index:9998;pointer-events:none}' +
    '#masc-pop{position:fixed;inset:0;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center;z-index:9999;padding:20px}' +
    '#masc-pop.show{display:flex}' +
    '#masc-pop div{background:#fff;color:#222;border-radius:16px;padding:22px;max-width:320px;text-align:center;font-family:sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.3)}' +
    '#masc-pop p{margin:0 0 14px;line-height:1.4}' +
    '#masc-pop button{background:#4aa8d8;color:#fff;border:0;border-radius:10px;padding:10px 22px;font-size:16px;cursor:pointer}';
  document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'masc3d';
  const pop = document.createElement('div'); pop.id = 'masc-pop';
  pop.innerHTML = '<div><p>' + MSG + '</p><button type="button">OK</button></div>';
  document.body.append(box, pop);

  /* ---------- Scène ---------- */
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(CW, CH);
  renderer.domElement.style.display = 'block';
  box.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const D = 8;
  const HW = CW * UPP / 2, HH = CH * UPP / 2;
  const cam = new THREE.OrthographicCamera(-HW, HW, HH, -HH, 0.1, 50);   // caméra sans perspective : rendu plus « dessin »
  cam.position.set(0, 1.4, D); cam.lookAt(0, 0.4, 0); cam.updateMatrixWorld();
  const EDGE = -HW, EDGE_Z = EDGE;                                   // bord gauche de l'écran
  const PI = Math.PI;
  scene.add(new THREE.AmbientLight(0xffffff, 0.45 * PI));
  const dl = new THREE.DirectionalLight(0xffffff, 0.6 * PI); dl.position.set(-2, 3, 4); scene.add(dl);

  // rendu « dessin » : 3 teintes plates + contour noir qui « tremble » légèrement comme un trait à la main
  const ramp = new THREE.DataTexture(new Uint8Array([140, 255]), 2, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
  const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: ramp });
  const skin = toon(0x7ccdf0);
  const ink = new THREE.MeshBasicMaterial({ color: 0x151515, side: THREE.BackSide });
  const hulls = [];
  const part = (geo, mat = skin, k = 1.065) => {
    const m = new THREE.Mesh(geo, mat), o = new THREE.Mesh(geo, ink);
    o.scale.setScalar(k); o.userData.k = k; o.position.set(0.02, -0.03, 0); m.add(o); hulls.push(o); return m;
  };
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.2, depthWrite: false }));
  shadow.position.set(0, -1.15, -0.4); scene.add(shadow);

  const root = new THREE.Group(), bodyG = new THREE.Group();
  bodyG.rotation.order = 'YXZ'; root.add(bodyG); scene.add(root);
  const shell = part(new THREE.SphereGeometry(1, 48, 32)); shell.scale.set(1.1, 0.95, 1); bodyG.add(shell);

  const arms = {}, feet = {};
  [-1, 1].forEach(s => {
    const g = new THREE.Group(), shaft = part(new THREE.CapsuleGeometry(0.15, 0.3, 6, 12)), hand = part(new THREE.SphereGeometry(0.2, 16, 12));
    g.position.set(s * 1.04, -0.2, 0.05); g.add(shaft, hand); bodyG.add(g); arms[s] = { g, shaft, hand };
    const f = part(new THREE.SphereGeometry(0.3, 24, 16)); f.scale.set(1.05, 0.85, 1.2);
    f.position.set(s * 0.52, -0.88, 0.12); bodyG.add(f); feet[s] = f;
  });
  const armLen = (A, L) => { A.shaft.scale.y = L / 0.6; A.shaft.position.y = -L / 2; A.hand.position.y = -L + 0.02; };

  /* ---------- Visage en 3 calques : fixe (joues, reflet), yeux, bouche ---------- */
  function patch(azC, eC, azS, elS, cw, ch, r) {
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    shell.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24, PI / 2 + azC - azS / 2, azS, PI / 2 - eC - elS / 2, elS),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));
    return { c, g, tex, X: a => cw * (0.5 + (a - azC) / azS), Y: e => ch * (0.5 - (e - eC) / elS), W: a => a / azS * cw, H: e => e / elS * ch };
  }
  const ell = (p, a, e, w, h, col, rot = 0) => { p.g.fillStyle = col; p.g.beginPath(); p.g.ellipse(p.X(a), p.Y(e), p.W(w) / 2, p.H(h) / 2, rot, 0, 7); p.g.fill(); };
  const line = (p, pts, lw = 8) => {
    const g = p.g; g.strokeStyle = '#151515'; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    pts.forEach((q, i) => i ? g.lineTo(p.X(q[0]), p.Y(q[1])) : g.moveTo(p.X(q[0]), p.Y(q[1]))); g.stroke();
  };
  const p0 = patch(0, 0, 2.0, 1.8, 512, 461, 1.006), p1 = patch(0.06, 0.2, 1.1, 0.55, 512, 256, 1.008), p2 = patch(0.09, -0.1, 0.75, 0.55, 256, 188, 1.010);
  ell(p0, -0.68, 0.66, 0.44, 0.22, 'rgba(255,255,255,.88)', -0.6); ell(p0, -0.82, 0.38, 0.10, 0.07, 'rgba(255,255,255,.85)', -0.6);
  ell(p0, -0.55, -0.15, 0.30, 0.17, 'rgba(255,120,140,.8)'); ell(p0, 0.72, -0.13, 0.30, 0.17, 'rgba(255,120,140,.8)'); p0.tex.needsUpdate = true;

  function drawEyes(s, dx, dy) {                                       // les pupilles bougent : il regarde où il veut
    p1.g.clearRect(0, 0, p1.c.width, p1.c.height);
    [-0.30, 0.42].forEach((a, i) => {
      const x = a + dx, e = 0.2 + dy;
      if (s === 'normal') { ell(p1, x, e, 0.15, 0.28, '#151515'); ell(p1, x + 0.02, e + 0.08, 0.05, 0.07, '#fff'); }
      else if (s === 'blink') line(p1, [[x - 0.07, e], [x + 0.07, e]]);
      else if (s === 'happy') line(p1, [[x - 0.08, e - 0.03], [x, e + 0.05], [x + 0.08, e - 0.03]]);
      else if (s === 'scared') { const d = i ? -1 : 1; line(p1, [[x - 0.07 * d, e + 0.09], [x + 0.06 * d, e], [x - 0.07 * d, e - 0.09]]); }
    });
    p1.tex.needsUpdate = true;
  }
  function drawMouth(open, scared) {                                    // la bouche s'ouvre, se ferme, s'arrondit
    const p = p2, g = p.g; g.clearRect(0, 0, p.c.width, p.c.height);
    const cx = 0.09, cy = -0.03, ww = scared ? 0.17 : 0.36 - 0.05 * open;
    const x0 = p.X(cx - ww / 2), x1 = p.X(cx + ww / 2), y0 = p.Y(cy);
    g.strokeStyle = '#151515'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x0, y0);
    if (open < 0.1) { g.quadraticCurveTo(p.X(cx), p.Y(cy - 0.1), x1, y0); g.stroke(); return p.tex.needsUpdate = true; }
    const hh = p.H(open * 0.34);
    g.quadraticCurveTo(p.X(cx), y0 + p.H(0.025), x1, y0);
    g.bezierCurveTo(x1, y0 + hh * 1.35, x0, y0 + hh * 1.35, x0, y0); g.closePath();
    g.fillStyle = '#e0485a'; g.fill(); g.save(); g.clip();
    g.fillStyle = '#ff8a96'; g.beginPath(); g.ellipse(p.X(cx), y0 + hh * 1.0, p.W(ww * 0.3), hh * 0.3, 0, 0, 7); g.fill(); g.restore(); g.stroke();
    p.tex.needsUpdate = true;
  }

  /* ---------- Accessoires identiques au salon du jeu & synchro locale ---------- */
  const fp = (az, e) => new THREE.Vector3(1.1 * Math.sin(az) * Math.cos(e), 0.95 * Math.sin(e), Math.cos(az) * Math.cos(e));
  const noir = new THREE.MeshBasicMaterial({ color: 0x151515 });
  const hab = {};
  try {
    const g = new THREE.Group(), ga = fp(-0.30, 0.2), gb = fp(0.42, 0.2);
    [[-0.30, ga], [0.42, gb]].forEach(([az, p]) => {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 12, 32), noir);
      r.position.set(p.x, p.y, p.z + 0.04); r.rotation.y = az; g.add(r);
    });
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, Math.max(0.05, ga.distanceTo(gb) - 0.4), 8), noir);
    br.rotation.z = PI / 2; br.position.copy(ga).add(gb).multiplyScalar(0.5); br.position.z += 0.04; g.add(br); hab.lunettes = g;
  } catch (e) { console.error('Accessoire lunettes', e); }
  try {
    const g = new THREE.Group(), m = toon(0x6a45a0), a = part(new THREE.CylinderGeometry(0.42, 0.46, 0.55, 24), m, 1.06), b = part(new THREE.CylinderGeometry(0.75, 0.75, 0.07, 32), m, 1.1);
    a.position.y = 0.3; g.add(a, b); g.position.set(0, 0.88, 0); g.rotation.z = -0.12; hab.chapeau = g;
  } catch (e) { console.error('Accessoire chapeau', e); }
  try {
    const g = new THREE.Group(), m = toon(0xe5484d), a = part(new THREE.SphereGeometry(0.62, 24, 12, 0, PI * 2, 0, PI / 2), m, 1.06), b = part(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 24, 1, false, -PI / 2, PI), m, 1.08);
    b.position.set(0, 0.02, 0.55); b.scale.set(1, 1, 0.9); g.add(a, b); g.position.set(0, 0.8, 0.05); g.rotation.x = 0.12; hab.casquette = g;
  } catch (e) { console.error('Accessoire casquette', e); }
  try {
    const g = new THREE.Group(), m = toon(0xe5484d), c = part(new THREE.SphereGeometry(0.14, 12, 10), m, 1.1), l = part(new THREE.ConeGeometry(0.26, 0.4, 16), m, 1.1), r = part(new THREE.ConeGeometry(0.26, 0.4, 16), m, 1.1);
    l.rotation.z = PI / 2; l.position.x = -0.26; r.rotation.z = -PI / 2; r.position.x = 0.26; g.add(c, l, r); g.position.set(0, -0.5, 1.02); hab.noeud = g;
  } catch (e) { console.error('Accessoire noeud', e); }
  try {
    const g = new THREE.Group(), m = toon(0xf08a2c), t = part(new THREE.TorusGeometry(0.98, 0.17, 12, 36), m, 1.07), d = part(new THREE.BoxGeometry(0.3, 0.8, 0.14), m, 1.07);
    t.rotation.x = PI / 2; t.position.y = -0.5; d.position.set(0.45, -0.95, 0.95); d.rotation.z = 0.15; g.add(t, d); hab.echarpe = g;
  } catch (e) { console.error('Accessoire echarpe', e); }
  try {
    const g = new THREE.Group(), m = toon(0xffc72c), t = part(new THREE.CylinderGeometry(0.5, 0.55, 0.22, 20, 1, true), m, 1.08); g.add(t);
    for (let i = 0; i < 5; i++) { const c = part(new THREE.ConeGeometry(0.11, 0.32, 8), m, 1.1), a = i / 5 * PI * 2; c.position.set(Math.sin(a) * 0.5, 0.27, Math.cos(a) * 0.5); g.add(c); }
    g.position.set(0, 0.93, 0); hab.couronne = g;
  } catch (e) { console.error('Accessoire couronne', e); }
  Object.values(hab).forEach(g => { g.visible = false; bodyG.add(g); });

  let tenueActuelle = null;
  function normaliserTenue(code) {
    if (!code) return null;
    const raw = String(code).toLowerCase().trim();
    if (hab[raw]) return raw;
    if (/noeud|bow|papillon/.test(raw)) return hab.noeud ? 'noeud' : null;
    if (/chapeau|hat|haut/.test(raw)) return hab.chapeau ? 'chapeau' : null;
    if (/casquette|bonnet|cap/.test(raw)) return hab.casquette ? 'casquette' : null;
    if (/lunette|glasses|sunglasses/.test(raw)) return hab.lunettes ? 'lunettes' : null;
    if (/echarpe|scarf/.test(raw)) return hab.echarpe ? 'echarpe' : null;
    if (/couronne|crown/.test(raw)) return hab.couronne ? 'couronne' : null;
    return null;
  }
  function appliquerTenueCode(code) {
    tenueActuelle = normaliserTenue(code);
    Object.entries(hab).forEach(([k, g]) => { g.visible = k === tenueActuelle; });
  }
  function lireTenueStockee() {
    try { return localStorage.getItem(TENUE_KEY) || null; } catch (_) { return null; }
  }
  function resyncTenue() {
    appliquerTenueCode(lireTenueStockee());
  }

  window.Mascotte = {
    wear: o => {
      if (!o) return appliquerTenueCode(null);
      if (typeof o.tenue !== 'undefined') appliquerTenueCode(o.tenue);
      else {
        appliquerTenueCode(null);
        if (o.hat && hab.chapeau) hab.chapeau.visible = true;
        if (o.glasses && hab.lunettes) hab.lunettes.visible = true;
        if (o.noeud && hab.noeud) hab.noeud.visible = true;
      }
    },
    resync: resyncTenue
  };

  resyncTenue();
  addEventListener('bsa-tenue', e => {
    if (e.detail && typeof e.detail.tenue !== 'undefined') appliquerTenueCode(e.detail.tenue);
    else resyncTenue();
  });
  addEventListener('storage', e => {
    if (e.key === TENUE_KEY) appliquerTenueCode(e.newValue || null);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) resyncTenue();
  });
  addEventListener('pageshow', resyncTenue);

  /* ---------- Ressorts (rebond, élan, retour) ---------- */
  const sp = (x, k = 140, d = 11) => ({ x, v: 0, t: x, k, d });
  const SP = { ry: sp(0.15, 110, 8), rx: sp(0, 150, 12), rz: sp(0, 160, 9), aLz: sp(0.9, 150, 9), aRz: sp(0.9, 150, 9),
    aLx: sp(0, 150, 9), aRx: sp(0, 150, 9), sy: sp(1, 220, 9), w: sp(0, 40, 10), fy: sp(0, 200, 14),
    grip: sp(0, 120, 13), tuck: sp(0, 120, 12), ex: sp(0, 220, 20), ey: sp(0, 220, 20), mo: sp(0.35, 260, 22) };
  const tg = o => { for (const k in o) SP[k].t = o[k]; };
  const P = { x: EDGE - 2, jy: 0, jv: 0, ph: 0, spd: 0, tap: 0, wave: 0, flip: 0, talk: 0, dangle: 0, yawn: 0, face: 'normal' };
  const neutral = () => { tg({ ry: 0.15, rx: 0, rz: 0, aLz: 0.9, aRz: 0.9, aLx: 0, aRx: 0, sy: 1, fy: 0, grip: 0, tuck: 0, ex: 0, ey: 0 }); P.face = 'normal'; P.wave = 0; P.tap = 0; P.talk = 0; P.dangle = 0; P.yawn = 0; };

  /* ---------- Séquences ---------- */
  const tasks = [];
  const anim = (dur, fn) => new Promise((res, rej) => tasks.push({ t: 0, dur, fn, res, rej }));
  const cancel = () => tasks.splice(0).forEach(k => k.rej('cancel'));
  const tween = (o, key, to, dur) => { const f = o[key]; return anim(dur, t => { o[key] = f + (to - f) * ease(Math.min(t / dur, 1)); }); };

  const HU = new THREE.Vector3(EDGE_Z + 0.12, 0.5, 1.05), HL = new THREE.Vector3(EDGE_Z + 0.12, -0.05, 1.05);
  const GT = { U: HU, L: HL, sort: false };                                       // cibles des mains (bord de l'écran, ou composant de la page)
  const worldAt = (cx, cy, z) => {                                   // pixel du canvas -> point du monde sur le plan z
    const o = new THREE.Vector3((cx / CW) * 2 - 1, -(cy / CH) * 2 + 1, -1).unproject(cam), d = cam.getWorldDirection(new THREE.Vector3());
    return o.add(d.multiplyScalar((z - o.z) / d.z));
  };
  const hp = worldAt(CW / 2, 36, 0.3), HHU = new THREE.Vector3(hp.x - 1.0, hp.y, 0.3), HHL = new THREE.Vector3(hp.x + 1.0, hp.y, 0.3);
  const HANG_X = hp.x, HANG_JY = hp.y - 1.2;     // position suspendu par les mains
  const wa = new THREE.Vector3(), wb = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0), qa = new THREE.Quaternion();
  let T = 0, last = 0, visible = false, nextBlink = 2, blinkUntil = 0, px = 0, py = 0, boilAt = 0, keyE = '', keyM = '';
  function frame(ts) {
    requestAnimationFrame(frame);
    const now = ts / 1000, dt = Math.min(now - last || 0.016, 0.033); last = now; T = now;
    if (document.hidden || !visible) return;
    for (const k of tasks.slice()) {
      k.t += dt;
      if ((k.fn && k.fn(k.t, dt) === true) || k.t >= k.dur) { tasks.splice(tasks.indexOf(k), 1); k.res(); }
    }
    for (const n in SP) { const s = SP[n]; s.v += (s.k * (s.t - s.x) - s.d * s.v) * dt; s.x += s.v * dt; }
    if (!P.hang && (P.jv !== 0 || P.jy > 0)) {
      P.jv -= 20 * dt; P.jy += P.jv * dt;
      if (P.jy <= 0) { P.jy = 0; P.jv = 0; SP.sy.x = 0.74; tg({ sy: 1, fy: 0 }); }
    }
    const w = SP.w.x, ph = P.ph, bob = Math.abs(Math.sin(ph)) * 0.2 * w;
    const sy = SP.sy.x * (1 - 0.08 * Math.cos(2 * ph) * w) + Math.sin(T * 2.2) * 0.02, sx = 1 / Math.sqrt(sy);
    root.position.set(P.x, P.jy + bob - (1 - sy) * 0.95 + Math.sin(T * 26) * 0.015 * P.dangle, 0);
    bodyG.scale.set(sx, sy, sx);
    bodyG.rotation.set(SP.rx.x + (0.1 + 0.025 * P.spd) * w + P.flip, SP.ry.x, SP.rz.x + Math.sin(ph) * 0.07 * w + Math.sin(T * 1.3) * 0.025 + Math.sin(T * 8) * 0.07 * P.dangle);
    [-1, 1].forEach(s => {
      const o = s > 0 ? 0 : PI;
      feet[s].position.set(s * 0.52 + Math.sin(T * 13 + o) * 0.1 * P.dangle,
        -0.88 + Math.max(0, Math.cos(ph + o)) * 0.26 * w + Math.max(0, Math.sin(T * 9 + o)) * 0.1 * P.tap + Math.max(0, Math.sin(T * 13 + o)) * 0.4 * P.dangle + SP.fy.x,
        0.12 + Math.sin(ph + o) * 0.42 * w);
      const fk = SP.tuck.x, fq = feet[s].position; fq.x += (-0.95 - fq.x) * fk; fq.y += (-0.7 - fq.y) * fk; fq.z += (-0.1 - fq.z) * fk;
    });
    arms[-1].g.rotation.set(SP.aLx.x + Math.sin(ph) * 0.9 * w + Math.sin(T * 1.1) * 0.08, 0, -(SP.aLz.x + Math.sin(T * 1.6) * 0.07));
    arms[1].g.rotation.set(SP.aRx.x - Math.sin(ph) * 0.9 * w + Math.sin(T * 1.1 + 2) * 0.08, 0, SP.aRz.x + Math.sin(T * 1.6 + 1) * 0.07 + Math.sin(T * 14) * 0.35 * P.wave);
    root.updateMatrixWorld(true);
    const gk = SP.grip.x;                                            // les mains vont s'agripper au bord de l'écran
    const gu = typeof GT.U === 'function' ? GT.U() : GT.U, gl = typeof GT.L === 'function' ? GT.L() : GT.L;
    let pairs = [[-1, gl], [1, gu]];
    if (GT.sort && gu && gl) {                                       // suspendu : chaque main va du côté de son épaule
      arms[-1].g.getWorldPosition(wa); arms[1].g.getWorldPosition(wb);
      const lo = gu.x < gl.x ? gu : gl, hi = lo === gu ? gl : gu;
      pairs = wa.x < wb.x ? [[-1, lo], [1, hi]] : [[-1, hi], [1, lo]];
    }
    pairs.forEach(([s, tw]) => {
      const A = arms[s]; let L = 0.62;
      if (gk > 0.01 && tw) {
        const dir = bodyG.worldToLocal(tw.clone()).sub(A.g.position), len = dir.length();
        qa.setFromUnitVectors(DOWN, dir.normalize()); A.g.quaternion.slerp(qa, clamp(gk, 0, 1)); L = 0.62 + (len - 0.62) * gk;
      }
      armLen(A, L);
    });
    shadow.visible = !P.hang; shadow.position.x = P.x; shadow.scale.set(1.1 / (1 + P.jy * 0.5), 0.2 / (1 + P.jy * 0.5), 1);
    if (T > boilAt) { boilAt = T + 0.11; hulls.forEach(o => o.scale.setScalar(o.userData.k * (1 + rand(-0.012, 0.012)))); }   // trait « à la main »
    if (T > nextBlink) { blinkUntil = T + 0.12; nextBlink = T + 2 + Math.random() * 3; }
    const fs = P.face === 'normal' && T < blinkUntil ? 'blink' : P.face;
    const eKey = fs + Math.round(SP.ex.x / 0.01) + ',' + Math.round(SP.ey.x / 0.01);
    if (eKey !== keyE) { keyE = eKey; drawEyes(fs, SP.ex.x, SP.ey.x); }
    // bouche : toujours vivante (parle, halète en marchant, s'ouvre en grand quand il rit ou a peur)
    let mt = P.face === 'happy' ? 0.7 : 0.38;
    if (P.face === 'scared' || P.yawn) mt = 1;
    else mt += P.talk * 0.3 * Math.abs(Math.sin(T * 11)) + w * (0.15 + 0.25 * Math.abs(Math.sin(ph))) + 0.08 * Math.sin(T * 1.7);
    SP.mo.t = clamp(mt, 0, 1);
    const mKey = (P.face === 'scared' ? 's' : 'n') + Math.round(clamp(SP.mo.x, 0, 1) * 14);
    if (mKey !== keyM) { keyM = mKey; drawMouth(clamp(SP.mo.x, 0, 1), P.face === 'scared'); }
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);

  /* ---------- Actions ---------- */
  async function walkTo(x, speed = 1.7) {
    const dir = Math.sign(x - P.x) || 1;
    tg({ ry: -dir * 0.35, sy: 0.92, aLz: 0.5, aRz: 0.5 }); await anim(0.1); tg({ ry: dir * 1.1, sy: 1 }); await anim(0.28);
    SP.w.t = 1; P.spd = speed;
    await anim(99, (t, dt) => { if ((x - P.x) * dir <= 0) return true; P.x += dir * speed * dt; P.ph += speed * 5.7 * dt; });
    SP.w.t = 0; await anim(0.2);
  }
  // Il guette comme derrière une porte : d'abord les deux mains sur le bord, puis la tête est poussée dehors
  const HE1 = new THREE.Vector3(EDGE_Z + 0.12, 0.5, 1.05), HE2 = new THREE.Vector3(EDGE_Z + 0.4, -0.3, 1.05);
  const loc = (x, y, z) => () => bodyG.localToWorld(new THREE.Vector3(x, y, z));   // point relatif au corps (main sur le front, etc.)
  const peekStyles = [[null, HE1], [HE2, HE1], [loc(0.45, 0.64, 0.95), HE1]];       // [bras visible, bras côté bord] : jamais la même pose
  async function peek() {
    neutral(); const ps = peekStyles[Math.floor(Math.random() * peekStyles.length)];
    GT.sort = false; GT.U = ps[0]; GT.L = ps[1]; P.x = EDGE - 1.7; tg({ ry: 0.6, grip: 1, tuck: 1 }); await anim(0.45);
    tg({ sy: 0.88 }); await anim(0.12); tg({ sy: 1, rz: -0.05 }); await tween(P, 'x', EDGE - 0.3, 0.5);
    for (const [ry, rx, ex, ey, d] of [[0.45, 0, -0.07, 0, 0.8], [0.9, 0, 0.07, 0, 0.8], [0.6, -0.25, 0, 0.05, 0.7], [0.6, 0.25, 0, -0.05, 0.7], [0.6, 0, 0, 0, 0.4]]) {
      tg({ ry, rx, ex, ey }); await anim(d);
    }
    await anim(rand(0.6, 2), () => { tg({ ry: 0.6 + clamp(px / 400, -1, 1) * 0.3, rx: clamp(py / 400, -1, 1) * 0.2, ex: clamp(px / 400, -1, 1) * 0.07, ey: -clamp(py / 400, -1, 1) * 0.05 }); });
    tg({ grip: 0, tuck: 0, ex: 0, ey: 0, rx: 0 }); await anim(0.25);        // plus rien ne bouge : il sort
  }
  async function lookAround() {
    const dirs = [[-0.8, 0.05, -0.07, 0], [0.8, 0.05, 0.07, 0], [-0.4, -0.15, 0, 0.04], [0.5, -0.2, 0.05, 0.04]];   // [ry, rx, ex, ey]
    for (let i = 2 + Math.floor(Math.random() * 3); i > 0; i--) {
      const [ry, rx, ex, ey] = dirs[Math.floor(Math.random() * dirs.length)]; tg({ ry, rx, ex, ey }); await anim(rand(0.5, 0.9));
    }
    tg({ ry: 0.15, rx: 0, ex: 0, ey: 0 }); await anim(0.4);
  }
  const grounded = () => P.jy === 0 && P.jv === 0;
  const G = {
    async coucou() { P.face = 'happy'; P.talk = 1; tg({ ry: 0.1, aRz: 2.4, rz: 0.05 }); await anim(0.3); P.wave = 1; await anim(2); P.wave = 0; },
    async saut() {
      for (let i = 0; i < 2; i++) {
        tg({ sy: 0.7 }); P.face = 'happy'; P.talk = 1; await anim(0.22);
        P.jv = 7; tg({ sy: 1.15, aLz: 2.4, aRz: 2.4, fy: 0.22, ry: 0.15 }); await anim(0.15); await anim(3, grounded); await anim(0.25);
      }
    },
    async roulade() {
      tg({ sy: 0.72, ry: 0 }); P.face = 'happy'; await anim(0.25);
      P.jv = 6.5; tg({ sy: 1.1, aLz: 2.2, aRz: 2.2, fy: 0.2 });
      await anim(3, t => { P.flip = Math.min(t / 0.65, 1) * PI * 2; return t > 0.15 && grounded(); });
      P.flip = 0; await anim(0.3);
    },
    async cherche() {                                                // main sur le front : « il est où, le gars ? »
      GT.sort = false; GT.U = loc(0.45, 0.64, 0.95); tg({ ry: 0.2, grip: 1, rx: -0.05, aLz: 0.4 }); await anim(0.4);
      for (const [ry, ex] of [[-0.6, -0.07], [0.7, 0.07], [-0.3, -0.05]]) { tg({ ry, ex }); await anim(rand(0.6, 0.9)); }
      P.face = 'happy'; tg({ ex: 0 }); await anim(0.3);
    },
    async gratte() {                                                 // il se gratte la tête, perplexe
      GT.sort = false; GT.U = () => bodyG.localToWorld(new THREE.Vector3(0.35 + Math.sin(T * 18) * 0.14, 0.95, 0.5));
      tg({ ry: 0.1, grip: 1, rz: 0.1 }); P.talk = 0.6; await anim(rand(1.4, 2.2));
    },
    async etire() {                                                  // grand étirement avec bâillement
      P.yawn = 1; tg({ sy: 0.82 }); await anim(0.3);
      tg({ sy: 1.28, aLz: 2.9, aRz: 2.9, ry: 0 }); await anim(0.9); tg({ sy: 0.9, aLz: 0.6, aRz: 0.6 }); await anim(0.35); P.yawn = 0;
    },
    async trebuche() {                                               // il trébuche sur rien et se rattrape
      tg({ ry: 0.7, aLz: 0.6, aRz: 0.6 }); SP.w.t = 1; P.spd = 1.5;
      await anim(0.45, (t, dt) => { P.x += 1.5 * dt; P.ph += 1.5 * 5.7 * dt; });
      SP.w.t = 0; tg({ rx: 0.5, aLz: 2.4, aRz: 2.4, sy: 0.9 }); P.face = 'scared'; await anim(0.3);
      tg({ rx: -0.12, sy: 1.1 }); await anim(0.25); P.face = 'happy'; tg({ rx: 0, sy: 1 }); await anim(0.45);
    },
    async danse() {
      P.face = 'happy'; P.tap = 1; P.talk = 1;
      for (let i = 0; i < 4; i++) { tg({ rz: 0.14, aLz: 2.2, aRz: 0.4 }); await anim(0.33); tg({ rz: -0.14, aLz: 0.4, aRz: 2.2 }); await anim(0.33); }
    }
  };

  let bag = [], lastG = '';
  const nextGesture = () => {
    if (!bag.length) { bag = Object.keys(G).sort(() => Math.random() - 0.5); if (bag[bag.length - 1] === lastG) bag.reverse(); }
    return lastG = bag.pop();
  };
  let mode = 'away', lastPop = -99, runId = 0, scrolling = false;
  const alive = id => { if (id !== runId) throw 'cancel'; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function life() {
    const id = ++runId; mode = 'life'; visible = true; neutral(); P.hang = false; setBox(0, homeTop());
    try {
      for (;;) {
        await peek();
        if (Math.random() < 0.2) { tg({ grip: 0, tuck: 0 }); await tween(P, 'x', EDGE - 1.7, 0.4); await anim(rand(1, 2)); continue; }   // fausse sortie
        await walkTo(EDGE + rand(1.8, 3.2), rand(1.2, 2));            // il sort : rien ne se passe
        neutral(); if (Math.random() < 0.75) await lookAround();
        for (let i = 1 + Math.floor(Math.random() * 3); i > 0; i--) { await G[nextGesture()](); neutral(); await anim(rand(0.4, 1.4)); }
        await walkTo(EDGE - 1.8, rand(1.2, 2.2));                    // il retourne derrière le bord
        if (Math.random() < 0.4) { visible = false; await sleep(rand(8000, 16000)); alive(id); visible = true; }   // parfois il disparaît un moment
      }
    } catch (e) { if (e !== 'cancel') console.error(e); }
  }
  async function flee(popup) {                                       // surprise, demi-tour, il court et disparaît
    runId++; mode = 'flee'; cancel(); P.hang = false; P.flip = 0; P.wave = 0; P.tap = 0; P.talk = 0; P.face = 'scared'; SP.w.t = 0;
    if (popup) lastPop = T;
    try {
      P.jv = 4.5; tg({ sy: 1.15, aLz: 2.5, aRz: 2.5, fy: 0.15, ry: 0, rx: -0.1, grip: 0, ex: 0, ey: 0 }); await anim(0.15); await anim(2, grounded);
      tg({ ry: -1.3, rx: 0, aLz: 0.5, aRz: 0.5, fy: 0, sy: 1 }); await anim(0.3);
      SP.w.t = 1; P.spd = 6.5;
      await anim(99, (t, dt) => { P.x -= 6.5 * dt; P.ph += 6.5 * 3.4 * dt; return P.x < EDGE - 2.8; });
    } catch (e) { if (e !== 'cancel') console.error(e); return; }
    visible = false; SP.w.t = 0; mode = 'away';
    if (popup) { if (window.BSAuth) window.BSAuth.ouvrirOuJouer(); else pop.classList.add('show'); }   // clic : inscription ou jeu
  }
  const restart = () => { if (mode === 'life' || window.BULLO_SEUL_FORMULAIRE || pop.classList.contains('show')) return; cancel(); life(); };
  pop.addEventListener('click', e => {
    if (e.target === pop || e.target.tagName === 'BUTTON') { pop.classList.remove('show'); setTimeout(restart, 800); }
  });

  /* ---------- Souris / doigt ---------- */
  function screenPos() {
    const v = new THREE.Vector3(P.x, P.jy + 0.2, 0).project(cam), r = box.getBoundingClientRect();
    return { x: r.left + (v.x + 1) / 2 * CW, y: r.top + (1 - v.y) / 2 * CH };
  }
  addEventListener('pointerdown', e => {                             // toucher : il se retourne, court, puis la pop-up
    if (mode !== 'life' || !visible || pop.classList.contains('show')) return;
    const p = screenPos(); if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 65) flee(true);
  });
  addEventListener('pointermove', e => {
    const p = screenPos(), d = Math.hypot(e.clientX - p.x, e.clientY - p.y - 20);
    px = e.clientX - p.x; py = e.clientY - p.y;
    if (e.pointerType !== 'mouse' || pop.classList.contains('show')) return;
    if (mode === 'life' && visible && d < 90) flee(T - lastPop > 60 && !(window.BSAuth && window.BSAuth.connecte));   // inscrit : il se cache seulement      // souris près de sa tête : il se cache
    else if (mode === 'away' && Math.hypot(e.clientX, e.clientY - (box.getBoundingClientRect().top + CH / 2)) > 300 && !scrolling) restart();
  });

  /* ---------- Défilement de la page ---------- */
  let boxX = 0, boxY = 0, hangEl = null, release = false, scrollTimer = 0;
  const homeTop = () => innerHeight - CH - parseFloat(getComputedStyle(box).bottom);
  function setBox(x, y) { boxX = x; boxY = y; box.style.transform = 'translate(' + x + 'px,' + (y - homeTop()) + 'px)'; }
  const tryRestart = () => scrolling ? setTimeout(tryRestart, 800) : setTimeout(() => { if (!scrolling) restart(); else tryRestart(); }, 2000);

  // composant de la page auquel il peut s'accrocher : lien, bouton, titre, image… (ou tout élément marqué data-mascotte-grip)
  function pickAnchor() {
    const p = screenPos(); let best = null, bd = 520;
    document.querySelectorAll('a,button,h1,h2,h3,img,input,textarea,[data-mascotte-grip]').forEach(el => {
      if (box.contains(el) || pop.contains(el)) return;
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 16 || r.top < 70 || r.bottom > innerHeight - 8 || r.left < -10 || r.right > innerWidth + 10) return;
      const d = Math.hypot(r.left + r.width / 2 - p.x, r.top - p.y);
      if (d < bd) { bd = d; best = el; }
    });
    return best;
  }
  const hangBox = () => {                                            // le bord haut du composant : si il sort de l'écran, il reste collé en haut
    const r = hangEl.getBoundingClientRect();
    return { x: clamp(r.left + r.width / 2, 30, innerWidth - 30) - CW / 2, y: clamp(r.top, 8, innerHeight - 70) - 36 };
  };
  async function grab(el) {
    runId++; cancel(); mode = 'hang'; hangEl = el; release = false;
    P.flip = 0; P.wave = 0; P.tap = 0; P.talk = 0; P.jv = 0; P.hang = true; SP.w.t = 0; P.face = 'scared'; GT.U = HHU; GT.L = HHL; GT.sort = true;
    const B0 = { x: boxX, y: boxY }, x0 = P.x, y0 = P.jy;
    try {
      P.dangle = 1; tg({ ry: PI, rx: 0, rz: 0, aLz: 2.6, aRz: 2.6, sy: 0.85, fy: 0.15, tuck: 0, ex: 0, ey: 0 }); await anim(0.12);
      tg({ sy: 1.12, grip: 1 });
      await anim(0.45, t => {                                       // il bondit et attrape le composant
        const u = ease(Math.min(t / 0.45, 1)), T1 = hangBox();
        setBox(B0.x + (T1.x - B0.x) * u, B0.y + (T1.y - B0.y) * u - Math.sin(u * PI) * 60);
        P.x = x0 + (HANG_X - x0) * u; P.jy = y0 + (HANG_JY - y0) * u;
      });
      tg({ sy: 1 }); SP.w.t = 0.6;
      await anim(1e9, (t, dt) => { const T1 = hangBox(); setBox(T1.x, T1.y); P.ph += 4 * dt; return release; });   // suspendu, les jambes battent
      SP.grip.t = 0; SP.w.t = 0; tg({ aLz: 2.5, aRz: 2.5 }); hangEl = null;
      let vy = 0;                                                    // il lâche : chute jusqu'en bas de l'écran
      await anim(5, (t, dt) => { vy += 3000 * dt; setBox(boxX, Math.min(boxY + vy * dt, homeTop())); return boxY >= homeTop(); });
      P.hang = false; P.dangle = 0; tg({ aLz: 0.5, aRz: 0.5 }); await anim(1, grounded); await anim(0.35);   // atterrit, sonné
      if (boxX < 0) { P.x += boxX * UPP; setBox(0, boxY); }
      SP.ry.x -= 2 * PI; tg({ ry: -1.3 }); await anim(0.3); SP.w.t = 1; P.spd = 8;      // puis il court se cacher
      await anim(99, (t, dt) => {
        P.ph += 8 * 3.4 * dt;
        if (boxX > 0) { setBox(Math.max(0, boxX - 8 / UPP * dt), boxY); return false; }
        P.x -= 8 * dt; return P.x < EDGE - 2.8;
      });
    } catch (e) { if (e !== 'cancel') console.error(e); return; }
    visible = false; SP.w.t = 0; mode = 'away'; tryRestart();
  }
  async function retreat() {                                         // il sent qu'on scrolle : il court se cacher
    runId++; mode = 'retreat'; cancel(); P.flip = 0; P.wave = 0; P.tap = 0; P.talk = 0; P.face = 'scared'; SP.w.t = 0;
    try {
      const v = ['run', 'hop', 'dash'][Math.floor(Math.random() * 3)];   // il se cache de différentes façons
      tg({ ry: -1.3, rx: 0, aLz: 0.5, aRz: 0.5, grip: 0, tuck: 0, ex: 0, ey: 0, sy: v === 'dash' ? 0.7 : 1, fy: 0 }); await anim(v === 'dash' ? 0.35 : 0.25);
      if (v === 'hop') {
        P.face = 'happy';
        await anim(99, (t, dt) => { P.x -= 3.4 * dt; if (grounded()) { P.jv = 5.5; SP.sy.x = 0.8; tg({ sy: 1.12, aLz: 2.2, aRz: 2.2 }); } return P.x < EDGE - 2.8; });
      } else {
        const sp = v === 'dash' ? 10 : 6; SP.w.t = 1; P.spd = sp; tg({ sy: 1 });
        await anim(99, (t, dt) => { P.x -= sp * dt; P.ph += sp * 3.4 * dt; return P.x < EDGE - 2.8; });
      }
    } catch (e) { if (e !== 'cancel') console.error(e); return; }
    visible = false; SP.w.t = 0; mode = 'away'; tryRestart();
  }
  function onScrollStart(up) {
    if (mode !== 'life' || !visible || pop.classList.contains('show')) return;
    const el = !up && P.x > EDGE + 1.6 ? pickAnchor() : null;              // loin du bord : il s'accroche ; près du bord : il rentre
    el ? grab(el) : retreat();
  }
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const dy = scrollY - lastY; lastY = scrollY;
    if (!scrolling) { scrolling = true; onScrollStart(dy < 0); }
    clearTimeout(scrollTimer); scrollTimer = setTimeout(() => { scrolling = false; release = true; }, 450);
  }, { passive: true });

  /* ---------- La mascotte dans le formulaire d'inscription et dans la page du jeu ---------- */
  const SOL = CH / 2 + 1.55 / UPP;                                   // hauteur des pieds dans le canvas (px)
  const sur = p => p.catch(e => { if (e !== 'cancel') throw e; });
  const poser = (cx, sol) => setBox(cx - CW / 2, sol - SOL);
  function reprendre() {                                             // prend la main sur la mascotte (plus de vie autonome)
    runId++; cancel(); mode = 'form'; visible = true; hangEl = null; release = true;
    Object.assign(P, { hang: false, flip: 0, wave: 0, tap: 0, talk: 0, dangle: 0, yawn: 0, jv: 0, jy: 0, x: 0, face: 'normal' });
    SP.w.t = 0; GT.sort = false; neutral(); box.style.zIndex = 100000;
  }
  window.BulloForm = {
    poser,
    entrer(r) {                                                      // elle arrive en courant sur le bord haut du formulaire
      reprendre(); poser(r.left - 100, r.top);
      return this.deplacer(r.left - 100, r.top, r.left + r.width / 2, r.top, 600, { vitesse: 5, ry: 1.1 }).then(() => tg({ ry: 0.2 }));
    },
    epingler(el) {                                                   // page du jeu : elle vit sur cet élément
      reprendre(); tg({ ry: 0.2 });
      const suivre = () => { const r = el.getBoundingClientRect(); poser(r.left + r.width / 2, r.bottom - 4); requestAnimationFrame(suivre); };
      suivre();
    },
    deplacer(x0, y0, x1, y1, ms, o = {}) {                           // course d'un point (pieds, en px écran) à un autre
      const v = o.vitesse || 7, f = o.facil || ease;
      tg({ ry: o.ry !== undefined ? o.ry : (x1 >= x0 ? 1.1 : -1.1), aLz: 0.5, aRz: 0.5 }); SP.w.t = 1; P.spd = v;
      return sur(anim(ms / 1000, (t, dt) => {
        const p = f(Math.min(t / (ms / 1000), 1));
        poser(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p); P.ph += v * 3.4 * dt; if (o.onFrame) o.onFrame(p);
      }).then(() => { SP.w.t = 0; }));
    },
    sauterVers(x, sol, ms) {                                         // saut en arc, bras en l'air
      const x0 = boxX + CW / 2, y0 = boxY + SOL;
      P.face = 'happy'; tg({ ry: 0.2, aLz: 2.2, aRz: 2.2, sy: 1.1 });
      return sur(anim(ms / 1000, t => {
        const u = ease(Math.min(t / (ms / 1000), 1));
        poser(x0 + (x - x0) * u, y0 + (sol - y0) * u - Math.sin(u * PI) * 55);
      }).then(() => { SP.sy.x = 0.8; tg({ sy: 1, aLz: 0.9, aRz: 0.9 }); P.face = 'normal'; }));
    },
    regarder(x, y) {                                                 // elle tourne la tête vers un point de l'écran
      const c = screenPos(), dx = x - c.x, dy = y - c.y;
      tg({ ry: clamp(dx / 260, -1, 1) * 0.9, rx: clamp(dy / 300, -0.3, 0.5), ex: clamp(dx / 260, -1, 1) * 0.07, ey: -clamp(dy / 300, -1, 1) * 0.04 });
    },
    yeux(ferme) { P.face = ferme ? 'blink' : 'normal'; },
    saut() { if (grounded()) { SP.sy.x = 0.8; P.jv = 6.5; tg({ sy: 1.1 }); } },
    peur() { P.face = 'scared'; setTimeout(() => { if (P.face === 'scared') P.face = 'normal'; }, 1300); },
    content() { P.face = 'happy'; this.saut(); setTimeout(() => { if (P.face === 'happy') P.face = 'normal'; }, 900); },
    mort(oui) { if (oui === this._mort) return; this._mort = oui; if (oui) { tg({ rz: 1.3, sy: 0.9, aLz: 0.4, aRz: 0.4 }); P.face = 'blink'; } else { neutral(); tg({ ry: 0.2 }); } },
    sortir() { box.style.zIndex = ''; neutral(); SP.w.t = 0; setBox(0, homeTop()); P.x = EDGE - 2.8; visible = false; mode = 'away'; }
  };
  addEventListener('bsa-ferme', () => setTimeout(restart, 800));   // le formulaire est fermé : il revient
  if (!window.BULLO_SEUL_FORMULAIRE) setTimeout(life, 1200);
}

try { main(); } catch (e) { console.warn('Mascotte 3D indisponible :', e); }
