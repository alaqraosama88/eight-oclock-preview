(() => {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sessionKey = 'eight-oclock:intro:cinema-1';
  let generation = 0;
  let timeout;

  function dismiss() {
    generation++;
    clearTimeout(timeout);
    root.classList.remove('show-brand-intro', 'brand-intro-running');
  }

  function decodeLayer(image) {
    if (image.dataset.src && (image.getAttribute('src') !== image.dataset.src ||
        (image.complete && !image.naturalWidth))) {
      image.src = image.dataset.src;
    }
    if (!image.getAttribute('src')) return Promise.reject();
    if (image.decode) return image.decode();
    if (image.complete) return image.naturalWidth ? Promise.resolve() : Promise.reject();
    return new Promise((resolve, reject) => {
      image.addEventListener('load', resolve, {once: true});
      image.addEventListener('error', reject, {once: true});
    });
  }

  function play() {
    if (motion.matches) return;
    dismiss();
    const ticket = generation;
    root.classList.add('show-brand-intro');
    // Time includes DOM creation. On slow pages the visitor gets the page.
    timeout = window.setTimeout(dismiss, 800);
    async function prepare() {
      if (ticket !== generation) return;
      const layers = document.querySelectorAll('.brand-intro__final, .brand-intro__part');
      if (layers.length !== 9) { dismiss(); return; }
      try {
        await Promise.all(Array.from(layers, decodeLayer));
      } catch {
        if (ticket === generation) dismiss();
        return;
      }
      if (ticket !== generation) return;
      clearTimeout(timeout);
      root.classList.add('brand-intro-running');
      timeout = window.setTimeout(dismiss, 2790);
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', prepare, {once: true});
    } else {
      prepare();
    }
  }

  const url = new URL(location.href);
  const demo = url.searchParams.get('intro') === '1';
  if (demo) {
    url.searchParams.delete('intro');
    try {
      history.replaceState(history.state, '', url.href);
    } catch {
      // A restricted history context shouldn't prevent an explicit replay.
    }
  }
  let firstVisit = false;
  // Deep links should arrive directly at the requested content.
  const homePath = /^\/(?:en(?:\.html)?|index\.html)?\/?$/.test('/' + url.pathname.slice("/eight-oclock-preview/".length));
  const homeEntrance = homePath && !url.hash && !url.searchParams.has('service') && !url.searchParams.has('path');
  try {
    firstVisit = homeEntrance && !sessionStorage.getItem(sessionKey);
    if (homeEntrance && !motion.matches) sessionStorage.setItem(sessionKey, '1');
  } catch {
    firstVisit = false;
  }
  if (demo || firstVisit) play();

  function attachReplay() {
    const button = document.querySelector('[data-replay-intro]');
    if (!button) return;
    button.hidden = motion.matches;
    button.addEventListener('click', () => {
      if (motion.matches) return;
      play();
      if (document.body.classList.contains('home-entry')) {
        const main = document.querySelector('main');
        if (main) {
          main.setAttribute('tabindex','-1');
          main.focus({preventScroll:true});
        }
        window.scrollTo({top:0, behavior:'instant'});
      }
    });
    motion.addEventListener('change', () => {
      button.hidden = motion.matches;
      if (motion.matches) dismiss();
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachReplay, {once: true});
  } else {
    attachReplay();
  }
  document.addEventListener('animationend', event => {
    if (event.animationName === 'intro-curtain') dismiss();
  });
  // Keyboard, touch and wheel input can always bypass the signature.
  for (const type of ['pointerdown','keydown','wheel','pagehide']) {
    window.addEventListener(type, () => {
      if (root.classList.contains('show-brand-intro')) dismiss();
    }, {capture: true, passive: true});
  }
})();
