(() => {
  const main = document.querySelector('.work-gallery');
  if (!main) return;
  const arabic = document.documentElement.lang === 'ar';
  const formatter = new Intl.NumberFormat(arabic ? 'ar-SA' : 'en');
  const countMessage = count => arabic ? 'عدد النتائج ' + formatter.format(count) : count + (count === 1 ? ' result' : ' results');

  const filters = main.querySelector('.wg-filters');
  if (filters) {
    const status = main.querySelector('[data-gallery-status]');
    const choices = [...filters.querySelectorAll('[data-gallery-filter]')];
    const posters = [...main.querySelectorAll('[data-work-link]')];

    function preview(current) {
      for (const poster of posters) poster.classList.toggle('cb-preview', poster === current);
    }

    for (const poster of posters) {
      poster.addEventListener('focus', () => preview(poster));
      poster.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'touch') preview(poster);
      });
    }
    filters.hidden = false;
    for (const button of choices) {
      button.addEventListener('click', () => {
        const value = button.dataset.galleryFilter;
        for (const choice of choices) choice.setAttribute('aria-pressed', String(choice === button));
        for (const poster of posters) poster.hidden = value !== 'all' && poster.dataset.collection !== value;
        const visible = posters.filter(poster => !poster.hidden);
        preview(visible[0]);
        status.textContent = countMessage(visible.length);
      });
    }
  }

  const records = [...main.querySelectorAll('details[data-directory-entry]')];
  if (!records.length) return;

  function openFromLocation() {
    const record = records.find(entry => '#' + entry.id === location.hash);
    if (record) record.open = true;
  }
  openFromLocation();
  window.addEventListener('hashchange', openFromLocation);

  const register = main.querySelector('.cb-register');
  const desktop = window.matchMedia('(min-width:781px)');
  const header = document.querySelector('.oc-header');
  let frame = 0;

  function alignReader() {
    frame = 0;
    if (!desktop.matches) return;
    const sheet = register.querySelector('.cb-record[open]:not([hidden]) .cb-sheet');
    if (!sheet) return;
    const height = sheet.offsetHeight;
    register.style.setProperty('--cb-reader-height', height + 'px');
    const bounds = register.getBoundingClientRect();
    const top = (header ? header.offsetHeight : 0) + 12;
    const offset = Math.max(0, Math.min(top - bounds.top, bounds.height - height));
    register.style.setProperty('--cb-reader-offset', Math.round(offset) + 'px');
  }

  function requestAlignment() {
    if (desktop.matches && !frame) frame = window.requestAnimationFrame(alignReader);
  }
  register.addEventListener('toggle', requestAlignment, true);
  window.addEventListener('scroll', requestAlignment, {passive:true});
  window.addEventListener('resize', requestAlignment);
  document.addEventListener('8oclock-content-updated', requestAlignment);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(requestAlignment);
    for (const sheet of register.querySelectorAll('.cb-sheet')) observer.observe(sheet);
  }
  requestAlignment();

  const search = main.querySelector('#work-search');
  if (!search) return;
  const empty = main.querySelector('[data-directory-empty]');
  const status = main.querySelector('[data-directory-status]');
  const normalize = text => text.normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036f]/g, '').toLocaleLowerCase().trim();

  function filterEntries() {
    const words = normalize(search.value).split(/\s+/);
    for (const entry of records) {
      const fields = [entry.querySelector('summary').textContent, entry.querySelector('img')?.alt, entry.querySelector('.cb-facts')?.textContent];
      const content = normalize(fields.filter(Boolean).join(' '));
      entry.hidden = !words.every(word => content.includes(word));
    }
    const visible = records.filter(entry => !entry.hidden);
    if (visible.length && !visible.some(entry => entry.open)) visible[0].open = true;
    empty.hidden = visible.length > 0;
    status.textContent = countMessage(visible.length);
  }
  search.parentElement.hidden = false;
  search.addEventListener('input', filterEntries);
  document.addEventListener('8oclock-content-updated', filterEntries);
  if (search.value) filterEntries();
})();
