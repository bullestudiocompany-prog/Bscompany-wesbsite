/* Installation du site comme application */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
let evt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); evt = e; dispatchEvent(new Event('bsc-installable')); });
window.BSInstall = {
  dejaInstallee: () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
  possible: () => !!evt,
  ios: () => /iphone|ipad|ipod/i.test(navigator.userAgent),
  installer: async () => { if (!evt) return false; evt.prompt(); const r = await evt.userChoice; evt = null; return r.outcome === 'accepted'; }
};
