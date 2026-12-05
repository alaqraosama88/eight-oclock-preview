(() => {
  const explorer = document.querySelector('.model-explorer');
  if (!explorer) return;

  const model = explorer.querySelector('[data-building-model]');
  const list = explorer.querySelector('[data-choice-list]');
  const choices = Array.from(list.querySelectorAll('[data-choice]'));
  const panels = choices.map(choice => explorer.querySelector('#scene-' + choice.dataset.choice));
  if (!model || choices.length === 0 || panels.some(panel => !panel)) return;

  function select(index, focus = false) {
    const active = choices[index];
    model.dataset.state = active.dataset.choice;
    choices.forEach((choice, i) => {
      const selected = i === index;
      choice.tabIndex = selected ? 0 : -1;
      choice.setAttribute('aria-selected', String(selected));
      panels[i].hidden = !selected;
    });
    if (focus) active.focus({ preventScroll: true });
  }

  list.setAttribute('role', 'tablist');
  choices.forEach((choice, index) => {
    const panel = panels[index];
    choice.setAttribute('role', 'tab');
    choice.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', choice.id);

    choice.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      select(index);
    });
    choice.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const rtl = getComputedStyle(list).direction === 'rtl';
      const next = event.key === 'ArrowRight' ? (rtl ? -1 : 1) :
        event.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0;
      let target;
      if (next) target = (index + next + choices.length) % choices.length;
      else if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = choices.length - 1;
      else if (event.key === ' ' || event.key === 'Enter') target = index;
      else return;
      event.preventDefault();
      select(target, true);
    });
  });
  select(0);
})();
