(() => {
  // Preserve enquiry links shared before the dedicated contact page was introduced.
  const url = new URL(location.href);
  const contact = document.documentElement.lang === 'ar' ? '/eight-oclock-preview/contact.html' : '/eight-oclock-preview/en-contact.html';
  if (url.hash === '#contact' && url.searchParams.has('service')) {
    location.replace(contact + url.search + '#contact');
  }
  const entries = [...document.querySelectorAll('[data-service-entry]')];
  const stages = [...document.querySelectorAll('[data-service-stage]')];
  if (!entries.length || !stages.length) return;
  entries.forEach(entry => {
    entry.addEventListener('toggle', () => {
      if (!entry.open) return;
      const key = entry.dataset.serviceEntry;
      entries.forEach(other => { if (other !== entry) other.open = false; });
      stages.forEach(stage => {
        const active = stage.dataset.serviceStage === key;
        stage.classList.toggle('is-selected', active);
        stage.setAttribute('aria-hidden', String(!active));
      });
    });
  });
})();
