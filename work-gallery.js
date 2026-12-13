(() => {
  const main = document.querySelector('.work-gallery');
  if (!main) return;

  const arabic = document.documentElement.lang === 'ar';
  const formatter = new Intl.NumberFormat(arabic ? 'ar-SA' : 'en');
  function countMessage(count) {
    return arabic ? 'عدد النتائج ' + formatter.format(count) : count + (count === 1 ? ' result' : ' results');
  }

  const filters = main.querySelector('.wg-filters');
  if (filters) {
    const status = main.querySelector('[data-gallery-status]');
    const choices = [...filters.querySelectorAll('[data-gallery-filter]')];
    const posters = [...main.querySelectorAll('[data-work-link]')];
    for (const button of choices) {
      button.addEventListener('click', () => {
        const value = button.dataset.galleryFilter;
        for (const choice of choices) choice.setAttribute('aria-pressed', String(choice === button));
        for (const poster of posters) poster.hidden = value !== 'all' && poster.dataset.collection !== value;
        status.textContent = countMessage(posters.filter(poster => !poster.hidden).length);
      });
    }
    filters.hidden = false;
  }

  const search = main.querySelector('#work-search');
  if (!search) return;
  const records = [...main.querySelectorAll('[data-directory-entry]')];
  const empty = main.querySelector('[data-directory-empty]');
  const status = main.querySelector('[data-directory-status]');
  const normalize = value => value.normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036f]/g, '')
    .toLocaleLowerCase().trim();

  function filterEntries() {
    const words = normalize(search.value).split(/\s+/);
    for (const entry of records) {
      const content = normalize((entry.dataset.alias || '') + ' ' + entry.textContent + ' ' + (entry.querySelector('img')?.alt || ''));
      entry.hidden = !words.every(word => content.includes(word));
    }
    const count = records.filter(entry => !entry.hidden).length;
    empty.hidden = count > 0;
    status.textContent = countMessage(count);
  }
  function revealTarget() {
    const target = records.find(entry => '#' + entry.id === location.hash);
    if (target?.hidden) {
      search.value = '';
      filterEntries();
      target.scrollIntoView({block: 'start'});
    }
  }
  search.parentElement.hidden = false;
  search.addEventListener('input', filterEntries);
  document.addEventListener('8oclock-content-updated', filterEntries);
  window.addEventListener('hashchange', revealTarget);
  if (search.value) filterEntries();
  revealTarget();
})();
