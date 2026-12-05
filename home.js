(() => {
  // Preserve enquiry links shared before the dedicated contact page was introduced.
  const url = new URL(location.href);
  const contact = document.documentElement.lang === 'ar' ? '/eight-oclock-preview/contact.html' : '/eight-oclock-preview/en-contact.html';
  if (url.hash === '#contact' && url.searchParams.has('service')) {
    location.replace(contact + url.search + '#contact');
  }
})();
