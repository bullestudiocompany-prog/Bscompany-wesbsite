/* Mascotte 3D — à inclure avec :
   <script type="module" src="mascotte3d/mascotte3d.js"></script>
   Aucune image à ajouter : tout est construit en code. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const SIZE = 190, BOTTOM = '14vh';
const MSG = "L'application de jeu est en cours de création. Reviens bientôt !";
const canHover = matchMedia('(hover: hover)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function main() {
  /* ---------- DOM ---------- */
  const st = document.createElement('style');
  st.textContent =
    '#masc3d{position:fixed;left:0;bottom:' + BOTTOM + ';width:' + SIZE + 'px;height:' + SIZE + 'px;z-index:9998;cursor:pointer;' +
    'transform:translateX(-115%);transition:transform .5s cubic-bezier(.3,1.4,.5,1);-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    '#masc3d.peek{transform:translateX(-32%)}#masc3d.out{transform:translateX(4px)}' +
    '#masc3d.gone{transform:translateX(-115%);transition:transform .35s ease-in}' +
    '#masc-pop{position:fixed;inset:0;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center;z-index:9999;padding:20px}' +
    '#masc-pop.show{display:flex}' +
    '#masc-pop div{background:#fff;color:#222;border-radius:16px;padding:22px;max-width:320px;text-align:center;font-family:sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.3)}' +
    '#masc-pop p{margin:0 0 14px;line-height:1.4}' +
    '#masc-pop button{background:#4aa8d8;color:#fff;border:0;border-radius:10px;padding:10px 22px;font-size:16px;cursor:pointer}';
  document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'masc3d'; box.className = 'gone';
  const pop = document.createElement('div'); pop.id = 'masc-pop';
  pop.innerHTML = '<div><p>' + MSG + '</p><button type="button">OK</button></div>';
  document.body.append(box, pop);

  /* ---------- Three.js ---------- */
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(SIZE, SIZE);
  renderer.domElement.style.display = 'block';
  box.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 0.2, 8); cam.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6aa8d0, 1.7));
  const dl = new THREE.DirectionalLight(0xffffff, 1.5); dl.position.set(-2, 3, 4); scene.add(dl);

  const skin = new THREE.MeshStandardMaterial({ color: 0x72c9ee, roughness: 0.35 });
  const ink = new THREE.MeshBasicMaterial({ color: 0x151515, side: THREE.BackSide });
  // chaque pièce a un contour noir (coque inversée), comme sur ton dessin
  const part = (geo, mat = skin, k = 1.07) => {
    const m = new THREE.Mesh(geo, mat), o = new THREE.Mesh(geo, ink);
    o.scale.setScalar(k); m.add(o); return m;
  };

  const root = new THREE.Group(), bodyG = new THREE.Group();
  root.add(bodyG); scene.add(root);
  const shell = part(new THREE.SphereGeometry(1, 48, 32));
  shell.scale.set(1.1, 0.95, 1); bodyG.add(shell);

  const arms = {};
  [-1, 1].forEach(s => {
    const a = new THREE.Group(), c = part(new THREE.CapsuleGeometry(0.17, 0.32, 6, 12));
    c.position.y = -0.3; a.add(c); a.position.set(s * 1.04, -0.2, 0.05); bodyG.add(a); arms[s] = a;
  });
  [-1, 1].forEach(s => {
    const f = part(new THREE.SphereGeometry(0.3, 24, 16));
    f.scale.set(1.05, 0.85, 1.2); f.position.set(s * 0.52, -0.88, 0.12); bodyG.add(f);
  });

  /* ---------- Visage dessiné sur un canvas, collé sur la sphère ---------- */
  const PL = 2, TL = 1.8, PS = Math.PI / 2 - PL / 2, TS = Math.PI / 2 - TL / 2;
  const C = document.createElement('canvas'); C.width = 1024; C.height = 922;
  const g = C.getContext('2d');
  const X = a => C.width * (0.5 + a / PL), Y = e => C.height * ((TL / 2 - e) / TL);
  const W = r => r / PL * C.width, H = r => r / TL * C.height;
  const ell = (a, e, w, h, col, rot = 0) => {
    g.fillStyle = col; g.beginPath(); g.ellipse(X(a), Y(e), W(w) / 2, H(h) / 2, rot, 0, 7); g.fill();
  };
  const line = pts => {
    g.strokeStyle = '#151515'; g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke();
  };
  const tex = new THREE.CanvasTexture(C);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  let faceNow = '';
  function setFace(s) {
    if (s === faceNow) return; faceNow = s;
    g.clearRect(0, 0, C.width, C.height);
    ell(-0.68, 0.66, 0.44, 0.22, 'rgba(255,255,255,.85)', -0.6);   // reflet
    ell(-0.82, 0.38, 0.10, 0.07, 'rgba(255,255,255,.8)', -0.6);
    ell(-0.55, -0.15, 0.30, 0.17, 'rgba(255,120,140,.75)');        // joues
    ell(0.72, -0.13, 0.30, 0.17, 'rgba(255,120,140,.75)');
    [-0.30, 0.42].forEach((a, i) => {                               // yeux
      if (s === 'normal') { ell(a, 0.2, 0.15, 0.28, '#151515'); ell(a + 0.02, 0.28, 0.05, 0.07, '#fff'); }
      else if (s === 'blink') line([[a - 0.07, 0.2], [a + 0.07, 0.2]]);
      else if (s === 'happy') line([[a - 0.08, 0.17], [a, 0.25], [a + 0.08, 0.17]]);
      else if (s === 'sleep') line([[a - 0.08, 0.23], [a, 0.17], [a + 0.08, 0.23]]);
      else if (s === 'scared') {
        const d = i ? -1 : 1;
        line([[a - 0.07 * d, 0.29], [a + 0.06 * d, 0.2], [a - 0.07 * d, 0.11]]);
      }
    });
    if (s === 'scared') { ell(0.09, -0.14, 0.14, 0.2, '#151515'); ell(0.09, -0.14, 0.09, 0.13, '#e0485a'); }
    else if (s === 'sleep') line([[0.0, -0.08], [0.09, -0.13], [0.18, -0.08]]);
    else { ell(0.09, -0.1, 0.38, 0.28, '#151515'); ell(0.09, -0.1, 0.31, 0.21, '#e0485a'); ell(0.09, -0.15, 0.18, 0.08, '#ff8a96'); }
    tex.needsUpdate = true;
  }
  const faceMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.006, 48, 32, PS, PL, TS, TL),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })
  );
  shell.add(faceMesh); setFace('normal');

  /* ---------- Accessoires (exemples : chapeau, lunettes) ---------- */
  const fp = (az, e) => new THREE.Vector3(1.1 * Math.sin(az) * Math.cos(e), 0.95 * Math.sin(e), Math.cos(az) * Math.cos(e));
  const dark = new THREE.MeshStandardMaterial({ color: 0x5b3a8c, roughness: 0.5 });
  const hat = new THREE.Group();
  const h1 = part(new THREE.CylinderGeometry(0.42, 0.46, 0.55, 24), dark, 1.06); h1.position.y = 0.3;
  hat.add(h1, part(new THREE.CylinderGeometry(0.75, 0.75, 0.07, 32), dark, 1.1));
  hat.position.set(0, 0.88, 0); hat.rotation.z = -0.12; hat.visible = false; bodyG.add(hat);
  const gm = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.3 });
  const glasses = new THREE.Group();
  const ga = fp(-0.30, 0.2), gb = fp(0.42, 0.2);
  [[-0.30, ga], [0.42, gb]].forEach(([az, p]) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 12, 32), gm);
    r.position.set(p.x, p.y, p.z + 0.04); r.rotation.y = az; glasses.add(r);
  });
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, Math.max(0.05, ga.distanceTo(gb) - 0.4), 8), gm);
  br.rotation.z = Math.PI / 2; br.position.copy(ga).add(gb).multiplyScalar(0.5); br.position.z += 0.04;
  glasses.add(br); glasses.visible = false; bodyG.add(glasses);
  // utilisation : Mascotte.wear({ hat: true, glasses: true })
  window.Mascotte = { wear: o => { hat.visible = !!o.hat; glasses.visible = !!o.glasses; } };

  /* ---------- Animations ---------- */
  const S = {}, cur = { ry: 0.45, rx: 0 }, tgt = { ry: 0.45, rx: 0 };
  let act = null, t0 = 0, T = 0, nextBlink = 2, blinkUntil = 0, mode = 'gone';
  const acts = {
    wave:   { d: 2.2, f: t => { S.aR = 2.4 + Math.sin(t * 14) * 0.35; S.face = 'happy'; } },
    jump:   { d: 1.7, f: t => {
      const k = (t / 0.55) % 1; S.y = Math.sin(k * Math.PI) * 0.9;
      S.sy = (k < 0.12 || k > 0.88) ? 0.85 : 1.06; S.sx = 1 / Math.sqrt(S.sy);
      S.aL = S.aR = 2.3; S.face = 'happy'; } },
    roll:   { d: 2, f: t => { const p = t / 2; S.x = Math.sin(p * Math.PI) * 0.8; S.rz = -p * Math.PI * 4; S.look = false; S.face = 'happy'; } },
    think:  { d: 3.2, f: t => { S.rz = Math.sin(t * 2) * 0.1; S.aL = 0.6; S.face = t > 1.8 ? 'sleep' : 'normal'; } },
    scared: { d: 0.8, f: t => { S.y = Math.abs(Math.sin(t * 20)) * 0.05; S.aL = S.aR = 2.6; S.face = 'scared'; } }
  };
  const play = n => { act = n; t0 = T; };

  function frame(ts) {
    requestAnimationFrame(frame);
    if (document.hidden || (mode === 'gone' && !act)) return;
    T = ts / 1000;
    const br = Math.sin(T * 2.2) * 0.025;
    Object.assign(S, { x: 0, y: 0, sy: 1 + br, sx: 1 - br * 0.5, rz: 0, aL: 0.9, aR: 0.9, face: 'normal', look: true });
    if (T > nextBlink) { blinkUntil = T + 0.12; nextBlink = T + 2 + Math.random() * 3; }
    if (act) { const t = T - t0; if (t > acts[act].d) act = null; else acts[act].f(t); }
    if (S.face === 'normal' && T < blinkUntil) S.face = 'blink';
    setFace(S.face);
    cur.ry += (tgt.ry - cur.ry) * 0.12; cur.rx += (tgt.rx - cur.rx) * 0.12;
    root.position.set(S.x, S.y - (1 - S.sy) * 0.95, 0);
    bodyG.scale.set(S.sx, S.sy, S.sx);
    bodyG.rotation.set(S.look ? cur.rx : 0, S.look ? cur.ry : 0, S.rz);
    arms[-1].rotation.z = -S.aL; arms[1].rotation.z = S.aR;
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);

  /* ---------- Comportement ---------- */
  let timers = [], hidden = false;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearAll = () => { timers.forEach(clearTimeout); timers = []; };
  const setMode = m => { mode = m; box.className = m; };

  function peek() { hidden = false; act = null; setMode('peek'); sched(); }
  function sched() { clearAll(); later(doSomething, 4000 + Math.random() * 5000); }
  function doSomething() {
    if (hidden) return;
    const n = ['wave', 'jump', 'roll', 'think'][Math.floor(Math.random() * 4)];
    setMode('out'); later(() => play(n), 500);
    later(() => { if (!hidden) { setMode('peek'); sched(); } }, acts[n].d * 1000 + 900);
  }
  function hide(withPopup) {
    clearAll(); hidden = true; play('scared');
    later(() => setMode('gone'), 450);
    if (withPopup) later(() => pop.classList.add('show'), 800);
  }
  box.addEventListener('click', () => { if (!hidden && mode !== 'gone') hide(true); });
  pop.addEventListener('click', e => {
    if (e.target === pop || e.target.tagName === 'BUTTON') { pop.classList.remove('show'); clearAll(); later(peek, 800); }
  });

  addEventListener('pointermove', e => {
    const hx = SIZE * 0.2, hy = box.offsetTop + SIZE / 2;
    const dx = e.clientX - hx, dy = e.clientY - hy, d = Math.hypot(dx, dy);
    tgt.ry = clamp(dx / 400, -1, 1) * 0.8; tgt.rx = clamp(dy / 400, -1, 1) * 0.45;
    if (!canHover || pop.classList.contains('show')) return;
    if (!hidden && d < 130) hide(false);                              // la souris approche : il se cache
    else if (hidden && d > 210) { hidden = false; clearAll(); later(peek, 400); }  // elle s'éloigne : il revient
  });
  
  later(peek, 1500);
}

try { main(); } catch (e) { console.warn('Mascotte 3D indisponible :', e); }
