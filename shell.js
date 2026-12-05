(() => {
  const siteHead = document.querySelector('.site-head');
  const menuButton = document.querySelector('.menu-toggle');
  const primary = siteHead?.querySelector('nav');
  const arabic = document.documentElement.lang === 'ar';
  const compact = window.matchMedia('(max-width: 980px)');

  if (siteHead && menuButton && primary) {
    const contact = siteHead.querySelector('.mast-contact');
    if (contact && !primary.querySelector('.mobile-contact')) {
      const mobileContact = contact.cloneNode(true);
      mobileContact.className = 'mobile-contact';
      primary.append(mobileContact);
    }
    function setMainMenu(open, returnFocus = false) {
      const expanded = open && compact.matches;
      siteHead.classList.toggle('open', expanded);
      menuButton.setAttribute('aria-expanded', String(expanded));
      menuButton.setAttribute('aria-label', arabic
        ? (expanded ? 'إغلاق القائمة الرئيسية' : 'فتح القائمة الرئيسية')
        : (expanded ? 'Close main menu' : 'Open main menu'));
      if (returnFocus && compact.matches) menuButton.focus();
    }

    setMainMenu(false);
    menuButton.addEventListener('click', () => setMainMenu(!siteHead.classList.contains('open')));
    menuButton.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown' || !compact.matches) return;
      event.preventDefault();
      setMainMenu(true);
      primary.querySelector('a')?.focus();
    });
    document.addEventListener('click', event => {
      if (!siteHead.contains(event.target) || event.target.closest('a')) setMainMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && siteHead.classList.contains('open')) {
        event.preventDefault();
        setMainMenu(false, true);
      }
    });
    // This is a disclosure, not a modal: Tab continues into the page naturally.
    siteHead.addEventListener('focusout', event => {
      if (event.relatedTarget && !siteHead.contains(event.relatedTarget)) setMainMenu(false);
    });
    compact.addEventListener('change', () => setMainMenu(false));
    window.addEventListener('pagehide', () => setMainMenu(false));
  }

})();
