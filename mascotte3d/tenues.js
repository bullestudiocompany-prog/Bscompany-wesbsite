import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const PI = Math.PI;

export function normaliserTenue(code) {
  if (!code) return null;
  const raw = String(code).toLowerCase().trim();
  const connus = ['lunettes', 'chapeau', 'casquette', 'noeud', 'echarpe', 'couronne'];
  if (connus.includes(raw)) return raw;
  if (/noeud|bow|papillon/.test(raw)) return 'noeud';
  if (/chapeau|hat|haut/.test(raw)) return 'chapeau';
  if (/casquette|bonnet|cap/.test(raw)) return 'casquette';
  if (/lunette|glasses|sunglasses/.test(raw)) return 'lunettes';
  if (/echarpe|scarf/.test(raw)) return 'echarpe';
  if (/couronne|crown/.test(raw)) return 'couronne';
  return null;
}

export function creerLibrairieTenues(bodyG, part, toon) {
  const fp = (az, e) => new THREE.Vector3(
    1.1 * Math.sin(az) * Math.cos(e),
    0.95 * Math.sin(e),
    Math.cos(az) * Math.cos(e)
  );
  const noir = new THREE.MeshBasicMaterial({ color: 0x151515 });
  const hab = {};

  try {
    const g = new THREE.Group(), ga = fp(-0.30, 0.2), gb = fp(0.42, 0.2);
    [[-0.30, ga], [0.42, gb]].forEach(([az, p]) => {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 12, 32), noir);
      r.position.set(p.x, p.y, p.z + 0.04); r.rotation.y = az; g.add(r);
    });
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, Math.max(0.05, ga.distanceTo(gb) - 0.4), 8), noir);
    br.rotation.z = PI / 2; br.position.copy(ga).add(gb).multiplyScalar(0.5); br.position.z += 0.04; g.add(br);
    hab.lunettes = g;
  } catch (e) { console.error('Librairie tenues - lunettes :', e); }

  try {
    const g = new THREE.Group(), m = toon(0x6a45a0);
    const a = part(new THREE.CylinderGeometry(0.42, 0.46, 0.55, 24), m, 1.06);
    const b = part(new THREE.CylinderGeometry(0.75, 0.75, 0.07, 32), m, 1.1);
    a.position.y = 0.3; g.add(a, b); g.position.set(0, 0.88, 0); g.rotation.z = -0.12;
    hab.chapeau = g;
  } catch (e) { console.error('Librairie tenues - chapeau :', e); }

  try {
    const g = new THREE.Group(), m = toon(0xe5484d);
    const a = part(new THREE.SphereGeometry(0.62, 24, 12, 0, PI * 2, 0, PI / 2), m, 1.06);
    const b = part(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 24, 1, false, -PI / 2, PI), m, 1.08);
    b.position.set(0, 0.02, 0.55); b.scale.set(1, 1, 0.9); g.add(a, b); g.position.set(0, 0.8, 0.05); g.rotation.x = 0.12;
    hab.casquette = g;
  } catch (e) { console.error('Librairie tenues - casquette :', e); }

  try {
    const g = new THREE.Group(), m = toon(0xe5484d);
    const c = part(new THREE.SphereGeometry(0.14, 12, 10), m, 1.1);
    const l = part(new THREE.ConeGeometry(0.26, 0.4, 16), m, 1.1);
    const r = part(new THREE.ConeGeometry(0.26, 0.4, 16), m, 1.1);
    l.rotation.z = PI / 2; l.position.x = -0.26;
    r.rotation.z = -PI / 2; r.position.x = 0.26;
    g.add(c, l, r); g.position.set(0, -0.5, 1.02);
    hab.noeud = g;
  } catch (e) { console.error('Librairie tenues - noeud :', e); }

  try {
    const g = new THREE.Group(), m = toon(0xf08a2c);
    const t = part(new THREE.TorusGeometry(0.98, 0.17, 12, 36), m, 1.07);
    const d = part(new THREE.BoxGeometry(0.3, 0.8, 0.14), m, 1.07);
    t.rotation.x = PI / 2; t.position.y = -0.5; d.position.set(0.45, -0.95, 0.95); d.rotation.z = 0.15;
    g.add(t, d);
    hab.echarpe = g;
  } catch (e) { console.error('Librairie tenues - echarpe :', e); }

  try {
    const g = new THREE.Group(), m = toon(0xffc72c);
    const t = part(new THREE.CylinderGeometry(0.5, 0.55, 0.22, 20, 1, true), m, 1.08);
    g.add(t);
    for (let i = 0; i < 5; i++) {
      const c = part(new THREE.ConeGeometry(0.11, 0.32, 8), m, 1.1);
      const a = i / 5 * PI * 2;
      c.position.set(Math.sin(a) * 0.5, 0.27, Math.cos(a) * 0.5);
      g.add(c);
    }
    g.position.set(0, 0.93, 0);
    hab.couronne = g;
  } catch (e) { console.error('Librairie tenues - couronne :', e); }

  Object.values(hab).forEach(g => {
    g.visible = false;
    bodyG.add(g);
  });

  function appliquer(code) {
    const tenue = normaliserTenue(code);
    Object.entries(hab).forEach(([k, g]) => {
      g.visible = k === tenue;
    });
    return tenue;
  }

  return { accessoires: hab, appliquer };
}
