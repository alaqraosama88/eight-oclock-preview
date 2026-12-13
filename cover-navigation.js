(() => {
  if (!('onpageswap' in window) || !('onpagereveal' in window)) return;

  function route(address) {
    if (!address) return '';
    const url = new URL(address, location.href);
    if (url.origin !== location.origin) return '';
    return url.pathname.replace(/\/index\.html$/, '/eight-oclock-preview/ar.html').replace(/\.html$/, '').replace(/\/$/, '');
  }

  function coverFor(otherPage) {
    const path = route(otherPage);
    const detail = document.querySelector('[data-case-cover]');
    if (detail) {
      // Only the homepage and portfolio in this language contain a work index.
      const here = route(location.href);
      const index = here.replace(/-(retail|institutions|partners|sectors)$/, '');
      const home = index.replace(/(?:en-)?portfolio$/, document.documentElement.lang === 'en' ? 'en' : '').replace(/\/$/, '');
      return path === index || path === home ? detail : null;
    }
    for (const link of document.querySelectorAll('[data-work-link]')) {
      if (route(link.href) !== path) continue;
      const key = link.dataset.workLink;
      const cover = document.querySelector('[data-work-cover="' + CSS.escape(key) + '"]');
      if (cover) return cover;
    }
    return null;
  }

  function connect(transition, otherPage) {
    if (!transition) return;
    const cover = otherPage && coverFor(otherPage);
    const bounds = cover?.getBoundingClientRect();
    if (!bounds || !bounds.width || !bounds.height || bounds.bottom <= 0 || bounds.top >= window.innerHeight ||
        getComputedStyle(cover).visibility === 'hidden' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      transition.skipTransition();
      return;
    }
    cover.classList.add('cover-in-transit');
    const clear = () => cover.classList.remove('cover-in-transit');
    transition.finished.then(clear, clear);
    window.addEventListener('pageshow', event => { if (event.persisted) clear(); }, { once: true });
  }

  window.addEventListener('pageswap', event => connect(event.viewTransition, event.activation?.entry?.url));
  window.addEventListener('pagereveal', event => connect(event.viewTransition, window.navigation?.activation?.from?.url));
})();
