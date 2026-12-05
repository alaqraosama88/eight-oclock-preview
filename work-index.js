(() => {
  const pointerLayout = window.matchMedia('(min-width: 861px) and (hover: hover) and (pointer: fine)');

  for (const index of document.querySelectorAll('.work-index__browse')) {
    const items = Array.from(index.querySelectorAll('[data-work-link]'));
    if (items.length < 2) continue;

    let active = items[0];
    let leaving;
    let transitionEnd;
    active.classList.add('is-selected');

    function applyLayout() {
      index.classList.toggle('is-browsable', pointerLayout.matches);
    }

    function select(item) {
      if (!pointerLayout.matches || item === active) return;
      window.clearTimeout(transitionEnd);
      leaving?.classList.remove('is-leaving');
      active.classList.remove('is-selected');
      active.classList.add('is-leaving');
      leaving = active;
      active = item;
      active.classList.add('is-selected');
      index.classList.add('has-changed');
      transitionEnd = window.setTimeout(() => {
        leaving?.classList.remove('is-leaving');
        leaving = null;
      }, 550);
    }

    for (const item of items) {
      item.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'touch') select(item);
      });
      item.addEventListener('focus', () => select(item));
    }

    applyLayout();
    pointerLayout.addEventListener('change', applyLayout);
  }
})();
