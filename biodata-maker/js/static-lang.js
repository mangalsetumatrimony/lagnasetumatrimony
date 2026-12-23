/* Shared language switcher for static info pages (guide.html, privacy.html, terms.html, about.html) */
(() => {
  const LANG_KEY = 'bio2_lang';
  const CODES = ['en', 'hi', 'gu'];

  let current = 2; // default Gujarati (matches app default)
  try {
    const saved = parseInt(localStorage.getItem(LANG_KEY), 10);
    if ([0, 1, 2].includes(saved)) current = saved;
  } catch { /* ignore */ }

  function apply(langIndex) {
    current = [0, 1, 2].includes(langIndex) ? langIndex : 0;
    document.documentElement.lang = CODES[current];
    try { localStorage.setItem(LANG_KEY, String(current)); } catch { /* ignore */ }

    document.querySelectorAll('[data-site-lang]').forEach(btn => {
      btn.classList.toggle('on', Number(btn.dataset.siteLang) === current);
    });

    document.querySelectorAll('[data-t]').forEach(el => {
      const parts = el.dataset.t.split('|');
      el.textContent = parts[current] || parts[0];
    });
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-site-lang]');
    if (!btn) return;
    apply(Number(btn.dataset.siteLang));
  });

  document.addEventListener('DOMContentLoaded', () => {
    apply(current);
    if (window.Bio?.particles) window.Bio.particles.init();
  });
})();
