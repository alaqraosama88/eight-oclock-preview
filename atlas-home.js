(() => {
  const atlas = document.querySelector('[data-services-atlas]');
  if (!atlas) return;

  const list = atlas.querySelector('[data-choice-list]');
  const choices = [...list.querySelectorAll('[data-choice]')];
  const frames = [...atlas.querySelectorAll('[data-scene]')];
  const captions = [...atlas.querySelectorAll('[data-caption]')];
  if (!choices.length || choices.length !== frames.length || choices.length !== captions.length) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const rtl = document.documentElement.dir === 'rtl';
  let current = 0;
  let selected = 0;
  let ticket = 0;
  let finishTimer;

  function markSelection(index) {
    choices.forEach((choice, position) => {
      choice.tabIndex = index === position ? 0 : -1;
      choice.setAttribute('aria-selected', String(index === position));
      captions[position].hidden = position !== index;
    });
  }

  function finish() {
    clearTimeout(finishTimer);
    frames.forEach((frame, position) => {
      frame.hidden = position !== current;
      frame.classList.toggle('is-current', position === current);
      frame.classList.remove('is-entering', 'is-under');
      frame.setAttribute('aria-hidden', String(position !== current));
    });
  }

  async function select(index, focus = false) {
    if (focus) choices[index].focus({preventScroll: true});
    if (index === selected) return;
    const serial = ++ticket;
    selected = index;
    markSelection(index);
    const next = frames[index];
    const photo = next.querySelector('img');
    photo.loading = 'eager';
    if (!photo.complete) {
      try { await photo.decode(); } catch { /* Alt text remains available. */ }
    }
    if (serial !== ticket || index === current) return;

    finish();
    const previous = frames[current];
    previous.classList.replace('is-current', 'is-under');
    previous.setAttribute('aria-hidden', 'true');
    next.hidden = false;
    next.setAttribute('aria-hidden', 'false');
    next.classList.add('is-current');
    current = index;
    if (reduce.matches) {
      finish();
    } else {
      next.classList.add('is-entering');
      finishTimer = setTimeout(finish, 735);
    }
  }

  list.setAttribute('role', 'tablist');
  choices.forEach((choice, index) => {
    const key = choice.dataset.choice;
    const frame = frames[index];
    choice.id = 'atlas-tab-' + key;
    frame.id = 'atlas-panel-' + key;
    choice.setAttribute('role', 'tab');
    choice.setAttribute('aria-controls', frame.id);
    frame.setAttribute('role', 'tabpanel');
    frame.setAttribute('aria-labelledby', choice.id);
    choice.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      select(index);
    });
    choice.addEventListener('keydown', event => {
      let target;
      switch (event.key) {
        case 'ArrowRight': target = index + (rtl ? -1 : 1); break;
        case 'ArrowLeft': target = index + (rtl ? 1 : -1); break;
        case 'ArrowDown': target = index + (matchMedia('(max-width:700px)').matches ? 2 : 1); break;
        case 'ArrowUp': target = index - (matchMedia('(max-width:700px)').matches ? 2 : 1); break;
        case 'Home': target = 0; break;
        case 'End': target = choices.length - 1; break;
        case ' ': case 'Enter': target = index; break;
        default: return;
      }
      event.preventDefault();
      select((target + choices.length) % choices.length, true);
    });
  });
  markSelection(0);
  finish();
  reduce.addEventListener('change', () => { if (reduce.matches) finish(); });

  // An intentional horizontal swipe changes the scene; vertical gestures keep scrolling.
  let origin;
  atlas.addEventListener('touchstart', event => {
    origin = null;
    if (event.touches.length !== 1 || event.target.closest('a, button')) return;
    origin = [event.touches[0].clientX, event.touches[0].clientY];
  }, { passive: true });
  atlas.addEventListener('touchcancel', () => { origin = null; }, { passive: true });
  atlas.addEventListener('touchend', event => {
    if (!origin || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - origin[0];
    const dy = event.changedTouches[0].clientY - origin[1];
    origin = null;
    if (Math.abs(dx) < 52 || Math.abs(dx) <= Math.abs(dy) * 1.6) return;
    const delta = dx < 0 ? 1 : -1;
    select((selected + choices.length + (rtl ? -delta : delta)) % choices.length);
  }, { passive: true });

  if (!('IntersectionObserver' in window) || reduce.matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('.atlas-proof__head, .atlas-figures, .atlas-work__head, .atlas-sector, .atlas-company__copy').forEach(element => {
    element.dataset.atlasReveal = '';
    observer.observe(element);
  });
})();
