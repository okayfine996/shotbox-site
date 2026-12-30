(function () {
  const SUPPORTED = ['en', 'zh-Hans', 'zh-Hant'];
  const STORAGE_KEY = 'slip-lang';

  function detectLang() {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('lang');
    if (fromQuery && SUPPORTED.includes(fromQuery)) return fromQuery;

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch (_) {}

    const pref = (navigator.language || '').toLowerCase();
    if (pref.startsWith('zh-hant') || pref.startsWith('zh-hk') || pref.startsWith('zh-tw')) return 'zh-Hant';
    if (pref.startsWith('zh')) return 'zh-Hans';
    return 'en';
  }

  function applyLang(lang, persist) {
    if (!SUPPORTED.includes(lang)) lang = 'en';

    document.documentElement.lang = lang;
    document.querySelectorAll('.lang-switch button').forEach((btn) => {
      btn.setAttribute('aria-selected', btn.dataset.lang === lang ? 'true' : 'false');
    });

    document.querySelectorAll('.lang-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.dataset.lang === lang);
    });

    document.querySelectorAll('[data-i18n-en]').forEach((el) => {
      const key = 'i18n' + lang.replace(/-([a-z])/gi, (_, c) => c.toUpperCase()).replace(/^./, (c) => c.toUpperCase());
      const value = el.dataset[key] || el.dataset.i18nEn;
      if (value) el.textContent = value;
    });

    document.querySelectorAll('[data-src-en]').forEach((img) => {
      const src = img.getAttribute('data-src-' + lang) || img.getAttribute('data-src-en');
      if (src && img.getAttribute('src') !== src) img.setAttribute('src', src);
    });

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, lang);
      } catch (_) {}
    }
  }

  document.querySelectorAll('.lang-switch button').forEach((btn) => {
    btn.addEventListener('click', () => applyLang(btn.dataset.lang, true));
  });

  applyLang(detectLang(), false);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );
    targets.forEach((el) => observer.observe(el));
  }
})();
