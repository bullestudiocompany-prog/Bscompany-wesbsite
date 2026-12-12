/* Mascotte 3D v2 — à inclure avec :
   <script type="module" src="mascotte3d/mascotte3d.js"></script>
   Tout est construit en code, rien d'autre à installer. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const CW = 380, CH = 300, BOTTOM = '8vh';
const MSG = "L'application de jeu est en cours de création. Reviens bientôt !";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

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
  const D = 8, UPP = 0.0175;                                   // distance caméra, unités par pixel
  const cam = new THREE.PerspectiveCamera(2 * Math.atan(CH * UPP / 2 / D) * 180 / Math.PI, CW / CH, 0.1, 50);
  cam.position.set(0, 1.4, D); cam.lookAt(0, 0.4, 0); cam.updateMatrixWorld();
  // abscisse (monde) du bord gauche de l'écran
  const ray = new THREE.Vector3(-1, 0, 0.5).unproject(cam).sub(cam.position).normalize();
  const EDGE = cam.position.x + ray.x * (-cam.position.z / ray.z);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6aa8d0, 1.7));
  const dl = new THREE.DirectionalLight(0xffffff, 1.5); dl.position.set(-2, 3, 4); scene.add(dl);

  const skin = new THREE.MeshStandardMaterial({ color: 0x72c9ee, roughness: 0.35 });
  const ink = new THREE.MeshBasicMaterial({ color: 0x151515, side: THREE.BackSide });
  const part = (geo, mat = skin, k = 1.07) => {
    const m = new THREE.Mesh(geo, mat), o = new THREE.Mesh(geo, ink);
    o.scale.setScalar(k); m.add(o); return m;
  };
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.13; scene.add(shadow);

  const root = new THREE.Group(), bodyG = new THREE.Group();
  bodyG.rotation.order = 'YXZ';                                   // le « devant » reste celui du personnage
  root.add(bodyG); scene.add(root);
  const shell = part(new THREE.SphereGeometry(1, 48, 32)); shell.scale.set(1.1, 0.95, 1); bodyG.add(shell);
  const arms = {}, feet = {};
  [-1, 1].forEach(s => {
    const a = new THREE.Group(), c = part(new THREE.CapsuleGeometry(0.17, 0.32, 6, 12));
    c.position.y = -0.3; a.add(c); a.position.set(s * 1.04, -0.2, 0.05); bodyG.add(a); arms[s] = a;
    const f = part(new THREE.SphereGeometry(0.3, 24, 16)); f.scale.set(1.05, 0.85, 1.2);
    f.position.set(s * 0.52, -0.88, 0.12); bodyG.add(f); feet[s] = f;
  });

  /* ---------- Visage (canvas collé sur la sphère) ---------- */
  const PL = 2, TL = 1.8, PS = Math.PI / 2 - PL / 2, TS = Math.PI / 2 - TL / 2;
  const C = document.createElement('canvas'); C.width = 1024; C.height = 922;
  const g = C.getContext('2d');
  const X = a => C.width * (0.5 + a / PL), Y = e => C.height * ((TL / 2 - e) / TL);
  const ell = (a, e, w, h, col, rot = 0) => {
    g.fillStyle = col; g.beginPath(); g.ellipse(X(a), Y(e), w / PL * C.width / 2, h / TL * C.height / 2, rot, 0, 7); g.fill();
  };
  const line = pts => {
    g.strokeStyle = '#151515'; g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke();
  };
  const tex = new THREE.CanvasTexture(C); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  let faceNow = '';
  function setFace(s) {
    if (s === faceNow) return; faceNow = s;
    g.clearRect(0, 0, C.width, C.height);
    ell(-0.68, 0.66, 0.44, 0.22, 'rgba(255,255,255,.85)', -0.6); ell(-0.82, 0.38, 0.10, 0.07, 'rgba(255,255,255,.8)', -0.6);
    ell(-0.55, -0.15, 0.30, 0.17, 'rgba(255,120,140,.75)'); ell(0.72, -0.13, 0.30, 0.17, 'rgba(255,120,140,.75)');
    [-0.30, 0.42].forEach((a, i) => {
      if (s === 'normal') { ell(a, 0.2, 0.15, 0.28, '#151515'); ell(a + 0.02, 0.28, 0.05, 0.07, '#fff'); }
      else if (s === 'blink') line([[a - 0.07, 0.2], [a + 0.07, 0.2]]);
      else if (s === 'happy') line([[a - 0.08, 0.17], [a, 0.25], [a + 0.08, 0.17]]);
      else if (s === 'scared') { const d = i ? -1 : 1; line([[a - 0.07 * d, 0.29], [a + 0.06 * d, 0.2], [a - 0.07 * d, 0.11]]); }
    });
    if (s === 'scared') { ell(0.09, -0.14, 0.14, 0.2, '#151515'); ell(0.09, -0.14, 0.09, 0.13, '#e0485a'); }
    else { ell(0.09, -0.1, 0.38, 0.28, '#151515'); ell(0.09, -0.1, 0.31, 0.21, '#e0485a'); ell(0.09, -0.15, 0.18, 0.08, '#ff8a96'); }
    tex.needsUpdate = true;
  }
  shell.add(new THREE.Mesh(new THREE.SphereGeometry(1.006, 48, 32, PS, PL, TS, TL),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })));
  setFace('normal');

  /* ---------- Accessoires de test ---------- */
  const fp = (az, e) => new THREE.Vector3(1.1 * Math.sin(az) * Math.cos(e), 0.95 * Math.sin(e), Math.cos(az) * Math.cos(e));
  const dark = new THREE.MeshStandardMaterial({ color: 0x5b3a8c, roughness: 0.5 });
  const hat = new THREE.Group(), h1 = part(new THREE.CylinderGeometry(0.42, 0.46, 0.55, 24), dark, 1.06); h1.position.y = 0.3;
  hat.add(h1, part(new THREE.CylinderGeometry(0.75, 0.75, 0.07, 32), dark, 1.1));
  hat.position.set(0, 0.88, 0); hat.rotation.z = -0.12; hat.visible = false; bodyG.add(hat);
  const gm = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.3 }), glasses = new THREE.Group();
  const ga = fp(-0.30, 0.2), gb = fp(0.42, 0.2);
  [[-0.30, ga], [0.42, gb]].forEach(([az, p]) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 12, 32), gm);
    r.position.set(p.x, p.y, p.z + 0.04); r.rotation.y = az; glasses.add(r);
  });
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, Math.max(0.05, ga.distanceTo(gb) - 0.4), 8), gm);
  bridge.rotation.z = Math.PI / 2; bridge.position.copy(ga).add(gb).multiplyScalar(0.5); bridge.position.z += 0.04;
  glasses.add(bridge); glasses.visible = false; bodyG.add(glasses);
  window.Mascotte = { wear: o => { hat.visible = !!o.hat; glasses.visible = !!o.glasses; } };

  /* ---------- Ressorts : donnent le côté « animé » (rebond, élan, retour) ---------- */
  const sp = (x, k = 140, d = 11) => ({ x, v: 0, t: x, k, d });
  const SP = { ry: sp(0.15, 90, 10), rx: sp(0, 150, 12), rz: sp(0, 160, 9), aLz: sp(0.9, 150, 9), aRz: sp(0.9, 150, 9),
    aLx: sp(0, 150, 9), aRx: sp(0, 150, 9), sy: sp(1, 220, 11), w: sp(0, 40, 10), fy: sp(0, 200, 14) };
  const tg = o => { for (const k in o) SP[k].t = o[k]; };
  const P = { x: EDGE - 3, jy: 0, jv: 0, ph: 0, spd: 0, tap: 0, wave: 0, flip: 0, face: 'normal' };
  const neutral = () => { tg({ ry: 0.15, rx: 0, rz: 0, aLz: 0.9, aRz: 0.9, aLx: 0, aRx: 0, sy: 1, fy: 0 }); P.face = 'normal'; P.wave = 0; P.tap = 0; };

  /* ---------- Tâches (séquences) ---------- */
  const tasks = [];
  const anim = (dur, fn) => new Promise((res, rej) => tasks.push({ t: 0, dur, fn, res, rej }));
  const cancel = () => tasks.splice(0).forEach(k => k.rej('cancel'));

  let T = 0, last = 0, visible = false, nextBlink = 2, blinkUntil = 0, px = 0, py = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    const now = ts / 1000, dt = Math.min(now - last || 0.016, 0.033); last = now; T = now;
    if (document.hidden || !visible) return;
    for (const k of tasks.slice()) {
      k.t += dt;
      if ((k.fn && k.fn(k.t, dt) === true) || k.t >= k.dur) { tasks.splice(tasks.indexOf(k), 1); k.res(); }
    }
    for (const n in SP) { const s = SP[n]; s.v += (s.k * (s.t - s.x) - s.d * s.v) * dt; s.x += s.v * dt; }
    if (P.jv !== 0 || P.jy > 0) {                                    // saut
      P.jv -= 20 * dt; P.jy += P.jv * dt;
      if (P.jy <= 0) { P.jy = 0; P.jv = 0; SP.sy.x = 0.74; tg({ sy: 1, fy: 0 }); }
    }
    const w = SP.w.x, ph = P.ph, bob = Math.abs(Math.sin(ph)) * 0.14 * w;
    const sy = SP.sy.x * (1 - 0.04 * Math.cos(2 * ph) * w) + Math.sin(T * 2.2) * 0.02, sx = 1 / Math.sqrt(sy);
    root.position.set(P.x, P.jy + bob - (1 - sy) * 0.95, 0);
    bodyG.scale.set(sx, sy, sx);
    bodyG.rotation.set(SP.rx.x + (0.1 + 0.025 * P.spd) * w + P.flip, SP.ry.x, SP.rz.x + Math.sin(ph) * 0.07 * w + Math.sin(T * 1.3) * 0.025);
    [-1, 1].forEach(s => {                                           // pieds : pas après pas, + « tac » en dansant
      const o = s > 0 ? 0 : Math.PI;
      feet[s].position.set(s * 0.52,
        -0.88 + Math.max(0, Math.cos(ph + o)) * 0.26 * w + Math.max(0, Math.sin(T * 9 + o)) * 0.1 * P.tap + SP.fy.x,
        0.12 + Math.sin(ph + o) * 0.42 * w);
    });                                                              // bras : jamais immobiles
    arms[-1].rotation.set(SP.aLx.x + Math.sin(ph) * 0.9 * w + Math.sin(T * 1.1) * 0.08, 0, -(SP.aLz.x + Math.sin(T * 1.6) * 0.07));
    arms[1].rotation.set(SP.aRx.x - Math.sin(ph) * 0.9 * w + Math.sin(T * 1.1 + 2) * 0.08, 0, SP.aRz.x + Math.sin(T * 1.6 + 1) * 0.07 + Math.sin(T * 14) * 0.35 * P.wave);
    shadow.position.x = P.x; shadow.scale.set(1.1 / (1 + P.jy * 0.5), 0.35 / (1 + P.jy * 0.5), 1);
    if (T > nextBlink) { blinkUntil = T + 0.12; nextBlink = T + 2 + Math.random() * 3; }
    setFace(P.face === 'normal' && T < blinkUntil ? 'blink' : P.face);
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);

  /* ---------- Actions ---------- */
  async function walkTo(x, speed = 1.7) {
    const dir = Math.sign(x - P.x) || 1;
    tg({ ry: dir * 1.1, aLz: 0.5, aRz: 0.5 }); await anim(0.3);      // il se tourne d'abord
    SP.w.t = 1; P.spd = speed;
    await anim(99, (t, dt) => { if ((x - P.x) * dir <= 0) return true; P.x += dir * speed * dt; P.ph += speed * 5.7 * dt; });
    SP.w.t = 0; await anim(0.2);
  }
  const PEEKX = EDGE - 0.45;
  async function peek(sec) {                                         // accroché au bord : il guette et suit la souris des yeux
    P.face = 'normal'; tg({ aRz: -2.0, aLz: 0.9, rx: 0.08, sy: 1 });
    await anim(sec, t => tg({ ry: 0.95 + clamp(px / 500, -1, 1) * 0.4 + Math.sin(t * 1.1) * 0.12, rz: -0.08 + Math.sin(t * 2) * 0.05,
      rx: 0.08 + clamp(py / 500, -1, 1) * 0.2 }));
  }
  async function lookAround() {
    tg({ ry: -0.8, rx: 0.05 }); await anim(0.7); tg({ ry: 0.8 }); await anim(0.8);
    tg({ ry: -0.4 }); await anim(0.5); tg({ ry: 0.15, rx: 0 }); await anim(0.4);
  }
  const airborne = () => P.jy === 0 && P.jv === 0;
  const G = {
    async wave() { P.face = 'happy'; tg({ ry: 0.1, aRz: 2.4, rz: 0.05 }); await anim(0.3); P.wave = 1; await anim(2); P.wave = 0; },
    async jump() {
      for (let i = 0; i < 2; i++) {
        tg({ sy: 0.7 }); P.face = 'happy'; await anim(0.22);
        P.jv = 7; tg({ sy: 1.15, aLz: 2.4, aRz: 2.4, fy: 0.22, ry: 0.15 }); await anim(0.15); await anim(3, airborne); await anim(0.25);
      }
    },
    async roulade() {
      tg({ sy: 0.72, ry: 0 }); P.face = 'happy'; await anim(0.25);
      P.jv = 6.5; tg({ sy: 1.1, aLz: 2.2, aRz: 2.2, fy: 0.2 });
      await anim(3, t => { P.flip = Math.min(t / 0.65, 1) * Math.PI * 2; return t > 0.15 && airborne(); });
      P.flip = 0; await anim(0.3);
    },
    async danse() {
      P.face = 'happy'; P.tap = 1;
      for (let i = 0; i < 4; i++) {
        tg({ rz: 0.14, aLz: 2.2, aRz: 0.4 }); await anim(0.33); tg({ rz: -0.14, aLz: 0.4, aRz: 2.2 }); await anim(0.33);
      }
      P.tap = 0;
    }
  };

  let mode = 'away', lastPop = -99;
  async function life() {
    mode = 'life'; visible = true; P.x = EDGE - 3; neutral(); SP.ry.x = SP.ry.t = 1.1;
    try {
      await walkTo(PEEKX, 1.6);
      for (;;) {
        await peek(rand(3, 5));
        await walkTo(EDGE + rand(1.6, 2.6), 1.5);                     // il sort : rien ne se passe
        neutral(); await lookAround();
        const names = Object.keys(G);
        for (let i = 0; i < 2; i++) { await G[names[Math.floor(Math.random() * names.length)]](); neutral(); await anim(rand(0.5, 1.2)); }
        await walkTo(PEEKX, 1.5);
      }
    } catch (e) { if (e !== 'cancel') console.error(e); }
  }
  async function flee(popup) {                                       // surprise, demi-tour, il court (pas rapides) et disparaît
    mode = 'flee'; cancel(); P.flip = 0; P.wave = 0; P.tap = 0; P.face = 'scared'; SP.w.t = 0;
    if (popup) lastPop = T;
    try {
      P.jv = 4.5; tg({ sy: 1.15, aLz: 2.5, aRz: 2.5, fy: 0.15, ry: 0, rx: -0.1 }); await anim(0.15); await anim(2, airborne);
      tg({ ry: -1.3, rx: 0, aLz: 0.5, aRz: 0.5, fy: 0, sy: 1 }); await anim(0.3);
      SP.w.t = 1; P.spd = 6.5;
      await anim(99, (t, dt) => { P.x -= 6.5 * dt; P.ph += 6.5 * 5.7 * dt; return P.x < EDGE - 2.8; });
    } catch (e) { if (e !== 'cancel') console.error(e); return; }
    visible = false; SP.w.t = 0; mode = 'away';
    if (popup) pop.classList.add('show');
  }
  const restart = () => { if (mode === 'life' || pop.classList.contains('show')) return; cancel(); life(); };
  pop.addEventListener('click', e => {
    if (e.target === pop || e.target.tagName === 'BUTTON') { pop.classList.remove('show'); setTimeout(restart, 800); }
  });

  /* ---------- Souris / doigt ---------- */
  function screenPos() {
    const v = new THREE.Vector3(P.x, P.jy + 0.2, 0).project(cam), r = box.getBoundingClientRect();
    return { x: r.left + (v.x + 1) / 2 * CW, y: r.top + (1 - v.y) / 2 * CH };
  }
  addEventListener('pointerdown', e => {                             // toucher : il se retourne et s'enfuit, puis la pop-up
    if (mode !== 'life' || !visible || pop.classList.contains('show')) return;
    const p = screenPos(); if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 80) flee(true);
  });
  addEventListener('pointermove', e => {
    const p = screenPos(), d = Math.hypot(e.clientX - p.x, e.clientY - p.y - 30);
    px = e.clientX - p.x; py = e.clientY - p.y;
    if (e.pointerType !== 'mouse' || pop.classList.contains('show')) return;
    if (mode === 'life' && visible && d < 130) flee(T - lastPop > 30);   // souris près de sa tête : il se cache
    else if (mode === 'away' && Math.hypot(e.clientX, e.clientY - (box.getBoundingClientRect().top + CH / 2)) > 300) restart();
  });

  setTimeout(life, 1200);
}

try { main(); } catch (e) { console.warn('Mascotte 3D indisponible :', e); }
