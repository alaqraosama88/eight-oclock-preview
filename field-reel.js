(() => {
  const cover = document.querySelector('[data-field-reel]');
  if (!cover) return;

  const stage = cover.querySelector('[data-field-stage]');
  const links = Array.from(cover.querySelectorAll('[data-field-key]'));
  const scenes = links.map(link => cover.querySelector('#field-scene-' + link.dataset.fieldKey));
  if (!stage || !links.length || scenes.some(scene => !scene)) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rtl = document.documentElement.dir === 'rtl';
  let active = 0;
  let requested = 0;
  let version = 0;
  let cleanupTimer;
  let startPoint;

  // All four choices are actual service links until this enhancement has loaded.
  const buttons = links.map((link, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = link.className;
    button.setAttribute('aria-controls', scenes[index].id);
    button.setAttribute('aria-pressed', String(index === active));
    button.append(...link.childNodes);
    link.replaceWith(button);
    return button;
  });

  function prepare(scene) {
    return Promise.all(Array.from(scene.querySelectorAll('img'), image => {
      image.loading = 'eager';
      return image.decode ? image.decode().catch(() => {}) : Promise.resolve();
    }));
  }

  function settle(except) {
    scenes.forEach((scene, index) => {
      if (index === except) return;
      scene.hidden = true;
      scene.inert = true;
      scene.setAttribute('aria-hidden', 'true');
      delete scene.dataset.enter;
    });
  }

  async function select(index) {
    requested = index;
    const selection = ++version;
    if (index === active) return;

    const incoming = scenes[index];
    await prepare(incoming);
    if (selection !== version) return;

    window.clearTimeout(cleanupTimer);
    settle(active);
    const outgoing = scenes[active];
    delete outgoing.dataset.fieldOpening;
    outgoing.inert = true;
    outgoing.setAttribute('aria-hidden', 'true');
    delete outgoing.dataset.enter;

    incoming.hidden = false;
    incoming.inert = false;
    incoming.removeAttribute('aria-hidden');
    incoming.dataset.enter = '';
    active = index;
    buttons.forEach((button, position) => {
      button.setAttribute('aria-pressed', String(position === active));
    });

    if (reducedMotion.matches) settle(active);
    else cleanupTimer = window.setTimeout(() => settle(active), 770);
  }

  function adjacent(index, delta) {
    return (index + delta + buttons.length) % buttons.length;
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => select(index));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = adjacent(index, rtl ? -1 : 1);
      else if (event.key === 'ArrowLeft') next = adjacent(index, rtl ? 1 : -1);
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = buttons.length - 1;
      else return;
      event.preventDefault();
      buttons[next].focus();
      select(next);
    });
  });

  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.pointerType === 'mouse' || event.target.closest('a')) return;
    startPoint = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }, { passive: true });
  stage.addEventListener('pointercancel', () => { startPoint = null; });
  stage.addEventListener('pointerup', event => {
    if (!startPoint || event.pointerId !== startPoint.id) return;
    const dx = event.clientX - startPoint.x;
    const dy = event.clientY - startPoint.y;
    startPoint = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    select(adjacent(requested, (dx < 0 ? 1 : -1) * (rtl ? -1 : 1)));
  }, { passive: true });

  settle(active);
})();
