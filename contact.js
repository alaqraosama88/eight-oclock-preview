(() => {
  const url = new URL(location.href);
  const form = document.querySelector('#enquiry');
  const service = form?.elements.namedItem('service');
  if (!service) return;
  const requested = url.searchParams.get('service');
  if ([...service.options].some(option => option.value === requested)) service.value = requested;
  const languageLink = document.querySelector('.mast-actions .language');
  function updateLanguage() {
    if (!languageLink) return;
    const target = new URL(languageLink.href);
    target.searchParams.set('service', service.value);
    languageLink.href = target.pathname + target.search + '#contact';
  }
  service.addEventListener('change', updateLanguage);
  updateLanguage();
})();
