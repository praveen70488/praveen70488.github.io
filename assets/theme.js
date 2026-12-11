// Screenhow website: light/dark theme switch (11 Dec 2026).
// Loaded in <head> without defer, right after <meta name="color-scheme">, so the saved choice applies before the page paints.
// Two states: follow the system (nothing saved) or the opposite of the system (saved as "light" or "dark").
(() => {
  const KEY = 'site-theme';   // fixed name, does not follow the product name (was 'screenhow-theme')
  const SYSTEM = 'light dark';
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta) return;
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const apply = (v) => { meta.content = v === 'light' || v === 'dark' ? v : SYSTEM; };
  apply(read());
  document.documentElement.classList.add('has-theme');   // CSS shows the switch only when this script runs
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.theme-btn')) return;
    const shown = meta.content === SYSTEM ? (sysDark.matches ? 'dark' : 'light') : meta.content;
    const target = shown === 'dark' ? 'light' : 'dark';
    const system = sysDark.matches ? 'dark' : 'light';
    try { if (target === system) localStorage.removeItem(KEY); else localStorage.setItem(KEY, target); } catch { /* not saved; still applied */ }
    apply(target === system ? null : target);
  });
  addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) apply(read()); });   // another tab changed it
})();
