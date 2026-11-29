// LOCAL-ONLY switch: while a project is being built and polished, nothing may talk to GitHub.
// To re-enable later: run  localStorage.setItem('mrt_allow_github','1')  in the browser console and start the
// server with  MRT_LOCAL_ONLY=0.
function readAllow() {
  try { return typeof localStorage !== 'undefined' && localStorage.getItem('mrt_allow_github') === '1'; } catch { return false; }
}

export const LOCAL_ONLY = !readAllow();
export const LOCAL_ONLY_MSG =
  'Chế độ CHỈ LOCALHOST đang bật: đã ngắt mọi kết nối GitHub (push, Cloud Build, Releases). Build & test hoàn toàn trên máy này.';

if (LOCAL_ONLY) {
  // Forget any GitHub token / repo / cloud mode saved earlier in this browser.
  try {
    localStorage.removeItem('mrt_cloud_build_cfg_v1');
    const key = 'mrt_factory_remote_cfg_v1';
    const raw = localStorage.getItem(key);
    if (raw) {
      const cfg = JSON.parse(raw);
      if (cfg.mode === 'cloud') {
        cfg.mode = 'auto';
        localStorage.setItem(key, JSON.stringify(cfg));
      }
    }
  } catch {
    // storage unavailable: nothing to purge
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.add('local-only');
    document.querySelector('#factory-mode-sel option[value="cloud"]')?.remove();
  }
}
