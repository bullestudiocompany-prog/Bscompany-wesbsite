
/* BSCompany — inscription / connexion / profil
   À ajouter dans chaque page publique, juste avant </body> :
   <script type="module" src="js/auth/auth-form.js"></script>
*/
import { supabase } from '../config/supabase.js';

const LOGO = '/img/logo-bscompany.png', JEU = '/jeu/';
const OBLIGATOIRE = window.BSA_OBLIGATOIRE === true;

const $ = (s, r = document) => r.querySelector(s);
const attendre = ms => new Promise(r => setTimeout(r, ms));
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= Gestion des langues ================= */

const LANGUES = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'kg', label: 'Kikongo', flag: '🇨🇬' },
  { code: 'ln', label: 'Lingala', flag: '🇨🇩' }
];

let estConnecte = false;
let langueActuelle = 'fr';

document.documentElement.lang = 'fr';

function appliquerLangue(code) {
  const cible = estConnecte && LANGUES.some(l => l.code === code) ? code : 'fr';

  langueActuelle = cible;
  document.documentElement.lang = cible;

  if (estConnecte) {
    localStorage.setItem('bsa-lang', cible);
  } else {
    localStorage.removeItem('bsa-lang');
  }

  document.querySelectorAll(`[data-i18n-${cible}]`).forEach(el => {
    el.textContent = el.getAttribute(`data-i18n-${cible}`);
  });

  window.dispatchEvent(new CustomEvent('bsa-langue', {
    detail: { langue: cible }
  }));
}

appliquerLangue('fr');

/* ================= Styles ================= */

const st = document.createElement('style');

st.textContent = `
.bsa{position:fixed;inset:0;z-index:99999;background:rgba(10,27,74,.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:90px 16px 24px;overflow:hidden;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:var(--ink,#10162B)}
.bsa *{box-sizing:border-box}
.bsa [hidden]{display:none!important}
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
.bsa-lang-box{text-align:left;margin:0 0 12px}
.bsa-lang-lbl{display:block;font-size:12px;font-weight:700;color:var(--slate-600,#4B5567);margin-bottom:6px}
.bsa-lang-current{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:10px 12px;border-radius:var(--radius-sm,10px);border:1.5px solid var(--border,#E4E9F5);background:var(--bg,#F4F7FC);color:var(--ink,#10162B);font:inherit;font-size:14px;font-weight:700;cursor:pointer}
.bsa-lang-current:hover,.bsa-lang-current[aria-expanded="true"]{border-color:var(--blue-600,#2F6FED);background:rgba(47,111,237,.08)}
.bsa-lang-current-left{display:flex;align-items:center;gap:10px}
.bsa-lang-arrow{font-size:12px;color:var(--slate-600,#4B5567)}
.bsa-lang-list{list-style:none;margin:6px 0 0;padding:6px;display:flex;flex-direction:column;gap:6px;max-height:152px;overflow-y:auto;border:1.5px solid var(--blue-600,#2F6FED);border-radius:var(--radius-sm,10px);background:var(--bg,#F4F7FC)}
.bsa-lang-item{display:flex;align-items:center;gap:10px;width:100%;padding:9px 12px;border-radius:8px;border:1.5px solid transparent;background:var(--surface,#fff);color:var(--ink,#10162B);font-size:14px;font-weight:700;cursor:pointer}
.bsa-lang-item:hover{border-color:var(--blue-600,#2F6FED);background:rgba(47,111,237,.08)}
.bsa-lang-item.on{border-color:var(--blue-600,#2F6FED);background:var(--blue-600,#2F6FED);color:#fff}
.bsa-flag{font-size:17px;line-height:1;flex-shrink:0}
.bsa-go,.bsa-g,.bsa-sec,.bsa-danger{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;border:0;border-radius:999px;padding:13px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;text-decoration:none}
.bsa-go{background:var(--blue-600,#2F6FED);color:#fff;margin-top:4px}
.bsa-go:hover{background:#255ed1}
.bsa-g,.bsa-sec{background:var(--surface,#fff);color:var(--ink,#10162B);border:1.5px solid var(--border,#E4E9F5)}
.bsa-danger{background:#fff5f5;color:#d64545;border:1.5px solid #f5c2c2}
.bsa-danger:hover{background:#ffe5e5}
.bsa-danger-solid{background:#d64545;color:#fff;border:0}
.bsa-danger-solid:hover{background:#b93535}
.bsa-go:disabled,.bsa-danger:disabled{opacity:.6}
.bsa-code-in{text-align:center!important;letter-spacing:8px;font-size:24px!important;font-weight:800}
.bsa-link{background:none;border:0;color:var(--blue-600,#2F6FED);font:inherit;font-weight:700;font-size:13px;cursor:pointer;padding:8px 4px}
.bsa-link:disabled{color:var(--slate-400,#8A93A8);cursor:default}
.bsa-forgot{display:block;width:100%;margin-top:8px;text-align:center;font-size:13px}
.bsa-or{display:flex;align-items:center;gap:10px;color:var(--slate-400,#8A93A8);font-size:12px;margin:12px 0}
.bsa-or:before,.bsa-or:after{content:"";flex:1;height:1px;background:var(--border,#E4E9F5)}
.bsa-msg{min-height:18px;margin-top:10px;font-size:13px;font-weight:600;color:#d64545}
.bsa-msg.info{color:var(--blue-600,#2F6FED)}
.bsa-av{width:38px;height:38px;border-radius:50%;background:var(--blue-600,#2F6FED);color:#fff;font-weight:800;font-size:15px;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;border:2px solid var(--border,#E4E9F5);cursor:pointer;padding:0}
.bsa-av img{width:100%;height:100%;object-fit:cover}
.bsa-big{width:84px;height:84px;font-size:30px;margin:0 auto 10px;display:flex}
.bsa-uname{color:var(--slate-400,#8A93A8);font-size:13px;margin-bottom:14px}
.bsa-pop{position:fixed;inset:0;z-index:100000;background:rgba(10,27,74,.78);display:flex;align-items:center;justify-content:center;padding:16px}
.bsa-pop-card{background:var(--surface,#fff);border-radius:18px;padding:24px 20px;max-width:340px;width:100%;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.4)}
.bsa-pop-actions{display:flex;gap:10px;margin-top:16px}
.bsa-pop-actions button{flex:1;padding:11px;font-size:14px}
.bsa{overflow-y:auto;overflow-x:hidden;align-items:flex-start;-webkit-overflow-scrolling:touch}
.bsa-wrap{margin:auto}
@media (max-width:520px),(max-height:720px){
.bsa{padding:88px 12px 14px}
.bsa-card{padding:18px 16px 14px;border-radius:18px}
.bsa-logo{height:30px;margin-bottom:2px}
.bsa h2{font-size:17px}
.bsa-sub{display:none}
.bsa-tabs{margin:10px 0}
.bsa-tabs button{padding:8px;font-size:13px}
.bsa label{margin-bottom:8px;font-size:11px}
.bsa input{padding:10px 12px;font-size:16px;margin-top:3px}
.bsa-go,.bsa-g,.bsa-sec,.bsa-danger{padding:11px;font-size:14px}
.bsa-or{margin:8px 0}
.bsa-av:not(.bsa-big){width:32px;height:32px;font-size:13px}
}
`;

document.head.appendChild(st);

/* ================= Google SVG ================= */

const G_SVG = '<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';

/* ================= Traduction des erreurs ================= */

const traduire = e => {
  const m = typeof e === 'string' ? e : (e.message || '');
  const c = typeof e === 'string' ? '' : (e.code || '');

  if (c === 'over_email_send_rate_limit') return 'Limite d’e-mails atteinte côté Supabase. Réessaie dans environ 1 heure.';
  if (c === 'over_request_rate_limit' || /rate limit/i.test(m)) return 'Trop de tentatives. Réessaie dans quelques minutes.';
  if (c === 'signup_disabled') return 'Les inscriptions sont désactivées dans Supabase.';
  if (c === 'email_not_confirmed' || /not confirmed/i.test(m)) return 'Adresse e-mail non confirmée.';
  if (c === 'otp_expired' || /token has expired|otp/i.test(m)) return 'Code incorrect ou expiré. Demande un nouveau code.';
  if (c === 'invalid_credentials' || /invalid login/i.test(m)) return 'E-mail ou mot de passe incorrect.';
  if (c === 'user_already_exists' || c === 'email_exists' || /already (been )?registered/i.test(m)) return 'Cette adresse e-mail a déjà un compte : connecte-toi.';
  if (c === 'weak_password' || /password should/i.test(m)) return 'Mot de passe trop court (6 caractères minimum).';
  if (c === 'email_address_invalid' || /invalid/i.test(m)) return 'Cette adresse e-mail est refusée.';

  return 'Un problème est survenu (' + (c ? c + ' : ' : '') + m + ').';
};

let ouverte = null, versJeu = false;

/* ================= Inscription / connexion ================= */

const GOOGLE_ACTIF = false;

async function mascotte3D() {
  if (!window.BulloForm) {
    window.BULLO_SEUL_FORMULAIRE = true;
    try { await import('/mascotte3d/mascotte3d.js'); } catch (_) {}
  }
  return window.BulloForm || null;
}

function ouvrir(opts = {}) {
  if (ouverte) return;

  versJeu = !!opts.versJeu;

  let onglet = localStorage.getItem('bsa-onglet') || 'in';
  let echecConnexion = false;

  const fermable = !OBLIGATOIRE;
  const el = document.createElement('div');
  el.className = 'bsa';

  el.innerHTML = `<div class="bsa-wrap">
  <form class="bsa-card" novalidate>
    ${fermable ? '<button type="button" class="bsa-x" aria-label="Fermer">×</button>' : ''}
    <img class="bsa-logo" src="${LOGO}" alt="BSCompany">
    <h2>Rejoins la bulle</h2>
    <p class="bsa-sub">Ton compte garde ta mascotte, tes pièces et tout ce que tu as lu.</p>

    <div class="bsa-main">
      <div class="bsa-tabs">
        <button type="button" data-t="in">Inscription</button>
        <button type="button" data-t="co">Connexion</button>
      </div>

      <label class="f-ins">Ton nom
        <input name="nom" maxlength="30" autocomplete="name" placeholder="Comment on t’appelle ?">
      </label>

      <label class="f-ins">Nom d’utilisateur
        <input name="pseudo" maxlength="20" autocomplete="username" autocapitalize="none" placeholder="ex. bulle_fan">
      </label>

      <label>Adresse e-mail
        <input name="email" type="email" autocomplete="email" autocapitalize="none" placeholder="toi@exemple.com">
      </label>

      <label>Mot de passe
        <input name="mdp" type="password" placeholder="6 caractères minimum">
      </label>

      <button class="bsa-go" type="submit"></button>
      <div class="bsa-or">ou</div>
      <button class="bsa-g" type="button">${G_SVG}<span></span></button>
    </div>

    <div class="bsa-code" hidden>
      <h2 style="font-size:17px;margin:4px 0 6px">Vérifie ton e-mail</h2>
      <p class="bsa-sub" style="display:block">On a envoyé un code à <b class="bsa-dest"></b>. Entre-le ici pour confirmer que c’est bien toi.</p>
      <label>Code de confirmation
        <input name="code" class="bsa-code-in" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="••••••">
      </label>
      <button class="bsa-go bsa-go2" type="submit">Valider le code</button>
      <button class="bsa-link bsa-renvoi" type="button">Renvoyer le code</button>
      <button class="bsa-link bsa-retour" type="button">Changer d’adresse e-mail</button>
    </div>

    <div class="bsa-msg" role="alert"></div>
    <button type="button" class="bsa-link bsa-forgot" hidden>Mot de passe oublié ?</button>
  </form>
  </div>`;

  document.body.appendChild(el);
  ouverte = el;

  const card = $('.bsa-card', el);
  const msg = $('.bsa-msg', el);
  const btnForgot = $('.bsa-forgot', el);
  const f = card.elements;

  const dire = (t, info) => {
    msg.textContent = t || '';
    msg.classList.toggle('info', !!info);
  };

  const secouer = () => card.animate([
    { transform: 'translateX(0)' },
    { transform: 'translateX(-10px)' },
    { transform: 'translateX(10px)' },
    { transform: 'translateX(-6px)' },
    { transform: 'translateX(0)' }
  ], { duration: 380 });

  const mp = mascotte3D();
  const m = fn => mp.then(M => {
    if (M && ouverte === el) return fn(M);
  });

  const centre = i => {
    const r = i.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };

  let etape = 'saisie', emailCode = '', tRenvoi = 0;
  let occupe = true;

  const reposer = () => {
    if (!occupe) m(M => {
      const r = card.getBoundingClientRect();
      M.poser(r.left + r.width / 2, r.top);
    });
  };

  m(M => M.entrer(card.getBoundingClientRect()).then(() => {
    occupe = false;
    reposer();
  }));

  el.addEventListener('scroll', reposer);
  addEventListener('resize', reposer);

  function regler() {
    const ins = onglet === 'in';

    el.querySelectorAll('.bsa-tabs button').forEach(b => {
      b.classList.toggle('on', b.dataset.t === onglet);
    });

    el.querySelectorAll('.f-ins').forEach(l => {
      l.style.display = ins ? '' : 'none';
    });

    $('.bsa-go', el).textContent = ins ? 'Créer mon compte' : 'Me connecter';
    $('.bsa-g span', el).textContent = ins ? 'S’inscrire avec Google' : 'Continuer avec Google';

    f.mdp.autocomplete = ins ? 'new-password' : 'current-password';

    btnForgot.hidden = ins || !echecConnexion;
    dire('');
  }

  regler();

  el.querySelectorAll('.bsa-tabs button').forEach(b => {
    b.onclick = () => {
      onglet = b.dataset.t;
      localStorage.setItem('bsa-onglet', onglet);
      regler();
      m(M => M.saut());
    };
  });

  [f.nom, f.pseudo, f.email].forEach(i => {
    i.addEventListener('focus', () => m(M => {
      M.yeux(false);
      M.regarder(...centre(i));
    }));
  });

  f.mdp.addEventListener('focus', () => m(M => {
    M.regarder(...centre(f.mdp));
    M.yeux(true);
  }));

  f.mdp.addEventListener('blur', () => m(M => M.yeux(false)));

  const fermer = () => {
    removeEventListener('resize', reposer);
    clearInterval(tRenvoi);
    mp.then(M => M && M.sortir());
    el.remove();
    ouverte = null;
    window.dispatchEvent(new Event('bsa-ferme'));
  };

  if (fermable) {
    $('.bsa-x', el).onclick = fermer;
    el.addEventListener('click', e => {
      if (e.target === el) fermer();
    });
  }

  /* Réinitialisation du mot de passe */

  btnForgot.onclick = async () => {
    const email = f.email.value.trim().toLowerCase();

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      dire('Entre d’abord ton adresse e-mail ci-dessus pour réinitialiser ton mot de passe.');
      f.email.focus();
      return;
    }

    btnForgot.disabled = true;

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: location.origin + '/'
      });

      if (error) dire(traduire(error));
      else dire('Un lien de réinitialisation a été envoyé à ' + email + '. Vérifie aussi tes courriers indésirables.', true);
    } catch (_) {
      dire('Connexion impossible. Vérifie ton internet.');
    }

    btnForgot.disabled = false;
  };

  async function pousse(g) {
    const M = await mp;

    if (!M || calme) {
      card.style.transform = `translateX(${g.W}px)`;
      return;
    }

    const y = g.r.bottom - 8;
    const x0 = g.r.left - 46;

    await M.sauterVers(x0, y, 280);

    await M.deplacer(x0, y, x0 + g.W, y, 650, {
      vitesse: 9,
      facil: u => u * u,
      onFrame: p => {
        card.style.transform = `translateX(${p * g.W}px)`;
      }
    });
  }

  async function revient(g) {
    const M = await mp;

    if (M && !calme) {
      const y = g.r.bottom - 8;
      const xr = g.r.right + 46;

      await M.deplacer(xr + g.W, y, xr, y, 600, {
        vitesse: 9,
        ry: -1.1,
        facil: u => 1 - (1 - u) * (1 - u),
        onFrame: p => {
          card.style.transform = `translateX(${(1 - p) * g.W}px)`;
        }
      });

      M.peur();
      await M.sauterVers(g.r.left + g.r.width / 2, g.r.top, 320);
    }

    card.style.transform = '';
    secouer();
  }

  async function inscrire(nom, pseudo, email, mdp) {
    const { data: libre, error: e0 } = await supabase.rpc(
      'pseudo_disponible',
      { p_pseudo: pseudo }
    );

    if (e0) return { erreur: 'Service indisponible (' + e0.message + ').' };
    if (libre === false) return { erreur: 'Ce nom d’utilisateur est déjà pris.' };

    const { data, error } = await supabase.auth.signUp({
      email,
      password: mdp,
      options: {
        data: {
          display_name: nom,
          username: pseudo
        }
      }
    });

    if (error) return { erreur: traduire(error) };

    return data.session ? { ok: true } : { code: email };
  }

  async function connecter(email, mdp) {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: mdp
    });

    if (error && (
      error.code === 'email_not_confirmed' ||
      /not confirmed/i.test(error.message)
    )) {
      const r = await supabase.auth.resend({
        type: 'signup',
        email
      });

      return r.error ? { erreur: traduire(r.error) } : { code: email };
    }

    return error
      ? { erreur: traduire(error), mauvaisMdp: true }
      : { ok: true };
  }

  const main = $('.bsa-main', el);
  const blocCode = $('.bsa-code', el);
  const renvoi = $('.bsa-renvoi', el);

  function cooldown() {
    clearInterval(tRenvoi);

    let t = 60;
    renvoi.disabled = true;

    const maj = () => {
      renvoi.textContent = t > 0
        ? `Renvoyer le code (${t} s)`
        : 'Renvoyer le code';

      renvoi.disabled = t > 0;
    };

    maj();

    tRenvoi = setInterval(() => {
      t--;
      maj();

      if (t <= 0) clearInterval(tRenvoi);
    }, 1000);
  }

  function versCode(adr) {
    etape = 'code';
    emailCode = adr;

    main.hidden = true;
    blocCode.hidden = false;
    btnForgot.hidden = true;

    $('.bsa-dest', el).textContent = adr;
    f.code.value = '';

    dire('');
    cooldown();
    f.code.focus();

    m(M => {
      M.yeux(false);
      M.content();
    });
  }

  renvoi.onclick = async () => {
    dire('');

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: emailCode
    });

    if (error) {
      dire(traduire(error));
    } else {
      dire('Code renvoyé. Regarde aussi dans tes courriers indésirables.', true);
      cooldown();
    }
  };

  $('.bsa-retour', el).onclick = () => {
    etape = 'saisie';
    clearInterval(tRenvoi);
    blocCode.hidden = true;
    main.hidden = false;
    regler();
  };

  async function verifier() {
    const code = f.code.value.replace(/\s/g, '');

    if (!/^\d{6,8}$/.test(code)) {
      dire('Entre le code reçu par e-mail (6 à 8 chiffres).');
      secouer();
      m(M => M.peur());
      return;
    }

    $('.bsa-go2', el).disabled = true;
    occupe = true;

    const r = card.getBoundingClientRect();
    const g = { r, W: innerWidth + r.width };
    const course = pousse(g);

    const { error } = await supabase.auth.verifyOtp({
      email: emailCode,
      token: code,
      type: 'signup'
    });

    await course;

    if (!error) {
      await attendre(150);
      location.href = JEU;
      return;
    }

    await revient(g);
    occupe = false;
    $('.bsa-go2', el).disabled = false;
    dire(traduire(error));
  }

  card.addEventListener('submit', async e => {
    e.preventDefault();
    dire('');

    if (etape === 'code') return verifier();

    const ins = onglet === 'in';
    const nom = f.nom.value.trim();
    const pseudo = f.pseudo.value.trim().toLowerCase();
    const email = f.email.value.trim().toLowerCase();
    const mdp = f.mdp.value;

    const bad = ins && !nom
      ? 'Dis-nous comment t’appeler.'
      : ins && !/^[a-z0-9_]{3,20}$/.test(pseudo)
        ? 'Nom d’utilisateur : 3 à 20 lettres minuscules, chiffres ou _.'
        : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
          ? 'Entre une adresse e-mail valide.'
          : mdp.length < 6
            ? 'Mot de passe : 6 caractères minimum.'
            : '';

    if (bad) {
      dire(bad);
      secouer();
      m(M => M.peur());
      return;
    }

    $('.bsa-go', el).disabled = true;

    const r = card.getBoundingClientRect();
    const g = { r, W: innerWidth + r.width };

    occupe = true;
    const course = pousse(g);

    let res;

    try {
      res = ins
        ? await inscrire(nom, pseudo, email, mdp)
        : await connecter(email, mdp);
    } catch (_) {
      res = { erreur: 'Connexion impossible. Vérifie ton internet.' };
    }

    await course;

    if (res.ok) {
      await attendre(150);

      if (versJeu || ins) location.href = JEU;
      else location.reload();

      return;
    }

    await revient(g);
    occupe = false;

    $('.bsa-go', el).disabled = false;

    if (!ins && res.mauvaisMdp) {
      echecConnexion = true;
      btnForgot.hidden = false;
    }

    if (res.code) return versCode(res.code);

    dire(res.erreur || res.info, !res.erreur);
  });

  $('.bsa-g', el).onclick = async () => {
    m(M => M.saut());

    if (!GOOGLE_ACTIF) {
      dire('La connexion avec Google arrive bientôt. Utilise ton e-mail pour l’instant.', true);
      return;
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: location.origin + (versJeu ? JEU : location.pathname)
      }
    });

    if (error) dire('Connexion Google impossible : ' + error.message);
  };
}

/* ================= Profil ================= */

let profil = null;

const initiale = p => (
  p?.display_name || p?.username || '?'
).trim().charAt(0).toUpperCase();

function avatarHTML(p) {
  return p?.avatar_url
    ? `<img src="${p.avatar_url}" alt="">`
    : initiale(p);
}

const getLangueObj = code =>
  LANGUES.find(l => l.code === code) || LANGUES[0];

async function chargerProfil() {
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    estConnecte = false;
    profil = null;
    appliquerLangue('fr');
    return null;
  }

  estConnecte = true;

  const { data } = await supabase
    .from('profiles')
    .select('username,display_name,avatar_url,langue')
    .eq('id', session.user.id)
    .maybeSingle();

  profil = data || {
    username: '',
    display_name: '',
    langue: 'fr'
  };

  appliquerLangue(
    profil.langue || localStorage.getItem('bsa-lang') || 'fr'
  );

  return profil;
}

function monterNavbar(connecte) {
  const zone = $('.nav-actions');
  if (!zone) return;

  $('#bsa-nav', zone)?.remove();

  if (!connecte) return;

  const b = document.createElement('button');
  b.id = 'bsa-nav';
  b.type = 'button';
  b.className = 'bsa-av';
  b.innerHTML = avatarHTML(profil);
  b.setAttribute('aria-label', 'Mon profil');
  b.onclick = ouvrirProfil;

  zone.append(b);
}

/* ================= Fenêtre du profil ================= */

function ouvrirProfil() {
  if (ouverte) return;

  let langueChoisie = langueActuelle;
  const courante = getLangueObj(langueChoisie);

  const itemsLangues = LANGUES.map(l => `
    <li class="bsa-lang-item${l.code === langueChoisie ? ' on' : ''}"
        data-lang="${l.code}" role="button" tabindex="0">
      <span class="bsa-flag" aria-hidden="true">${l.flag}</span>
      <span>${l.label}</span>
    </li>
  `).join('');

  const el = document.createElement('div');
  el.className = 'bsa';
  el.style.paddingTop = '24px';

  el.innerHTML = `<div class="bsa-wrap">
    <div class="bsa-card">
      <button type="button" class="bsa-x" aria-label="Fermer">×</button>

      <button type="button" class="bsa-av bsa-big" aria-label="Changer la photo">
        ${avatarHTML(profil)}
      </button>

      <input type="file" accept="image/*" hidden>

      <h2>Mon profil</h2>
      <div class="bsa-uname">@${profil.username}</div>

      <label>Ton nom
        <input name="nom" maxlength="30" value="">
      </label>

      <div class="bsa-lang-box">
        <span class="bsa-lang-lbl">Langue du site</span>

        <button type="button" class="bsa-lang-current" aria-expanded="false">
          <span class="bsa-lang-current-left">
            <span class="bsa-flag" data-cur-flag aria-hidden="true">${courante.flag}</span>
            <span data-cur-label>${courante.label}</span>
          </span>
          <span class="bsa-lang-arrow" data-cur-arrow aria-hidden="true">▼</span>
        </button>

        <ul class="bsa-lang-list" hidden>${itemsLangues}</ul>
      </div>

      <button class="bsa-go" type="button">Enregistrer</button>

      <a class="bsa-sec" href="${JEU}" style="margin-top:10px">
        Jouer avec ma mascotte
      </a>

      <button class="bsa-sec" type="button" data-out style="margin-top:10px">
        Se déconnecter
      </button>

      <button class="bsa-danger" type="button" data-del style="margin-top:10px">
        Supprimer mon compte
      </button>

      <div class="bsa-msg"></div>
    </div>
  </div>`;

  document.body.appendChild(el);
  ouverte = el;

  const nom = $('input[name=nom]', el);
  const msg = $('.bsa-msg', el);
  const av = $('.bsa-big', el);
  const file = $('input[type=file]', el);
  const btnCur = $('.bsa-lang-current', el);
  const listeLang = $('.bsa-lang-list', el);

  nom.value = profil.display_name || '';

  const fermer = () => {
    el.remove();
    ouverte = null;
  };

  $('.bsa-x', el).onclick = fermer;

  el.addEventListener('click', e => {
    if (e.target === el) fermer();
  });

  const majBoutonCourant = code => {
    const obj = getLangueObj(code);

    $('[data-cur-flag]', el).textContent = obj.flag;
    $('[data-cur-label]', el).textContent = obj.label;

    el.querySelectorAll('.bsa-lang-item').forEach(li => {
      li.classList.toggle('on', li.dataset.lang === code);
    });
  };

  const setListeOuverte = ouverteListe => {
    listeLang.hidden = !ouverteListe;

    btnCur.setAttribute(
      'aria-expanded',
      ouverteListe ? 'true' : 'false'
    );

    $('[data-cur-arrow]', el).textContent =
      ouverteListe ? '▲' : '▼';
  };

  btnCur.onclick = () => {
    setListeOuverte(listeLang.hidden);
  };

  /* Changement de langue */

  const choisirLangue = async code => {
    if (!estConnecte || !LANGUES.some(l => l.code === code)) {
      appliquerLangue('fr');
      return;
    }

    langueChoisie = code;
    majBoutonCourant(code);
    setListeOuverte(false);

    appliquerLangue(code);

    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      appliquerLangue('fr');
      return;
    }

    const { error } = await supabase
      .from('profiles')
      .update({ langue: code })
      .eq('id', session.user.id);

    if (error) {
      msg.classList.remove('info');
      msg.textContent = 'Impossible d’enregistrer la langue.';
      return;
    }

    profil.langue = code;
    msg.classList.add('info');
    msg.textContent = 'Langue du site mise à jour.';
  };

  el.querySelectorAll('.bsa-lang-item').forEach(li => {
    li.onclick = () => choisirLangue(li.dataset.lang);

    li.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        choisirLangue(li.dataset.lang);
      }
    };
  });

  /* Avatar */

  av.onclick = () => file.click();

  let nouvelAvatar = null;

  file.onchange = async () => {
    const fic = file.files[0];
    if (!fic) return;

    msg.textContent = 'Envoi de la photo…';
    msg.classList.add('info');

    try {
      const bmp = await createImageBitmap(fic);
      const c = document.createElement('canvas');
      const t = Math.min(bmp.width, bmp.height);

      c.width = c.height = 256;

      c.getContext('2d').drawImage(
        bmp,
        (bmp.width - t) / 2,
        (bmp.height - t) / 2,
        t,
        t,
        0,
        0,
        256,
        256
      );

      const blob = await new Promise(r =>
        c.toBlob(r, 'image/webp', 0.85)
      );

      if (!blob) throw new Error('Conversion impossible');

      const { data: { session } } = await supabase.auth.getSession();

      if (!session) throw new Error('Session expirée');

      const chemin = session.user.id + '/avatar.webp';

      const { error } = await supabase.storage
        .from('avatars')
        .upload(chemin, blob, {
          upsert: true,
          contentType: 'image/webp'
        });

      if (error) throw error;

      nouvelAvatar =
        supabase.storage.from('avatars').getPublicUrl(chemin).data.publicUrl
        + '?v=' + Date.now();

      av.innerHTML = `<img src="${nouvelAvatar}" alt="">`;

      msg.textContent = 'Photo prête : appuie sur Enregistrer.';
    } catch (e) {
      msg.classList.remove('info');
      msg.textContent = 'Photo refusée (image trop lourde ?).';
    }
  };

  /* Enregistrement du profil */

  $('.bsa-go', el).onclick = async () => {
    const { error } = await supabase.rpc('maj_profil', {
      p_nom: nom.value,
      p_avatar: nouvelAvatar
    });

    if (error) {
      msg.classList.remove('info');
      msg.textContent = 'Impossible d’enregistrer.';
      return;
    }

    await chargerProfil();
    monterNavbar(true);
    fermer();
  };

  /* Déconnexion */

  $('[data-out]', el).onclick = async () => {
    estConnecte = false;
    appliquerLangue('fr');

    await supabase.auth.signOut();

    location.href = '/';
  };

  /* Suppression du compte */

  $('[data-del]', el).onclick = () => {
    const pop = document.createElement('div');
    pop.className = 'bsa-pop';

    pop.innerHTML = `<div class="bsa-pop-card">
      <h2 style="font-size:18px;margin-bottom:8px">
        Supprimer ton compte ?
      </h2>

      <p class="bsa-sub" style="display:block;margin-bottom:0">
        Es-tu vraiment sûr ? Ta mascotte, tes pièces et ton profil seront définitivement supprimés.
      </p>

      <div class="bsa-pop-actions">
        <button type="button" class="bsa-sec" data-annuler>
          Annuler
        </button>

        <button type="button" class="bsa-danger-solid" data-confirmer>
          Oui, supprimer
        </button>
      </div>
    </div>`;

    el.appendChild(pop);

    $('[data-annuler]', pop).onclick = () => pop.remove();

    pop.addEventListener('click', e => {
      if (e.target === pop) pop.remove();
    });

    $('[data-confirmer]', pop).onclick = async () => {
      const btnConf = $('[data-confirmer]', pop);

      btnConf.disabled = true;
      btnConf.textContent = 'Suppression…';

      try {
        const { error } = await supabase.rpc('supprimer_compte');

        if (error) throw error;

        estConnecte = false;
        profil = null;
        appliquerLangue('fr');

        await supabase.auth.signOut();

        location.href = '/';
      } catch (error) {
        pop.remove();

        msg.classList.remove('info');
        msg.textContent =
          'Erreur lors de la suppression : ' + error.message;
      }
    };
  };
}

/* ================= API publique + démarrage ================= */

window.BSAuth = {
  ouvrir,

  ouvrirOuJouer: async () => {
    const { data } = await supabase.auth.getSession();

    data.session
      ? (location.href = JEU)
      : ouvrir({ versJeu: true });
  },

  exiger: async () => {
    const { data } = await supabase.auth.getSession();

    if (data.session) return true;

    ouvrir();
    return false;
  },

  deconnexion: async () => {
    estConnecte = false;
    profil = null;
    appliquerLangue('fr');

    await supabase.auth.signOut();

    location.href = '/';
  },

  getLangue: () => estConnecte ? langueActuelle : 'fr',

  setLangue: code => {
    if (!estConnecte) return appliquerLangue('fr');
    appliquerLangue(code);
  }
};

const { data: init } = await supabase.auth.getSession();

estConnecte = !!init.session;
window.BSAuth.connecte = estConnecte;

if (estConnecte) {
  await chargerProfil();
  monterNavbar(true);
} else {
  appliquerLangue('fr');
  monterNavbar(false);

  if (OBLIGATOIRE) ouvrir({ versJeu: true });
}

supabase.auth.onAuthStateChange((ev, session) => {
  estConnecte = !!session;
  window.BSAuth.connecte = estConnecte;

  if (ev === 'SIGNED_OUT') {
    profil = null;
    monterNavbar(false);
    appliquerLangue('fr');
  }
});
