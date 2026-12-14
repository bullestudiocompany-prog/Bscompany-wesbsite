/* BSCompany — inscription / connexion / profil, aux couleurs du site, avec la mascotte.
   À ajouter dans chaque page publique, juste avant </body> :
   <script type="module" src="js/auth/auth-form.js"></script>                                   */
import { supabase } from '../config/supabase.js';

const DOMAINE = 'bscompany.vercel.app';       // sert à fabriquer l’identifiant interne à partir du nom d’utilisateur
const POSES = '/img/bullo-poses/', LOGO = '/img/logo-bscompany.png', JEU = '/jeu/';
const OBLIGATOIRE = window.BSA_OBLIGATOIRE === true;   // true = fenêtre bloquante dès l’arrivée (utilisé par la page du jeu)

const $ = (s, r = document) => r.querySelector(s);
const attendre = ms => new Promise(r => setTimeout(r, ms));
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
['idle', 'dort', 'content', 'peur', 'pointe', 'saut'].forEach(n => { new Image().src = POSES + n + '.webp'; });

const st = document.createElement('style');
st.textContent = `
.bsa{position:fixed;inset:0;z-index:99999;background:rgba(10,27,74,.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:90px 16px 24px;overflow:hidden;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:var(--ink,#10162B)}
.bsa *{box-sizing:border-box}
.bsa-wrap{position:relative;width:100%;max-width:400px}
.bsa-b{position:absolute;left:50%;top:-84px;width:100px;height:100px;margin-left:-50px;z-index:2;pointer-events:none}
.bsa-b img{width:100%;height:100%;object-fit:contain;object-position:bottom;transform-origin:50% 100%;animation:bsa-resp 2.8s ease-in-out infinite}
.bsa-b.run img{animation:bsa-trot .16s linear infinite}
@keyframes bsa-resp{50%{transform:scale(1.03,.97)}}
@keyframes bsa-trot{50%{transform:translateY(-9px) rotate(-5deg)}}
.bsa-card{position:relative;background:var(--surface,#fff);border:1px solid var(--border,#E4E9F5);border-radius:var(--radius-lg,20px);box-shadow:0 24px 60px rgba(0,0,0,.35);padding:28px 24px 22px;text-align:center}
.bsa-x{position:absolute;right:12px;top:10px;background:none;color:var(--slate-400,#8A93A8);font-size:26px;line-height:1;padding:4px 8px;border:0;cursor:pointer}
.bsa-logo{height:40px;width:auto;margin:0 auto 6px;display:block}
.bsa h2{font-size:20px;font-weight:800;margin:0 0 4px}
.bsa-sub{font-size:13px;color:var(--slate-600,#4B5567);margin:0 0 16px;line-height:1.45}
.bsa-tabs{display:flex;background:var(--bg,#F4F7FC);border-radius:999px;padding:4px;margin-bottom:14px}
.bsa-tabs button{flex:1;border:0;background:none;border-radius:999px;padding:9px;font:inherit;font-weight:700;font-size:14px;color:var(--slate-600,#4B5567);cursor:pointer}
.bsa-tabs button.on{background:var(--blue-600,#2F6FED);color:#fff}
.bsa label{display:block;text-align:left;font-size:12px;font-weight:700;color:var(--slate-600,#4B5567);margin:0 0 10px}
.bsa input{display:block;width:100%;margin-top:5px;padding:12px 14px;border:1.5px solid var(--border,#E4E9F5);background:var(--bg,#F4F7FC);color:var(--ink,#10162B);border-radius:var(--radius-sm,10px);font:inherit;font-size:15px;outline:none}
.bsa input:focus{border-color:var(--blue-600,#2F6FED)}
.bsa-go,.bsa-g,.bsa-sec{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;border:0;border-radius:999px;padding:13px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;text-decoration:none}
.bsa-go{background:var(--blue-600,#2F6FED);color:#fff;margin-top:4px}.bsa-go:hover{background:#255ed1}
.bsa-g,.bsa-sec{background:var(--surface,#fff);color:var(--ink,#10162B);border:1.5px solid var(--border,#E4E9F5)}
.bsa-go:disabled{opacity:.6}
.bsa-or{display:flex;align-items:center;gap:10px;color:var(--slate-400,#8A93A8);font-size:12px;margin:12px 0}
.bsa-or:before,.bsa-or:after{content:"";flex:1;height:1px;background:var(--border,#E4E9F5)}
.bsa-msg{min-height:18px;margin-top:10px;font-size:13px;font-weight:600;color:#d64545}.bsa-msg.info{color:var(--blue-600,#2F6FED)}
.bsa-av{width:38px;height:38px;border-radius:50%;background:var(--blue-600,#2F6FED);color:#fff;font-weight:800;font-size:15px;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;border:2px solid var(--border,#E4E9F5);cursor:pointer;padding:0}
.bsa-av img{width:100%;height:100%;object-fit:cover}
.bsa-pill{background:var(--blue-600,#2F6FED);color:#fff;border:0;border-radius:999px;padding:10px 18px;font:inherit;font-weight:700;font-size:14px;cursor:pointer}
.bsa-big{width:84px;height:84px;font-size:30px;margin:0 auto 10px;display:flex}
.bsa-uname{color:var(--slate-400,#8A93A8);font-size:13px;margin-bottom:14px}
`;
document.head.appendChild(st);

const G_SVG = '<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';
const traduire = m => /invalid login/i.test(m) ? 'Nom d’utilisateur ou mot de passe incorrect.'
  : /already registered/i.test(m) ? 'Ce nom d’utilisateur est déjà pris.'
  : /password should/i.test(m) ? 'Mot de passe trop court (6 caractères minimum).'
  : /rate limit/i.test(m) ? 'Trop d’essais. Réessaie dans quelques minutes.'
  : /invalid/i.test(m) ? 'Création refusée. Préviens le support.' : 'Un problème est survenu. Réessaie.';

let ouverte = null, versJeu = false;

/* ================= Formulaire inscription / connexion ================= */
function ouvrir(opts = {}) {
  if (ouverte) return;
  versJeu = !!opts.versJeu;
  const fermable = !OBLIGATOIRE;
  let onglet = localStorage.getItem('bsa-onglet') || 'in';
  const el = document.createElement('div');
  el.className = 'bsa';
  el.innerHTML = `<div class="bsa-wrap"><div class="bsa-b"><img src="${POSES}idle.webp" alt=""></div>
  <form class="bsa-card" novalidate>${fermable ? '<button type="button" class="bsa-x" aria-label="Fermer">×</button>' : ''}
    <img class="bsa-logo" src="${LOGO}" alt="BSCompany"><h2>Rejoins la bulle</h2>
    <p class="bsa-sub">Ton compte garde ta mascotte, tes pièces et tout ce que tu as lu.</p>
    <div class="bsa-tabs"><button type="button" data-t="in">Inscription</button><button type="button" data-t="co">Connexion</button></div>
    <label class="f-nom">Ton nom<input name="nom" maxlength="30" autocomplete="name" placeholder="Comment on t’appelle ?"></label>
    <label>Nom d’utilisateur<input name="pseudo" maxlength="20" autocomplete="username" autocapitalize="none" placeholder="ex. bulle_fan"></label>
    <label>Mot de passe<input name="mdp" type="password" autocomplete="new-password" placeholder="6 caractères minimum"></label>
    <button class="bsa-go" type="submit"></button>
    <div class="bsa-or">ou</div>
    <button class="bsa-g" type="button">${G_SVG}<span></span></button>
    <div class="bsa-msg" role="alert"></div></form></div>`;
  document.body.appendChild(el);
  ouverte = el;
  const wrap = $('.bsa-wrap', el), card = $('.bsa-card', el), bw = $('.bsa-b', el), img = $('img', bw), msg = $('.bsa-msg', el);
  const f = card.elements;
  const pose = n => { img.src = POSES + n + '.webp'; };
  const dire = (t, info) => { msg.textContent = t || ''; msg.classList.toggle('info', !!info); };
  const anims = [];
  const reset = () => { anims.splice(0).forEach(a => a.cancel()); bw.classList.remove('run'); img.style.scale = ''; pose('idle'); };
  const secouer = () => card.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(0)' }], { duration: 380 });
  const sauter = () => bw.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-22px)' }, { transform: 'translateY(0)' }], { duration: 420, easing: 'ease-out' });

  function regler() {
    const ins = onglet === 'in';
    el.querySelectorAll('.bsa-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === onglet));
    $('.f-nom', el).style.display = ins ? '' : 'none';
    $('.bsa-go', el).textContent = ins ? 'Créer mon compte' : 'Me connecter';
    $('.bsa-g span', el).textContent = ins ? 'S’inscrire avec Google' : 'Continuer avec Google';
    f.mdp.autocomplete = ins ? 'new-password' : 'current-password';
    f.pseudo.placeholder = ins ? 'ex. bulle_fan' : 'Nom d’utilisateur ou e-mail';
    dire('');
  }
  regler();
  el.querySelectorAll('.bsa-tabs button').forEach(b => b.onclick = () => { onglet = b.dataset.t; localStorage.setItem('bsa-onglet', onglet); regler(); sauter(); pose('content'); setTimeout(() => pose('idle'), 700); });
  f.mdp.addEventListener('focus', () => pose('dort'));            // il ferme les yeux pendant qu’on tape le mot de passe
  f.mdp.addEventListener('blur', () => pose('idle'));
  [f.nom, f.pseudo].forEach(i => i.addEventListener('input', () => { pose('content'); clearTimeout(i._t); i._t = setTimeout(() => pose('idle'), 800); }));

  const fermer = () => { el.remove(); ouverte = null; window.dispatchEvent(new Event('bsa-ferme')); };
  if (fermable) { $('.bsa-x', el).onclick = fermer; el.addEventListener('click', e => { if (e.target === el) fermer(); }); }

  // la mascotte pousse le formulaire hors de l’écran pendant que le compte se crée
  async function pousse() {
    if (calme) return;
    const w = wrap.getBoundingClientRect().width, h = card.offsetHeight, d = innerWidth + w, bx = -w / 2 - 34, by = h * 0.5;
    pose('pointe'); bw.classList.add('run');
    anims.push(bw.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${bx}px,${by}px)` }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'forwards' }));
    await attendre(260);
    anims.push(card.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${d}px)` }], { duration: 650, easing: 'ease-in', fill: 'forwards' }));
    const a = bw.animate([{ transform: `translate(${bx}px,${by}px)` }, { transform: `translate(${bx + d}px,${by}px)` }], { duration: 650, easing: 'ease-in', fill: 'forwards' });
    anims.push(a); await a.finished;
  }
  async function revient() {
    if (calme) return;
    const w = wrap.getBoundingClientRect().width, d = innerWidth + w, bx = -w / 2 - 34, by = card.offsetHeight * 0.5;
    pose('peur'); img.style.scale = '-1 1';
    anims.splice(0).forEach(a => a.cancel());
    const c = card.animate([{ transform: `translateX(${d}px)` }, { transform: 'translateX(0)' }], { duration: 520, easing: 'cubic-bezier(.2,1.2,.4,1)' });
    bw.animate([{ transform: `translate(${bx + d}px,${by}px)` }, { transform: `translate(${bx}px,${by}px)` }, { transform: 'translate(0,0)' }], { duration: 700, easing: 'ease-out' });
    await c.finished; reset(); pose('peur'); secouer(); await attendre(900); pose('idle');
  }

  async function inscrire(nom, pseudo, mdp) {
    const { data: libre, error: e0 } = await supabase.rpc('pseudo_disponible', { p_pseudo: pseudo });
    if (e0) return { erreur: 'Service indisponible. Réessaie dans un instant.' };
    if (libre === false) return { erreur: 'Ce nom d’utilisateur est déjà pris.' };
    const { data, error } = await supabase.auth.signUp({ email: pseudo + '@' + DOMAINE, password: mdp, options: { data: { display_name: nom, username: pseudo } } });
    if (error) return { erreur: traduire(error.message) };
    return data.session ? { ok: true } : { info: 'Compte créé ! Connecte-toi maintenant.' };
  }
  async function connecter(id, mdp) {
    const email = id.includes('@') ? id : id + '@' + DOMAINE;
    const { error } = await supabase.auth.signInWithPassword({ email, password: mdp });
    return error ? { erreur: traduire(error.message) } : { ok: true };
  }
  card.addEventListener('submit', async e => {
    e.preventDefault(); dire('');
    const ins = onglet === 'in', nom = f.nom.value.trim(), id = f.pseudo.value.trim().toLowerCase(), mdp = f.mdp.value;
    const bad = ins && !nom ? 'Dis-nous comment t’appeler.'
      : ins && !/^[a-z0-9_]{3,20}$/.test(id) ? 'Nom d’utilisateur : 3 à 20 lettres minuscules, chiffres ou _.'
      : !id ? 'Entre ton nom d’utilisateur.' : mdp.length < 6 ? 'Mot de passe : 6 caractères minimum.' : '';
    if (bad) { dire(bad); secouer(); pose('peur'); setTimeout(() => pose('idle'), 1000); return; }
    $('.bsa-go', el).disabled = true;
    const course = pousse();
    let res; try { res = ins ? await inscrire(nom, id, mdp) : await connecter(id, mdp); } catch (_) { res = { erreur: 'Connexion impossible. Vérifie ton internet.' }; }
    await course;
    if (res.ok) { await attendre(150); if (versJeu || ins) location.href = JEU; else location.reload(); return; }
    await revient(); $('.bsa-go', el).disabled = false;
    dire(res.erreur || res.info, !res.erreur);
  });
  $('.bsa-g', el).onclick = async () => {
    sauter(); pose('saut');
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + (versJeu ? JEU : location.pathname) } });
    if (error) { dire('La connexion Google n’est pas encore activée.'); pose('peur'); }
  };
}

/* ================= Profil (navbar + fenêtre d’édition) ================= */
let profil = null;
const initiale = p => (p?.display_name || p?.username || '?').trim().charAt(0).toUpperCase();
function avatarHTML(p) { return p?.avatar_url ? `<img src="${p.avatar_url}" alt="">` : initiale(p); }

async function chargerProfil() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;
  const { data } = await supabase.from('profiles').select('username,display_name,avatar_url').eq('user_id', session.user.id).maybeSingle();
  return (profil = data || { username: '', display_name: '' });
}
function monterNavbar(connecte) {
  const zone = $('.nav-actions'); if (!zone) return;
  $('#bsa-nav', zone)?.remove();
  const b = document.createElement('button');
  b.id = 'bsa-nav'; b.type = 'button';
  if (connecte) { b.className = 'bsa-av'; b.innerHTML = avatarHTML(profil); b.setAttribute('aria-label', 'Mon profil'); b.onclick = ouvrirProfil; }
  else { b.className = 'bsa-pill'; b.textContent = 'Connexion'; b.onclick = () => ouvrir(); }
  zone.prepend(b);
}
function ouvrirProfil() {
  if (ouverte) return;
  const el = document.createElement('div'); el.className = 'bsa'; el.style.paddingTop = '24px';
  el.innerHTML = `<div class="bsa-wrap"><div class="bsa-card"><button type="button" class="bsa-x" aria-label="Fermer">×</button>
    <button type="button" class="bsa-av bsa-big" aria-label="Changer la photo">${avatarHTML(profil)}</button>
    <input type="file" accept="image/*" hidden><h2>Mon profil</h2><div class="bsa-uname">@${profil.username}</div>
    <label>Ton nom<input name="nom" maxlength="30" value=""></label>
    <button class="bsa-go" type="button">Enregistrer</button>
    <a class="bsa-sec" href="${JEU}" style="margin-top:10px">Jouer avec ma mascotte</a>
    <button class="bsa-sec" type="button" data-out style="margin-top:10px">Se déconnecter</button><div class="bsa-msg"></div></div></div>`;
  document.body.appendChild(el); ouverte = el;
  const nom = $('input[name=nom]', el), msg = $('.bsa-msg', el), av = $('.bsa-big', el), file = $('input[type=file]', el);
  nom.value = profil.display_name;
  const fermer = () => { el.remove(); ouverte = null; };
  $('.bsa-x', el).onclick = fermer; el.addEventListener('click', e => { if (e.target === el) fermer(); });
  av.onclick = () => file.click();
  let nouvelAvatar = null;
  file.onchange = async () => {                                   // photo réduite à 256 px avant envoi
    const fic = file.files[0]; if (!fic) return;
    msg.textContent = 'Envoi de la photo…'; msg.classList.add('info');
    try {
      const bmp = await createImageBitmap(fic), c = document.createElement('canvas'), t = Math.min(bmp.width, bmp.height);
      c.width = c.height = 256; c.getContext('2d').drawImage(bmp, (bmp.width - t) / 2, (bmp.height - t) / 2, t, t, 0, 0, 256, 256);
      const blob = await new Promise(r => c.toBlob(r, 'image/webp', 0.85));
      const { data: { session } } = await supabase.auth.getSession();
      const chemin = session.user.id + '/avatar.webp';
      const { error } = await supabase.storage.from('avatars').upload(chemin, blob, { upsert: true, contentType: 'image/webp' });
      if (error) throw error;
      nouvelAvatar = supabase.storage.from('avatars').getPublicUrl(chemin).data.publicUrl + '?v=' + Date.now();
      av.innerHTML = `<img src="${nouvelAvatar}" alt="">`; msg.textContent = 'Photo prête : appuie sur Enregistrer.';
    } catch (_) { msg.classList.remove('info'); msg.textContent = 'Photo refusée (image trop lourde ?).'; }
  };
  $('.bsa-go', el).onclick = async () => {
    const { error } = await supabase.rpc('maj_profil', { p_nom: nom.value, p_avatar: nouvelAvatar });
    if (error) { msg.classList.remove('info'); msg.textContent = 'Impossible d’enregistrer.'; return; }
    await chargerProfil(); monterNavbar(true); fermer();
  };
  $('[data-out]', el).onclick = async () => { await supabase.auth.signOut(); location.href = '/'; };
}

/* ================= API publique + démarrage ================= */
window.BSAuth = {
  ouvrir,
  ouvrirOuJouer: async () => { const { data } = await supabase.auth.getSession(); data.session ? (location.href = JEU) : ouvrir({ versJeu: true }); },
  exiger: async () => { const { data } = await supabase.auth.getSession(); if (data.session) return true; ouvrir(); return false; },   // ex. avant un like
  deconnexion: async () => { await supabase.auth.signOut(); location.href = '/'; }
};
const { data: init } = await supabase.auth.getSession();
window.BSAuth.connecte = !!init.session;
if (init.session) { await chargerProfil(); monterNavbar(true); } else { monterNavbar(false); if (OBLIGATOIRE) ouvrir({ versJeu: true }); }
supabase.auth.onAuthStateChange((ev, session) => { window.BSAuth.connecte = !!session; if (ev === 'SIGNED_OUT') monterNavbar(false); });
