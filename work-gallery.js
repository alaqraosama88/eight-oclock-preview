(() => {
  const main = document.querySelector('.work-gallery');
  if (!main) return;
  const arabic = document.documentElement.lang === 'ar';
  const formatter = new Intl.NumberFormat(arabic ? 'ar-SA' : 'en');
  const countMessage = count => arabic ? 'عدد النتائج ' + formatter.format(count) : count + (count === 1 ? ' result' : ' results');

  const filters = main.querySelector('.wg-filters');
  if (filters) {
    const gallery = main.querySelector('.wg-posters');
    const status = main.querySelector('[data-gallery-status]');
    const choices = [...filters.querySelectorAll('[data-gallery-filter]')];
    const posters = [...gallery.querySelectorAll('[data-collection]')];
    filters.hidden = false;
    for (const button of choices) {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        const value = button.dataset.galleryFilter;
        for (const choice of choices) choice.setAttribute('aria-pressed', String(choice === button));
        gallery.dataset.filterActive = value;
        gallery.classList.add('has-changed');
        for (const poster of posters) poster.hidden = value !== 'all' && poster.dataset.collection !== value;
        status.textContent = countMessage(posters.filter(poster => !poster.hidden).length);
      });
    }
  }

  const search = main.querySelector('#work-search');
  if (search) {
    const entries = [...main.querySelectorAll('[data-directory-entry]')];
    const empty = main.querySelector('[data-directory-empty]');
    const status = main.querySelector('[data-directory-status]');
    const normalize = text => text.normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036f]/g, '').toLocaleLowerCase().trim();
    function filterEntries() {
      const words = normalize(search.value).split(/\s+/);
      let visible = 0;
      for (const entry of entries) {
        const content = normalize(entry.textContent + ' ' + (entry.querySelector('img')?.alt || ''));
        entry.hidden = !words.every(word => content.includes(word));
        if (!entry.hidden) visible++;
      }
      empty.hidden = visible !== 0;
      status.textContent = countMessage(visible);
    }
    search.parentElement.hidden = false;
    search.addEventListener('input', filterEntries);
    document.addEventListener('8oclock-content-updated', filterEntries);
    if (search.value) filterEntries();
  }
})();
